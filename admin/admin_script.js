window.onload = function() {
    changeLogo();
}

window.onresize = function() {
    changeLogo();
}

// Mostra la pagina per inserire una videocassetta nel database
async function showInsertVideotape() {

    // Attiva la sezione per inserire una videocassetta e disattiva le altre
    const insertVideotapesSection = document.getElementById('insert_videotapes_section');
    insertVideotapesSection.classList.add("active");

    const messagesSection = document.getElementById('messages_section');
    messagesSection.classList.add("inactive");

    const reservationsSection = document.getElementById('reservations_section');
    reservationsSection.classList.add("inactive");

    // Costruisce la pagina, aggiungendo titolo, descrizione, form e bottone di ritorno 
    const header = document.createElement('h2');
    header.textContent = 'Insert a Videotape';
    header.className = 'res_area_header';
    insertVideotapesSection.appendChild(header);

    const paragraph = document.createElement('p');
    paragraph.textContent = 'Insert a videotape in the database: the data will be displayed in the Rent page. To ensure optimal results please make sure the cover image is placed in the \'/public/images/videotapes/\' directory and to write in the Cover input the image name complete with the file extension (e.g. Starlight_Knight.png).';
    insertVideotapesSection.appendChild(paragraph);

    const backButton = document.createElement('button');
    backButton.setAttribute('id', 'res_area_back_button');
    backButton.textContent = 'Back';
    insertVideotapesSection.appendChild(backButton);
    
    const form = document.createElement('form');
    form.id = 'insert_videotapes_form';
    insertVideotapesSection.appendChild(form);

    backButton.addEventListener('click', () => {
        header.remove();
        paragraph.remove();
        form.remove();
        insertVideotapesSection.classList.remove("active");
        messagesSection.classList.remove("inactive");
        reservationsSection.classList.remove("inactive");
        backButton.remove();
    });

    const values  = [['Title', 100], ['Genre', 20], ['Description', 1000], ['Cover', 200]];
    for (let value of values) {
        const div = document.createElement('div');
        div.className = 'input_box';

        let input;
        if (value[0] === 'Description') {
            input = document.createElement('textarea');
        }
        else {
            input = document.createElement('input');
            input.type = 'text';
        }
        input.name = value[0];
        input.setAttribute('maxlength', value[1]);
        input.required = true;

        const label = document.createElement('label');
        label.textContent = value[0];


        div.appendChild(input);
        div.appendChild(label);
        form.appendChild(div);
    }

    const button = document.createElement('button');
    button.type = 'submit';
    button.setAttribute('id', 'insert_button');
    button.textContent = 'Insert Videotape';
    form.appendChild(button);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        await insertVideotape();
    });
}

// Invia la richiesta per inserire una videocassetta nel database
async function insertVideotape() {
    const form = document.getElementById('insert_videotapes_form');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
        const jsonData = JSON.stringify(data);
        const response = await fetch("/api/insert_videotape", {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: jsonData
        });
        if (response.status === 302) {
            window.location.href = '/error.html?status=302';
        }
        const result = await response.json();

        alert(result.message);
        if (result.success) form.reset();
    }
    catch (error) {
        console.error("Errore:", error);
    }
}

// Mostra la pagina per visualizzare le prenotazioni degli utenti
async function showReservations() {
    try {
        const response = await fetch("/api/get_reservations");
        if (response.status === 302) {
            window.location.href = '/error.html?status=302';
        }
        const result = await response.json();

        if (result.success) {
            // Rimuove la tabella esistente per crearne una nuova aggiornata, nel caso in cui l'admin si trovi già nella pagina e cancelli una prenotaione
            const oldBackButton = document.getElementById('res_area_back_button');
            if (oldBackButton) oldBackButton.click();

            // Attiva la sezione per visualizzare le prenotazioni e disattiva le altre
            const reservationsSection = document.getElementById('reservations_section');
            reservationsSection.classList.add("active");

            const messagesSection = document.getElementById('messages_section');
            messagesSection.classList.add("inactive");

            const insertVideotapesSection = document.getElementById('insert_videotapes_section');
            insertVideotapesSection.classList.add("inactive");

            // Costruisce la pagina, aggiungendo titolo, descrizione, tabella e bottone di ritorno
            const backButton = document.createElement('button');
            backButton.setAttribute('id', 'res_area_back_button');
            backButton.textContent = 'Back';
            reservationsSection.appendChild(backButton);

            const header = document.createElement('h2');
            header.textContent = 'Reservations';
            header.className = 'res_area_header';
            reservationsSection.appendChild(header);

            const paragraph = document.createElement('p');
            paragraph.textContent = 'All the users\' reservations. When a reservation is cancelled, the affected user will be notified with a message from the system.'
            reservationsSection.appendChild(paragraph);

            const tableWrapper = document.createElement('div');
            tableWrapper.className = 'table_wrapper';
            reservationsSection.appendChild(tableWrapper);

            const table = document.createElement('table');
            table.className = 'reservations_table';
            tableWrapper.appendChild(table);

            backButton.addEventListener('click', () => {
                header.remove();
                paragraph.remove();
                table.remove();
                reservationsSection.classList.remove("active");
                messagesSection.classList.remove("inactive");
                insertVideotapesSection.classList.remove("inactive");
                backButton.remove();
            });

            // Costruisce la tabella, aggiungendo le intestazioni e le righe per ogni prenotazione
            const headerRow = document.createElement('tr');
            table.appendChild(headerRow);

            const headers = ['Reservation ID', 'User', 'Videotape', 'Start', 'End', 'Cancel Reservation'];
            headers.forEach(header => {
                const th = document.createElement('th');
                th.textContent = header;
                headerRow.appendChild(th);
            });

            for (let reservation of result.reservations) {
                const row = document.createElement('tr');
                
                const values = [
                    reservation.id,
                    reservation.user,
                    reservation.videotape,
                    reservation.start_date.slice(0, 10),
                    reservation.end_date.slice(0, 10)
                ];

                values.forEach(value => {
                    const td = document.createElement('td');
                    td.textContent = value;
                    row.appendChild(td);
                });
                
                const cancelButton = document.createElement('button');
                cancelButton.type = 'button';
                cancelButton.className = 'table_button';
                cancelButton.textContent = 'Cancel';
                cancelButton.setAttribute('id', reservation.id);
                cancelButton.addEventListener('click', cancelReservation);
                const td = document.createElement('td');
                td.appendChild(cancelButton);
                row.appendChild(td);
                table.appendChild(row);
            }
        }
        else {
            alert(result.message);
        }
    }
    catch (error) {
        console.error("Errore: ", error);
    }
}

// Mostra la pagina per visualizzare i messaggi degli utenti
async function showMessages() {
    try {
        const response = await fetch("/api/get_messages");
        if (response.status === 302) {
            window.location.href = '/error.html?status=302';
        }
        const result = await response.json();

        if (result.success) {
            // Attiva la sezione per visualizzare i messaggi e disattiva le altre
            const messagesSection = document.getElementById('messages_section');
            messagesSection.classList.add('active');

            const reservationsSection = document.getElementById('reservations_section');
            reservationsSection.classList.add('inactive');

            const insertVideotapesSection = document.getElementById('insert_videotapes_section');
            insertVideotapesSection.classList.add("inactive");

            // Costruisce la pagina, aggiungendo titolo, descrizione, tabella e bottone di ritorno
            const backButton = document.createElement('button');
            backButton.setAttribute('id', 'res_area_back_button');
            backButton.textContent = 'Back';
            messagesSection.appendChild(backButton);

            const header = document.createElement('h2');
            header.textContent = 'Messages';
            header.className = 'res_area_header';
            messagesSection.appendChild(header);

            const paragraph = document.createElement('p');
            paragraph.textContent = 'Here are all the messages sent by the users and notifications from the system';
            messagesSection.appendChild(paragraph);

            const tableWrapper = document.createElement('div');
            tableWrapper.className = 'table_wrapper';
            messagesSection.appendChild(tableWrapper);

            const table = document.createElement('table');
            table.className = 'messages_table';
            tableWrapper.appendChild(table);

            backButton.addEventListener('click', () => {
                header.remove();
                paragraph.remove();
                table.remove();
                messagesSection.classList.remove("active");
                reservationsSection.classList.remove("inactive");
                insertVideotapesSection.classList.remove("inactive");
                backButton.remove();
            });

            const headerRow = document.createElement('tr');
            table.appendChild(headerRow);

            // Costruisce la tabella, aggiungendo le intestazioni e le righe per ogni messaggio
            const headers = ['Message ID', 'Sender','Email', 'First Name', 'Last Name', 'Date', 'Message'];
            headers.forEach(header => {
                const th = document.createElement('th');
                th.textContent = header;
                headerRow.appendChild(th);
            });

            for (let message of result.messages) {
                const row = document.createElement('tr');
                
                const values = [
                    message.id,
                    message.sender,
                    message.email,
                    message.first_name,
                    message.last_name,
                    message.date.slice(0, 10),
                    message.message
                ];

                values.forEach((value, index) => {
                    const td = document.createElement('td');
                    // Se è la colonna dell'email, crea un link per inviare un'email
                    if (index === 2) {
                        const a = document.createElement('a');
                        a.href = 'mailto:' + value;
                        a.textContent = value;
                        td.appendChild(a);
                    } else {
                        td.textContent = value;
                    }
                    row.appendChild(td);
                });
                table.appendChild(row);
            }
        }
        else {
            alert(result.message);
        }
    }
    catch (error) {
        console.error("Errore: ", error);
    }
}

// Al click del bottone di cancellazione, invia la richiesta per cancellare la prenotazione specificata
async function cancelReservation(event) {
    const button = event.target;
    const reservationId = button.id;

    try {
        const jsonData = JSON.stringify({id: reservationId});
        const response = await fetch("/api/cancel_reservation", {
            method: 'DELETE',
            headers: {'Content-Type': 'application/json'},
            body: jsonData
        });
        if (response.status === 302) {
            window.location.href = '/error.html?status=302';
        }
        const result = await response.json();
        alert(result.message);

        // Se la richiesta è stata effettuata con successo, mostra la pagina con le prenotazioni aggiornate
        if(result.success) showReservations();

    }
    catch (error) {
        console.error("Errore", error);
    }
}

// Richiede il logout dell'admin
async function logout() {
    try {
            const response = await fetch("/api/logout", {
                method: "POST",
                credentials: "include"
            });

            if (response.ok) {
                window.location.href = "/index.html";
            } else {
                console.error("Errore nel logout");
            }
        } catch (error) {
            console.error("Errore nella richiesta di logout:", error);
        }
}

// Cambia il logo della pagina in base alla larghezza della finestra
function changeLogo() {
    const oldLogo = document.getElementById("topnav_logo");
    if (oldLogo) oldLogo.remove();

    const logo = document.createElement('img');
    logo.setAttribute('id','topnav_logo');

    logo.setAttribute("alt", "Random Play");
    if(window.innerWidth <= 900) {
        logo.setAttribute("src", "/images/random_play_logo_small.png");
    } else {
        logo.setAttribute("src", "/images/random_play_logo.png");
    }
    const topnav = document.getElementById("topnav");
    topnav.prepend(logo);
}

// Apre o chiude il menu a tendina
function openMenu() {
    document.getElementsByClassName("menu")[0].classList.toggle("responsive");
    const burgerIcon = document.getElementById("burger");
    if(burgerIcon.getAttribute("src") == "/images/burger_open.png") {
        burgerIcon.style.transform = "rotate(180deg)";
        burgerIcon.setAttribute("src", "/images/burger_close.png"); 
    } else {
        burgerIcon.style.transform = "rotate(0deg)";
        burgerIcon.setAttribute("src", "/images/burger_open.png");
    }
}