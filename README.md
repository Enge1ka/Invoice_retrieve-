# Multi-Company Invoice Retrieval Tool

This project is a full-stack web application designed to automate the retrieval of invoice data for multiple companies. Each company can have its own unique API endpoint and credentials, which are stored and managed through the application.

## Project Structure

```
.
├── backend/
│   ├── .env                # Environment variables (needs to be created)
│   ├── .gitignore
│   ├── index.js            # Main Express.js server
│   └── package.json
├── database.sql            # SQL script for database setup
├── frontend/
│   ├── companies.html      # Page for Company CRUD management
│   └── index.html          # Main page for invoice retrieval
└── README.md
```

## Features

- **Company Management**: Add, edit, and delete company profiles, including their specific API URL and credentials.
- **Dynamic Invoice Retrieval**: Select a company and retrieve an invoice by its number. The system uses the company's specific API endpoint for the request.
- **Data Storage**: Retrieved invoices are saved to a `SalesInvoices` table in the database.

## Tech Stack

- **Backend**: Node.js, Express.js, MySQL2, Axios
- **Frontend**: HTML, CSS, Vanilla JavaScript
- **Database**: MySQL

---

## Setup and Installation

### 1. Database Setup

1.  Ensure you have a running MySQL server.
2.  Create a new database. The default name used in the configuration is `invoicedb`.
3.  Execute the `database.sql` script provided in this repository to create the `Companies` and `SalesInvoices` tables. This will also populate the `Companies` table with some sample data.

    ```sh
    # Example using mysql client
    mysql -u your_user -p your_database_name < database.sql
    ```

### 2. Backend Configuration

1.  Navigate to the `backend` directory.
2.  Create a `.env` file by copying the example below. This file will store your database credentials and other environment variables.

    ```
    # .env file for backend
    DB_HOST=localhost
    DB_USER=your_mysql_user
    DB_PASSWORD=your_mysql_password
    DB_DATABASE=invoicedb
    PORT=3001
    ```
    *Note: Adjust the values to match your local MySQL setup.*

### 3. Install Dependencies

Navigate to the `backend` directory and install the required Node.js packages.

```sh
cd backend
npm install
```
*(Note: In some sandboxed environments, `npm install` may fail. If the dependencies are listed in `package.json`, the environment may load them automatically.)*

---

## Running the Application

### 1. Start the Backend Server

From the `backend` directory, run:

```sh
npm start
```

The server will start on the port specified in your `.env` file (e.g., `http://localhost:3001`).

### 2. Launch the Frontend

To use the frontend, you need to serve the `frontend` directory files via a web server. Opening the `.html` files directly from the filesystem (`file://...`) will likely cause CORS errors when the JavaScript tries to make API calls to `localhost`.

A simple way to do this is using a lightweight server like `http-server`:

```sh
# If you don't have http-server, install it globally
npm install -g http-server

# Navigate to the frontend directory and start the server
cd frontend
http-server
```

Now you can access the application in your browser at `http://localhost:8080` (or whichever port `http-server` uses).

- **Invoice Retrieval**: `http://localhost:8080/index.html`
- **Company Management**: `http://localhost:8080/companies.html`

---

## API Endpoints

The backend provides the following RESTful API endpoints:

- `GET /companies`: Retrieves a list of all companies.
- `POST /companies`: Creates a new company.
- `PUT /companies/:id`: Updates an existing company.
- `DELETE /companies/:id`: Deletes a company.
- `POST /invoice`: Retrieves an invoice from an external service, stores it, and returns the data.
  - Body: `{ "companyId": 1, "cisInvcNo": "some_invoice_number" }`
