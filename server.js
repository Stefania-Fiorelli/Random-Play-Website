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

// Gli utenti e gli admin autenticati accedono alla loro dashboard, non alla schermata di login
app.use('/reserved_area.html', (req, res, next) => {
    const token = req.cookies.token;
    
    try {
        const payload = jwt.verify(token, JWT_SECRET);

        if (payload.role === 'admin') {
            return res.redirect('/admin/admin_dashboard.html');
        } 
        else if (payload.role === 'user') {
            return res.redirect('/private/user_dashboard.html');
        }
        next();
    } catch (error) {
        next();
    }
});

app.use(express.static(__dirname + '/public'));
app.use('/private', authenticateToken, authorizeUser, express.static(__dirname + '/private'));
app.use('/admin', authenticateToken, authorizeAdmin, express.static(__dirname + '/admin'));



//Creo un pool di connessioni
const pool = mysql.createPool({
    host: 'localhost',
    user: 'user1',
    password: process.env.DB_PASSWORD,
    database: 'random_play',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true
})

// Controlla se l'utente ha effettuato il login
app.get("/api/check_auth", authenticateToken, (req, res) => {
    res.json({loggedIn: true, role: req.user.role})
});

// Raccolta delle videocassette
app.get("/api/get_videotapes", async (req, res) => {
    const query = "SELECT title, image FROM Videotapes";
    const connection = await pool.promise().getConnection();

    try {
        const [videotapes] = await connection.execute(query);

        return res.json({
            success: true,
            videotapes: videotapes
        })
    }
    catch (err){
        console.error("Errore: ", err);
        return res.status(500).json({
            success: false,
            message: "Sorry! An error has occurred while loading the page"
        })
    }
    finally {
        connection.release();
    }
     
});

// Raccolta dei dettagli di una videocassetta selezionata
app.get("/api/get_videotape_details", async(req, res) =>{
    const videotape = req.query.title;
    const query = "SELECT genre, description FROM Videotapes WHERE title = ?";
    const connection = await pool.promise().getConnection();

    try{
        const [details] = await connection.execute(query, [videotape]);

        return res.json({
            success: true,
            details: details
        })
    }
    catch (error) {
        console.error("Errore: ", error);
        return res.status(500).json({
            success: false,
            message: "Sorry! An error has occurred"
        })
    }
    finally {
        connection.release();
    }
});

// Aggiunta di una videocassetta
app.post("/api/insert_videotape", authenticateToken, authorizeAdmin, async (req, res) =>{
    const {Title, Genre, Description, Cover} = req.body;

    const connection = await pool.promise().getConnection();
    try {
        const query = 'INSERT INTO Videotapes (title, genre, description, image) VALUES (?, ?, ?, ?)';
        await connection.execute(query, [Title, Genre, Description, `/images/videotapes/${Cover}`]);
        return res.json({
            success: true,
            message: "Videotape successfully added"
        })
    }
    catch (error) {
        console.error("Errore nell'inserimento di una videocassetta:", error);
        return res.status(500).json({
            success: false,
            message: "Sorry! An error has occurred while adding the videotape."
        });
    }
    finally {
        connection.release();
    }
});

app.get("/api/get_user_info", authenticateToken, authorizeUser, async (req, res) => {
    const user = req.user.userId;
    const query = 'SELECT id, first_name, last_name, email FROM Users WHERE id = ?';
    const connection = await pool.promise().getConnection();

    try {
        const [userInfo] = await connection.execute(query, [user]);
        return res.json({
            success: true,
            userInfo: userInfo
        });
    }
    catch (error) {
        console.error("Errore nella raccolta delle informazioni dell'utente:", error);
        return res.status(500).json({
            success: false,
            message: "Sorry! An error has occurred while getting the user info"
        });
    }
    finally {
        connection.release();
    }
});
// Raccolta prenotazioni per utente o admin
app.get("/api/get_reservations", authenticateToken, async (req, res) => {
    const role = req.user.role;

    const connection = await pool.promise().getConnection();
    try {
        let reservations;

        // Raccolta delle prenotazioni per l'utente che le ha richieste
        if (role === 'user') {
            const user = req.user.userId;
            const query = 'SELECT * FROM Reservations WHERE user = ?';
            [reservations] = await connection.execute(query, [user]);
        }

        // Raccolta di tutte le prenotazioni
        if (role === 'admin') {
            const query = 'SELECT * FROM Reservations';
            [reservations] = await connection.execute(query);

            // Raccolta degli utenti per ottenere l'email
            const usersQuery = 'SELECT id, email FROM Users';
            const [users] = await connection.execute(usersQuery);
            reservations.forEach(reservation =>{
                reservation.user = users.find(user => user.id === reservation.user).email;
            });
        }
        
        if (reservations.length === 0 ) {
            return res.json({
                success: false,
                message: 'No reservations were found'
            });
        }
        return res.json({
            success: true,
            reservations: reservations
        });
    }
    catch (error) {
        console.error("Errore nella raccolta delle prenotazioni:", error);
        return res.status(500).json({
            success: false,
            message: 'There was an error while getting the reservations'
        });
    }
    finally {
        connection.release();
    }
});

// Raccolta messaggi dagli utenti e del sistema
app.get("/api/get_messages", authenticateToken, async (req, res) => {
    const role = req.user.role;

    const connection = await pool.promise().getConnection();
    try {
        let messages;

        if (role === 'user') {  
            // Raccolta dei messaggi riguardanti l'utente
            const user = req.user.userId;
            const query = 'SELECT * FROM Messages WHERE email = (SELECT email FROM Users WHERE id = ?)';
            [messages] = await connection.execute(query, [user]);
        }

        if (role === 'admin') {
            // Raccolta di tutti i messaggi
            const query = 'SELECT * FROM Messages';
            [messages] = await connection.execute(query);
        }
        
        if (messages.length === 0 ) {
            return res.json({
                success: false,
                message: 'No messages were found'
            });
        }
        return res.json({
            success: true,
            messages: messages
        });
    }
    catch (error) {
        console.error("Errore nella raccolta dei messaggi:", error);
        return res.status(500).json({
            success: false,
            message: 'There was an error while getting the messages'
        });
    }
    finally {
        connection.release();
    }
});

// Cancellazione di una prenotazione
app.delete("/api/cancel_reservation", authenticateToken, async (req, res) => {
    const reservationId = req.body.id;
    const role = req.user.role;

    const connection = await pool.promise().getConnection();

    try {
        // Inizio transazione per garantire la coerenza dei dati
        await connection.beginTransaction();

        // Selezione della prenotazione da cancellare
        const query = 'SELECT * FROM Reservations WHERE id = ?';
        const [reservation] = await connection.execute(query, [reservationId]);
        
        // Verifica che la prenotazione esista
        if (reservation.length === 0) {
            return res.json({
                success: false,
                message: 'Reservation not found.'
            });
        }

        let deleteResult;

        // Cancellazione della prenotazione per l'utente che la ha richiesta
        if (role === 'user') {
            const userId = req.user.userId;
            const deleteQuery = 'DELETE FROM Reservations WHERE id = ? AND user = ?';
            [deleteResult] = await connection.execute(deleteQuery, [reservationId, userId]);
        }
        
        // Cancellazione della prenotazione per l'admin
        if (role === 'admin') {
            const deleteQuery = 'DELETE FROM Reservations WHERE id = ?';
            [deleteResult] = await connection.execute(deleteQuery, [reservationId]);
        }
        
        // Verifica che la cancellazione sia avvenuta con successo
        if (deleteResult.affectedRows > 0) {
            // Invio messaggio di avvenuta cancellazione
            const message = `Reservation ${reservation[0].id}: for ${reservation[0].videotape}, from ${reservation[0].start_date.slice(0, 10)} to ${reservation[0].end_date.slice(0, 10)} has been cancelled`;
            const date = new Date().toJSON().slice(0, 10);
            const messageQuery = `INSERT INTO Messages (first_name, last_name, email, sender, date, message) VALUES ( ?, ?, (SELECT email FROM Users WHERE id = ?), ?, ?, ?)`
        
            await connection.execute(messageQuery, ['-', '-', reservation[0].user, 'System', date, message]);
        } else {
            return res.json({
                success: false,
                message: role === 'user' ? 'You can only cancel your own reservations.' : 'Reservation could not be cancelled.'
            });
        }

        // Commit della transazione
        await connection.commit();
        return res.json({
            success: true,
            message: 'Reservation cancelled.'
        });
    }
    catch (error) {
        await connection.rollback();
        console.log("Errore nell'eliminazione della prenotazione:", error);
        return res.status(500).json({
            success: false,
            message: 'An error has occurred while cancelling the reservation.'
        });
    }
    finally {
        connection.release();
    }
});

// Prenotazione della videocassetta
app.post("/api/send_reservation", authenticateToken, async (req, res) => {
    const { videotape, start_date, end_date } = req.body;
    const user = req.user.userId; 

    // Controllo che la data di fine prenotazione sia dopo la data di inizio
    if (new Date(end_date) <= new Date(start_date)) {
        return res.status(400).json({
            success: false,
            message: "End date must be after start date."
        });
    }

    const connection = await pool.promise().getConnection();
    try {
        // Controllo che la videocassetta non sia già prenotata per le date selezionate
        // le date non si sovrappongono se: endExisting <= startNew OR startExisting >= endNew
        // quindi cerco le prenotazioni per cui non è vero
        const queryNotAvailable = 'SELECT * FROM Reservations WHERE videotape = ? AND NOT (end_date <= ? OR start_date >= ?)'
        const [notAvailable] = await connection.execute(queryNotAvailable, [videotape, start_date, end_date]);  
        if (notAvailable.length > 0) {
            return res.json({
                success: false,
                message: "This videotape is already reserved for the selected dates."
            });
        }

        // Inserimento della prenotazione nel DB
        const query = 'INSERT INTO Reservations (user, videotape, start_date, end_date) VALUES (?, ?, ?, ?)';
        await connection.execute(query, [user, videotape, start_date, end_date]);
        return res.json({
            success: true,
            message: "Reservation successful!"
        });
    } 
    catch (error) {
        console.error("Errore nella prenotazione:", error);
        return res.status(500).json({
            success: false,
            message: "Sorry! An error has occurred while making the reservation."
        });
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
    const currentDate = new Date().toJSON().slice(0, 10);

    const query = "INSERT INTO Messages (first_name, last_name, email, sender, date, message) VALUES (?, ?, ?, 'User', ?, ?)";
    const connection = await pool.promise().getConnection();
    try {
        await connection.execute(query, [first_name, last_name, email, currentDate, message]);
        return res.json({
            success: true,
            message: "Message sent successfully!"
        });
    }
    catch (err) {
        console.error("Errore nell'inserimento:", err);
        return res.status(500).json({
            success: false,
            message: "Sorry! An error has occurred while sending the message"
        });
    }
    finally {
        connection.release();
    }
});

// Registrazione per gli utenti
app.post("/api/register", async (req, res) => {
    const { first_name, last_name, email, password } = req.body;
    
    // Validazione dei campi obbligatori
    if (!first_name || !last_name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }
    
    const connection = await pool.promise().getConnection();
    try {
        // Inserimento del nuovo utente
        const query = "INSERT INTO Users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)";
        const [result] = await connection.execute(query, [first_name, last_name, email, password]);
        
        // Ottenimento dell'ID dell'utente appena creato
        const userId = result.insertId;
        
        // Creazione del token JWT per l'utente appena registrato
        const payload = {
            userId: userId,
            userName: first_name,
            role: 'user'
        };
        const token = jwt.sign(payload, JWT_SECRET, {
            algorithm: "HS256",
            expiresIn: "1h"
        });
        
        // Impostazione del cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            maxAge: 3600000,
            sameSite: "lax"
        });
        
        return res.json({
            success: true,
            message: "Registration successful! You are now logged in."
        });
    } 
    catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                success: false,
                message: "This email is already registered"
            });
        } else {
            console.error("Errore nella registrazione:", error);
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

        // Creazione del token JWT per l'utente loggato
        const payload = {
            userId: user.id,
            userName: user.first_name,
            role: 'user'
        };
        const token = jwt.sign(payload, JWT_SECRET, {
            algorithm: "HS256",
            expiresIn: "1h"
        });

        // Impostazione del cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            maxAge: 3600000,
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

        // Creazione del token JWT per l'admin loggato
        const payload = {
            adminName: rows[0].admin,
            role: 'admin'
        };
        const token = jwt.sign(payload, JWT_SECRET, {
            algorithm: "HS256",
            expiresIn: "1h"
        });

        // Impostazione del cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            maxAge: 3600000,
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

function authorizeUser(req, res, next) {
    if (req.user.role !== 'user') return res.status(403).sendFile(__dirname + '/public/error.html');
    next();
}

function authorizeAdmin(req, res, next) {
    if (req.user.role !== 'admin') return res.status(403).sendFile(__dirname + '/public/error.html');
    next();
}

function authenticateToken(req, res, next) {
    const token = req.cookies.token;
    
    // Utente non autenticato
    if (!token) {
        if (req.path.startsWith('/api/check_auth'))  return res.status(302).json({loggedIn: false});

        return res.redirect(302, '/reserved_area.html');
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        next();
    }
    catch (error) {
        if (req.path.startsWith('/api/check_auth'))  {
            return res.status(302).json({loggedIn: false});
        }
        return res.redirect(302, '/reserved_area.html');
    }
}

// Invia Pagina Non Trovata in caso di errore 404
app.use((req, res) => {
    res.status(404).sendFile(__dirname + '/public/error.html');
});

app.listen(PORT, () => {
    console.log(`Server in ascolto su http://localhost:${PORT}`);
});
