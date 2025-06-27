window.onload = function() {
    changeLogo();
}

window.onresize = function() {
    changeLogo();
}

async function showReservations() {
    try {
        const response = await fetch("/api/get_reservations");
        const result = await response.json();

        if (result.success) {
            const reservations_section = document.getElementById('reservations_section');

            const old_table = document.getElementsByClassName('reservations_table')[0];
            if (old_table) old_table.remove();

            const table = document.createElement('table');
            table.className = 'reservations_table';
            reservations_section.appendChild(table);

            const header_row = document.createElement('tr');
            table.appendChild(header_row);

            const headers = ['Reservation ID', 'User', 'Videotape', 'Start', 'End', 'Cancel Reservation'];
            headers.forEach(header => {
                const th = document.createElement('th');
                th.textContent = header;
                header_row.appendChild(th);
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
                
                const cancel_button = document.createElement('button');
                cancel_button.type = 'button';
                cancel_button.className = 'table_button'
                cancel_button.textContent = 'Cancel';
                cancel_button.setAttribute('id', reservation.id)
                cancel_button.addEventListener('click', cancelReservation);
                row.appendChild(cancel_button);

                table.appendChild(row)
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

async function showMessages() {
    try {
        const response = await fetch("/api/get_messages");
        const result = await response.json();

        if (result.success) {
            const messages_section = document.getElementById('messages_section');

            const old_table = document.getElementsByClassName('messages_table')[0];
            if (old_table) old_table.remove();

            const table = document.createElement('table');
            table.className = 'messages_table';
            messages_section.appendChild(table);

            const header_row = document.createElement('tr');
            table.appendChild(header_row);

            const headers = ['Message ID', 'Sender','Email', 'First Name', 'Last Name', 'Date', 'Message'];
            headers.forEach(header => {
                const th = document.createElement('th');
                th.textContent = header;
                header_row.appendChild(th);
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

                values.forEach(value => {
                    const td = document.createElement('td');
                    td.textContent = value;
                    row.appendChild(td);
                });

                table.appendChild(row)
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

async function cancelReservation(event) {
    const button = event.target;
    const reservation_id = button.id;

    try {
        const json_data = JSON.stringify({id: reservation_id});
        const response = await fetch("/api/cancel_reservation", {
            method: 'DELETE',
            headers: {'Content-Type': 'application/json'},
            body: json_data
        });
        const result = await response.json();
        alert(result.message);

        if(result.success) showReservations();

    }
    catch (error) {
        console.error("Errore", error);
    }
}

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


function changeLogo() {
    const img = document.getElementsByClassName("topnav_logo")[0];
    img.setAttribute("alt", "Random Play");
    if(window.innerWidth <= 900) {
        img.setAttribute("src", "../images/random_play_logo_small.png");
    } else {
        img.setAttribute("src", "../images/random_play_logo.png");
    }
}

function openMenu() {
    document.getElementsByClassName("menu")[0].classList.toggle("responsive");
    const burger_icon = document.getElementById("burger");
    if(burger_icon.getAttribute("src") == "../images/burger_open.png") {
        burger_icon.style.transform = "rotate(180deg)";
        burger_icon.setAttribute("src", "../images/burger_close.png"); 
    } else {
        burger_icon.style.transform = "rotate(0deg)";
        burger_icon.setAttribute("src", "../images/burger_open.png");
    }
}