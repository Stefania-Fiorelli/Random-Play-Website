const dotenv = require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = 3005;
const JWT_SECRET = process.env.JWT_SECRET;

app.use(express.json());
app.use(cookieParser());

app.use(express.static(__dirname + '/public'));
app.use('/user_private', authenticateToken, express.static(__dirname + '/user_private'));
app.use('/admin_private', authenticateToken, express.static(__dirname + '/admin_private'));



//Creo un pool di connessioni
const pool = mysql.createPool({
    host: 'localhost',
    user: 'user1',
    password: process.env.DB_PASSWORD,
    database: 'random_play',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
})

// Inserimento dei messaggi inviati dagli utenti nel Database
app.post("/send_message", async (req, res) => {
    const { first_name, last_name, email, message } = req.body;
    if (!first_name || !email || !message) {
        return res.status(400).json({
            success: false,
            message: "Please fill out all the required data!"
        });
    }
    const query = "INSERT INTO Messages (first_name, last_name, email, message) VALUES (?, ?, ?, ?)";
    const connection = await pool.promise().getConnection();
    try {
        await connection.execute(query, [first_name, last_name, email, message]);
        return res.json({
            success: true,
            message: "Message sent successfully!"
        });
    }
    catch (err) {
        console.error("Errore nell'inserimento:", err);
        return res.status(500).json({
            success: false,
            message: "Sorry! An error has occurred while sendind the message"
        });
    }
    finally {
        connection.release();
    }
});

// Registrazione per gli utenti
app.post("/register", async (req, res) => {
    const { first_name, last_name, email, password } = req.body;
    const query = "INSERT INTO Users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)";
    try {
        await pool.promise().execute(query, [first_name, last_name, email, password]);
        return res.json({
            success: true,
            message: "Registration successful!"
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                success: false,
                message: "This email is already registered"
            });
        } else {
            console.error("Errore nella registrazione:", err);
            return res.status(500).json({
                success: false,
                message: "Sorry! An error has occurred while registering."
            });
        }
    }
});

// Login per gli utenti
app.post("/user_login", async (req, res) => {
    const { email, password } = req.body;
    const query = "SELECT id, first_name FROM Users WHERE email = ? AND password = ?";
    try {
        const [rows, fields] = await pool.promise().execute(query, [email, password]);
        if (rows.length === 0){
            return res.json({
                success: false,
                message: "Login failed"
            })
        }
        const user = rows[0];
        const payload = {
            userId: user.id,
            userName: user.first_name
        };
        const token = jwt.sign(payload, JWT_SECRET, {
            algorithm: "HS256",
            expiresIn: "1h"
        });
        res.cookie("token", token, {
            httpOnly: true,
            secure: false, // Set to false for local development (true for production with HTTPS)
            maxAge: 360000,
            sameSite: "strict"
        });
        return res.json({
            success: true,
            message: "Login successful"
        });
    }
    catch (err) {
        console.error("Errore in user-login:", err);
        return res.status(500).json({
            success: false,
            message: "Sorry! An error has occurred while logging in"
        });
    }
});

// Login per gli amministratori
app.post("/admin_login", async (req, res) => {
    const { admin, password } = req.body;
    const query = "SELECT * FROM Admins WHERE admin = ? AND password = ?";
    try {
        const [rows, fields] = await pool.promise().execute(query, [admin, password]);
        if (rows.length === 0){
            return res.json({
                success: false,
                message: "Login failed"
            })
        }
        const payload = {
            admin: rows[0].admin
        };
        const token = jwt.sign(payload, JWT_SECRET, {
            algorithm: "HS256",
            expiresIn: "1h"
        });
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            maxAge: 360000,
            sameSite: "strict"
        });
        return res.json({
            success: true,
            message: "Login successful"
        });
    }
    catch (err) {
        console.error("Errore in admin-login:", err);
        return res.status(500).json({
            success: false,
            message: "Sorry! An error has occurred while logging in"
        });
    }
});

app.post("/logout", authenticateToken, (req, res) => {
    res.clearCookie("token");
    res.json({
        success: true,
        message: "Logout successful"
    })
});

function authenticateToken(req, res, next) {
    const token = req.cookies.token;
    if (!token) return res.redirect(302, '/index.html');
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        next();
    }
    catch (error) {
        return res.redirect(302, '/index.html');
    }
}

// Invia Pagina Non Trovata in caso di errore 404
app.use((req, res) => {
    res.status(404).sendFile(__dirname + '/public/404.html');
});

app.listen(PORT, () => {
    console.log(`Server in ascolto su http://localhost:${PORT}`);
});
