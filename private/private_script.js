window.onload = function() {
    changeLogo();
    showUserInfo();
}

window.onresize = function() {
    changeLogo();
}

// Mostra la pagina per visualizzare le informazioni dell'utente
async function showUserInfo() {
    try {
        const response = await fetch("/api/get_user_info");
        if (response.status === 302) {
            window.location.href = '/error.html?status=302';
        }
        const result = await response.json();

        if (result.success) {
            // Costruisce la pagina, aggiungendo titolo e informazioni dell'utente
            const userInfoHeader = document.getElementById('user_info');
            userInfoHeader.textContent = `, ${result.userInfo[0].first_name} ${result.userInfo[0].last_name}`;

            const userInfoDiv = document.getElementById('user_info_div');
            const userEmail = document.createElement('p');
            userEmail.textContent = `${result.userInfo[0].email}`;
            userInfoDiv.appendChild(userEmail);
        }
    }
    catch (error) {
        console.error("Errore: ", error);
    }
}   

// Mostra la pagina per visualizzare le prenotazioni dell'utente    
async function showReservations() {
    try {
        const response = await fetch("/api/get_reservations");
        if (response.status === 302) {
            window.location.href = '/error.html?status=302';
        }
        const result = await response.json();

        if (result.success) {
            // Rimuove la tabella esistente per crearne una nuova aggiornata, nel caso in cui l'utente si trovi già nella pagina e cancelli una prenotaione
            const oldBackButton = document.getElementById('res_area_back_button');
            if (oldBackButton) oldBackButton.click();

            // Attiva la sezione per visualizzare le prenotazioni e disattiva le altre
            const reservationsSection = document.getElementById('reservations_section');
            reservationsSection.classList.add("active");

            const messagesSection = document.getElementById('messages_section');
            messagesSection.classList.add("inactive");

            const userInfoDiv = document.getElementById('user_info_div');
            userInfoDiv.classList.add("inactive");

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
            paragraph.textContent = 'Here you can find all the reservations you made and, if you want, cancel them. Please note that if a reservation is cancelled you will receive a message from the system to notify you.';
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
                userInfoDiv.classList.remove("inactive");
                backButton.remove();
            });

            // Costruisce la tabella, aggiungendo le intestazioni e le righe per ogni prenotazione
            const headerRow = document.createElement('tr');
            table.appendChild(headerRow);

            const headers = ['Reservation ID', 'Videotape', 'Start', 'End', 'Cancel Reservation'];
            headers.forEach(header => {
                const th = document.createElement('th');
                th.textContent = header;
                headerRow.appendChild(th);
            });

            for (let reservation of result.reservations) {
                const row = document.createElement('tr');
                const values = [
                    reservation.id,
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

// Mostra la pagina per visualizzare i messaggi dell'utente
async function showMessages() {
    try {
        const response = await fetch("/api/get_messages");
        if (response.status === 302) {
            window.location.href = '/error.html?status=302';
        }
        const result = await response.json();

        if (result.success) {
            // Rimuove la tabella esistente per crearne una nuova aggiornata, nel caso in cui l'utente si trovi già nella pagina e cancelli una prenotaione
            const oldBackButton = document.getElementById('res_area_back_button');
            if (oldBackButton) oldBackButton.click();

            // Attiva la sezione per visualizzare i messaggi e disattiva le altre
            const messagesSection = document.getElementById('messages_section');
            messagesSection.classList.add('active');

            const reservationsSection = document.getElementById('reservations_section');
            reservationsSection.classList.add('inactive');

            const userInfoDiv = document.getElementById('user_info_div');
            userInfoDiv.classList.add("inactive");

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
            paragraph.textContent = 'Here you can find all the messages you sent and the notifications you received.';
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
                tableWrapper.remove();
                table.remove();
                messagesSection.classList.remove("active");
                reservationsSection.classList.remove("inactive");
                userInfoDiv.classList.remove("inactive");
                backButton.remove();
            });

            // Costruisce la tabella, aggiungendo le intestazioni e le righe per ogni messaggio
            const headerRow = document.createElement('tr');
            table.appendChild(headerRow);

            const headers = ['Message ID', 'Sender', 'Date', 'Message'];
            headers.forEach(header => {
                const th = document.createElement('th');
                th.textContent = header;
                headerRow.appendChild(th);
            });

            for (let message of result.messages) {
                const row = document.createElement('tr');
                const values = [
                    message.id,
                    message.sender === 'System' ? 'System' : 'You',
                    message.date.slice(0, 10),
                    message.message
                ];
                values.forEach(value => {
                    const td = document.createElement('td');
                    td.textContent = value;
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

        if(result.success) showReservations();

    }
    catch (error) {
        console.error("Errore", error);
    }
}

// Richiede il logout dell'utente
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