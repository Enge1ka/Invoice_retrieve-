require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise');
const cors = require('cors');
const axios = require('axios');

const app = express();
const port = process.env.PORT || 3001;

// --- Middleware ---
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// --- Database Connection ---
const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// --- API Endpoints ---

// Test route
app.get('/', (req, res) => {
    res.send('Invoice retrieval API is running!');
});

// 1. GET /companies - Returns all companies
app.get('/companies', async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM Companies ORDER BY companyName");
        res.json(rows);
    } catch (error) {
        console.error('Failed to fetch companies:', error);
        res.status(500).json({ error: 'Failed to fetch companies' });
    }
});

// 2. POST /companies - Creates a new company
app.post('/companies', async (req, res) => {
    try {
        const { companyName, apiUrl, tpin, bhfId, invcSdcId } = req.body;
        if (!companyName || !apiUrl || !tpin || !bhfId || !invcSdcId) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        const query = "INSERT INTO Companies (companyName, apiUrl, tpin, bhfId, invcSdcId) VALUES (?, ?, ?, ?, ?)";
        const [result] = await pool.query(query, [companyName, apiUrl, tpin, bhfId, invcSdcId]);

        res.status(201).json({ idCompany: result.insertId, ...req.body });
    } catch (error) {
        console.error('Failed to create company:', error);
        res.status(500).json({ error: 'Failed to create company' });
    }
});

// 3. PUT /companies/:id - Updates a company
app.put('/companies/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { companyName, apiUrl, tpin, bhfId, invcSdcId } = req.body;
        if (!companyName || !apiUrl || !tpin || !bhfId || !invcSdcId) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        const query = "UPDATE Companies SET companyName = ?, apiUrl = ?, tpin = ?, bhfId = ?, invcSdcId = ? WHERE idCompany = ?";
        const [result] = await pool.query(query, [companyName, apiUrl, tpin, bhfId, invcSdcId, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Company not found' });
        }

        res.json({ idCompany: id, ...req.body });
    } catch (error) {
        console.error('Failed to update company:', error);
        res.status(500).json({ error: 'Failed to update company' });
    }
});

// 4. DELETE /companies/:id - Deletes a company
app.delete('/companies/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = "DELETE FROM Companies WHERE idCompany = ?";
        const [result] = await pool.query(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Company not found' });
        }

        res.status(204).send(); // No content
    } catch (error) {
        console.error('Failed to delete company:', error);
        res.status(500).json({ error: 'Failed to delete company' });
    }
});

// 5. POST /invoice - Retrieves invoice from external API and stores it
app.post('/invoice', async (req, res) => {
    const { companyId, cisInvcNo } = req.body;

    if (!companyId || !cisInvcNo) {
        return res.status(400).json({ error: 'companyId and cisInvcNo are required.' });
    }

    try {
        // 1. Fetch company data from DB
        const [rows] = await pool.query("SELECT * FROM Companies WHERE idCompany = ?", [companyId]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Company not found' });
        }
        const company = rows[0];

        // 2. Construct payload for external API
        const payload = {
            tpin: company.tpin,
            bhfId: company.bhfId,
            invcSdcId: company.invcSdcId,
            cisInvcNo: cisInvcNo
        };

        // 3. POST to the company's specific apiUrl
        // Note: This external API call might fail if the endpoint is not reachable from the execution environment.
        let apiResponse;
        try {
            apiResponse = await axios.post(company.apiUrl, payload);
        } catch (axiosError) {
            console.error('External API call failed:', axiosError.message);
            return res.status(502).json({ error: 'Failed to connect to the external invoice service.', details: axiosError.message });
        }

        const r = apiResponse.data;

        // 4. Insert response into SalesInvoices table
        const insertQuery = `
            INSERT INTO SalesInvoices
            (idInvoice, resultCd, resultMsg, resultDt, rcptNo, intrlData, rcptSign, vsdcRcptPbctDate, sdcId, mrcNo, qrCodeUrl)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        await pool.query(insertQuery, [
            cisInvcNo,
            r.resultCd,
            r.resultMsg,
            r.resultDt,
            r.rcptNo,
            r.intrlData,
            r.rcptSign,
            r.vsdcRcptPbctDate,
            r.sdcId,
            r.mrcNo,
            r.qrCodeUrl
        ]);

        // 5. Return response to frontend
        res.json(r);

    } catch (error) {
        console.error('Error processing invoice request:', error);
        res.status(500).json({ error: 'Internal server error while processing the invoice.' });
    }
});


// --- Server Start ---
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});
