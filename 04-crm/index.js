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
        `
    const resposnses = await connection.query({
        "sql": sql,
        "nestTables": true
    });
    console.log(resposnses[0]);
    res.render('customers/index', {
        customers: resposnses[0]
    });
})

app.get('customers/create', async function(req, res){
    res.render('customers/create');
})

app.listen(3000, function () {
    console.log("Server Started");
})