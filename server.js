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

// Raccolta delle videocassette
app.get("/api/get_videotapes", async (req, res) => {
    const query_all = "SELECT * FROM Videotapes";
    const query_not_available = "SELECT videotape FROM Reservations WHERE CURDATE() BETWEEN start_date AND end_date";
    const connection = await pool.promise().getConnection();

    try {
        const [videotapes_all] = await connection.execute(query_all);
        const [reserved] = await connection.execute(query_not_available);
        const reserved_id = new Set(reserved.map(r => r.videotape));

        const result = videotapes_all.map(videotape => {
            const isReserved = reserved_id.has(videotape.id);
            return {
                title: videotape.title,
                genre:  videotape.genre,
                description: videotape.description,
                image: videotape.image,
                reserved: isReserved
            };
            
        });
        return res.json({
            success: true,
            videotapes: result
        })
    }
    catch (err){
        console.error("Errore: ", err);
        return res.status(500).json({
            success: false,
            message: "Sorry! an error has occurred while loading the page"
        })
    }
    finally {
        connection.release();
    }
     
});

// Inserimento dei messaggi inviati dagli utenti nel Database
app.post("/api/send_message", async (req, res) => {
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
app.post("/api/register", async (req, res) => {
    const { first_name, last_name, email, password } = req.body;
    const query = "INSERT INTO Users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)";
    const connection = await pool.promise.getConnection();
    try {
        await connection.execute(query, [first_name, last_name, email, password]);
        return res.json({
            success: true,
            message: "Registration successful!"
        });
    } 
    catch (error) {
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
    finally {
        connection.release();
    }
});

// Login per gli utenti
app.post("/api/user_login", async (req, res) => {
    const { email, password } = req.body;
    const query = "SELECT id, first_name FROM Users WHERE email = ? AND password = ?";
    const connection = await pool.promise().getConnection();
    try {
        const [rows, fields] = await connection.execute(query, [email, password]);
        if (rows.length === 0){
            return res.json({
                success: false,
                message: "Login failed"
            })
        }
        const user = rows[0];
        const payload = {
            userId: user.id,
            userName: user.first_name,
            role: 'user'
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
        console.error("Errore in user-login:", err);
        return res.status(500).json({
            success: false,
            message: "Sorry! An error has occurred while logging in"
        });
    }
    finally {
        connection.release();
    }
});

// Login per gli amministratori
app.post("/api/admin_login", async (req, res) => {
    const { admin, password } = req.body;
    const query = "SELECT * FROM Admins WHERE admin = ? AND password = ?";
    const connection = await pool.promise().getConnection();
    try {
        const [rows, fields] = await connection.execute(query, [admin, password]);
        if (rows.length === 0){
            return res.json({
                success: false,
                message: "Login failed"
            })
        }
        const payload = {
            adminName: rows[0].admin,
            role: 'admin'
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
    finally {
        connection.release();
    }
});

app.post("/api/logout", authenticateToken, (req, res) => {
    res.clearCookie("token");
    res.json({
        success: true,
        message: "Logout successful"
    })
});

function authenticateToken(req, res, next) {
    const token = req.cookies.token;
    
    // Utente non autenticato
    if (!token) {
        // Richiesta API, non avviene reindirizzamento
        if (req.path.startsWith('/api/'))  return res.status(401).json({loggedIn: false});
        // Richiesta pagina, necessario reindirizzamento
        return res.redirect(302, '/reserved_area.html');
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        next();
    }
    catch (error) {
        if (req.path.startsWith('/api/'))  return res.status(401).json({loggedIn: false});
        return res.redirect(302, '/reserved_area.html');
    }
}

// Invia Pagina Non Trovata in caso di errore 404
app.use((req, res) => {
    res.status(404).sendFile(__dirname + '/public/404.html');
});

app.listen(PORT, () => {
    console.log(`Server in ascolto su http://localhost:${PORT}`);
});
