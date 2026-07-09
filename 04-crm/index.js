const express = require('express');
// ejs is a template library
// it allows us to store html in a file a file and then send back as response
const ejs = require('ejs');
const expressLayouts = require('express-ejs-layouts');
const app = express();

require("dotenv").config();
const { createPool } = require('mysql2/promise');

app.set("view engine", "ejs");

app.use(expressLayouts);
app.set('layout', 'layouts/base');

app.use(express.urlencoded({
    extended: true
}));

const connection = createPool(
    {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT
    }
)

app.get('/', function (req, res) {
    const todayDate = new Date().toLocaleDateString("en-GB");
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const dayOfWeek = days[new Date().getDay()];
    res.render("home", {
        "todayDate": todayDate,
        "dayOfWeek": dayOfWeek
    });
})

app.get('/customers', async function (req, res) {
    const sql = `
        SELECT * FROM Customers
            JOIN Companies ON
                Customers.company_id = Companies.company_id
                ORDER BY Customers.first_name, Customers.last_name
        `

    // const sql = "SELECT * FROM Customers"

    const resposnses = await connection.query({
        "sql": sql,
        "nestTables": true
    });
    console.log(resposnses[0]);
    res.render('customers/index', {
        customers: resposnses[0]
    });
})

app.get('/customers/create', async function (req, res) {
    const [companies] = await connection.execute("SELECT * FROM Companies");
    const [employees] = await connection.execute("SELECT * FROM Employees");
    res.render('customers/create', {
        companies, employees
    });
})

app.post('/customers/create', async function (req, res) {
    console.log(req.body);

    const sql = `
        INSERT INTO Customers (first_name, last_name, email, company_id, employee_id)
            VALUES (?,?,?,?,?);
    `
    await connection.execute(sql, [
        req.body.first_name,
        req.body.last_name,
        req.body.email,
        req.body.company_id,
        req.body.employee_id
    ]);
    res.redirect('/customers');
})

app.get('/customers/:customer_id/delete', async function (req, res) {
    const [customers] = await connection.execute(
        "SELECT * FROM Customers WHERE customer_id = ?", [req.params.customer_id]);

    const customer = customers[0];

    res.render('customers/delete', {
        customer
    });
})

app.post('/customers/:customer_id/delete', async function (req, res) {
    // res.send("Deleteing customer ID" + req.params.customer_id);
    const sql = `DELETE FROM Customers WHERE customer_id = ?`;
    await connection.execute(sql, [req.params.customer_id]);
    res.redirect('/customers');
})

app.get('/customers/:customer_id/update', async function (req, res) {
    const [customers] = await connection.execute(
        "SELECT * FROM Customers WHERE customer_id = ?", [req.params.customer_id]);

    const customer = customers[0];
    const [companies] = await connection.execute("SELECT * FROM Companies");
    const [employees] = await connection.execute("SELECT * FROM Employees");

    res.render('customers/update', {
        customer, companies, employees
    });
})

app.post('/customers/:customer_id/update', async function (req, res) {
    const {first_name, last_name, email, company_id, employee_id} = req.body;
    const sql = ` UPDATE Customers SET
        first_name = ?,
        last_name = ?,
        email = ?,
        company_id = ?,
        employee_id = ?
        Where customer_id = ?
    `;
    await connection.execute(sql, [first_name, last_name, email, company_id, employee_id, req.params.customer_id]);
    res.redirect('/customers');
})

app.listen(3000, function () {
    console.log("Server Started");

})