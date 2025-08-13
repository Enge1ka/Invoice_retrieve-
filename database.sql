-- SQL script for creating the database tables for the Invoice Retrieval Tool.
-- Target Database: MySQL

-- Drop tables if they exist to ensure a clean setup.
DROP TABLE IF EXISTS SalesInvoices;
DROP TABLE IF EXISTS Companies;

-- Create the Companies table to store company-specific API details.
CREATE TABLE Companies (
    idCompany INT PRIMARY KEY AUTO_INCREMENT,
    companyName VARCHAR(100) NOT NULL,
    apiUrl VARCHAR(255) NOT NULL,
    tpin VARCHAR(20) NOT NULL,
    bhfId VARCHAR(10) NOT NULL,
    invcSdcId VARCHAR(50) NOT NULL
);

-- Create the SalesInvoices table to store the results from the invoice API.
CREATE TABLE SalesInvoices (
    idInvoice VARCHAR(50),
    resultCd VARCHAR(3),
    resultMsg VARCHAR(100),
    resultDt VARCHAR(50),
    rcptNo NUMERIC(18,0),
    intrlData VARCHAR(50),
    rcptSign VARCHAR(50),
    vsdcRcptPbctDate VARCHAR(14),
    sdcId VARCHAR(50),
    mrcNo VARCHAR(50),
    qrCodeUrl VARCHAR(500)
);

-- Add some sample data for testing purposes.
INSERT INTO Companies (companyName, apiUrl, tpin, bhfId, invcSdcId) VALUES
('Test Company A', 'http://207.154.231.70:8080/pexvsdc/trnsSales/selectInvoice', '123456789', 'BHF01', 'INVSDC01'),
('Test Company B', 'http://another.api/endpoint', '987654321', 'BHF02', 'INVSDC02');
