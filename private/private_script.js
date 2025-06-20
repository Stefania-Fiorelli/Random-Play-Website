async function showReservations() {
    try {
        const response = await fetch("/api/get_reservations");
        const result = await response.json();

        if (result.success) {
            const reservations_section = document.getElementById('reservations_section');

            const table = document.createElement('table');
            table.className = 'reservations_table';
            reservations_section.appendChild(table);

            const header_row = document.createElement('tr');
            table.appendChild(header_row);

            const headers = ['Reservation ID', 'Videotape', 'Start', 'End', 'Status', 'Cancel Reservation'];
            headers.forEach(header => {
                const th = document.createElement('th');
                th.textContent = header;
                header_row.appendChild(th);
            });

            
            for (let reservation of result.reservations) {
                const row = document.createElement('tr');
                
                const values = [
                    reservation.id,
                    reservation.videotape,
                    reservation.start_date.slice(0, 10),
                    reservation.end_date.slice(0, 10),
                    reservation.status ? 'Confirmed' : 'Cancelled'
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

            const table = document.createElement('table');
            table.className = 'messages_table';
            messages_section.appendChild(table);

            const header_row = document.createElement('tr');
            table.appendChild(header_row);

            const headers = ['Message ID', 'Date', 'Message'];
            headers.forEach(header => {
                const th = document.createElement('th');
                th.textContent = header;
                header_row.appendChild(th);
            });

            
            for (let message of result.messages) {
                const row = document.createElement('tr');
                
                const values = [
                    message.id,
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
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: json_data
        });
        const result = await response.json();

        alert(result.message);
    }
    catch (error) {
        console.error("Errore", error);
    }
}