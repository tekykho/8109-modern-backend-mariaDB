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

    const [products] = await connection.execute("SELECT * FROM Products");

    res.render('customers/create', {
        companies, employees, products
    });
})

app.post('/customers/create', async function (req, res) {
    console.log(req.body);

    const conn = await connection.getConnection();

    try {
        await conn.beginTransaction();

        const sql = `
        INSERT INTO Customers (first_name, last_name, email, company_id, employee_id)
            VALUES (?,?,?,?,?);
    `
        const [results] = await connection.execute(sql, [
            req.body.first_name,
            req.body.last_name,
            req.body.email,
            req.body.company_id,
            req.body.employee_id
        ]);
        // get the newly created customer id
        const newCustomerId = results.insertId;

        if (Array.isArray(req.body.products)) {
            for (let p of req.body.products) {
                const sql = `
            INSERT INTO CustomerProduct (customer_id, product_id) VALUES (?, ?)`;
                await connection.execute(sql, [newCustomerId, p]);
            }
        }
        await conn.commit();
    } catch (e) {
        await conn.rollback();
        throw e;
    } finally {
        await conn.release();
    }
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
    const conn = await connection.getConnection();

    try {
        await conn.beginTransaction();
        // sequence of delte
        // 1. delete all products associated with this customer
        await connection.execute("DELETE FROM CustomerProduct WHERE customer_id = ?", [req.params.customer_id]);
        // 2. delete the customer
        const sql = `DELETE FROM Customers WHERE customer_id = ?`;
        await connection.execute(sql, [req.params.customer_id]);

        await conn.commit();
    } catch (e) {
        await conn.rollback();
        throw e;
    } finally {
        await conn.release();
    }

    res.redirect('/customers');
})

app.get('/customers/:customer_id/update', async function (req, res) {
    const [customers] = await connection.execute(
        "SELECT * FROM Customers WHERE customer_id = ?", [req.params.customer_id]);

    const customer = customers[0];
    const [companies] = await connection.execute("SELECT * FROM Companies");
    const [employees] = await connection.execute("SELECT * FROM Employees");
    const [products] = await connection.execute("SELECT * FROM Products");
    const [selectedProductsResults] = await connection.execute("SELECT * FROM CustomerProduct WHERE customer_id = ?", [req.params.customer_id]);
    const selectedProducts = selectedProductsResults.map(function (p) {
        return p.product_id;
    });

    // console.log(selectedProducts);
    res.render('customers/update', {
        customer, companies, employees, products, selectedProducts
    });
})

app.post('/customers/:customer_id/update', async function (req, res) {

    const conn = await connection.getConnection();

    try {
        await conn.beginTransaction();


        const { first_name, last_name, email, company_id, employee_id } = req.body;
        const sql = ` UPDATE Customers SET
        first_name = ?,
        last_name = ?,
        email = ?,
        company_id = ?,
        employee_id = ?
        Where customer_id = ?`;
        await connection.execute(sql, [first_name, last_name, email, company_id, employee_id, req.params.customer_id]);

        // remove all current customer's products to ready for re-selection
        await conn.execute("DELETE FROM CustomerProduct WHERE customer_id =?", [req.params.customer_id]);

        // customer reselect products
        for (let p of req.body.products) {
            await conn.execute("INSERT INTO CustomerProduct (customer_id, product_id) VALUES(?,?)", [req.params.customer_id, p]);
        }
        await conn.commit();
    } catch (e) {
        await conn.rollback();
        throw e;
    } finally {
        await conn.release();
    }
    res.redirect('/customers');
})

app.listen(3000, function () {
    console.log("Server Started");

})