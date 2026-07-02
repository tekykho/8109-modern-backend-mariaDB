const express = require('express');


// ejs is a template library
// it allows us to store html in a file a file and then send back as response
const ejs = require('ejs');
const app = express();

require("dotenv").config();
const {createPool} = require('mysql2/promise');

app.set("view engine", "ejs");

const connection = createPool(
    {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT
    }
)

app.get('/', function(req, res) {

    const todayDate = new Date().toLocaleDateString("en-GB");
    res.render("home", {
        "todayDate": todayDate
    });

})

app.get('/customers', async function(req, res){
    const sql = "SELECT * FROM Customers"
    const resposnses = await connection.query(sql);
    res.send(resposnses[0]);
})

app.listen(3000, function(){
    console.log("Server Started");
})