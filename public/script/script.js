

window.onload = function() {
    changeLogo();

    // Controlla pagina caricata
    switch (window.location.pathname) {
        case '/':
            console.log("Home page");
            break;
        case '/rent.html':
            console.log("Rent page");
            handleRent();
            break;
        case '/contacts.html':
            console.log("Contacts page");
            handleSubmitMessage();
            break;
        case '/reserved_area.html':
            console.log("Reserved Area page");
            handleReservedArea();
            break;
        default:
            console.log("Unknown page");
    }
}

window.onresize = function() {
    changeLogo();
}

async function handleRent(){
    const result = await getVideotapes();
    let main_container = document.getElementById('videotapes_section');
    console.log(result);
    if (result.success && result.videotapes) {
        buildRentPage(result.videotapes);
        
        const params = new URLSearchParams(window.location.search);
        const videotape = params.get('movieId');
        if (videotape) {
            const button = document.getElementById(videotape);
            if (button) button.click();
        }
    }
    else {
        const paragraph = document.createElement('p');
        paragraph.textContent = result.message;
        main_container.appendChild(paragraph);
    }
}

async function getVideotapes(){
    const response = await fetch("/api/get_videotapes");
    const data = await response.json();
    return data;
    
}

function buildRentPage(videotapes) {
    const videotapes_container =  document.getElementById('videotapes_container');

    for (let videotape of videotapes) {

        const container = document.createElement('div');
        container.className = 'movie_container';
        videotapes_container.appendChild(container);

        const title = document.createElement('h3');
        title.className = 'movie_title';
        title.textContent = videotape.title;
        container.appendChild(title);

        
        const image = document.createElement('img');
        image.className = 'movie_image';
        image.setAttribute('src', videotape.image);
        container.appendChild(image);
        
        const label = document.createElement('strong');
        label.className = 'movie_genre';
        label.textContent = 'Genre:';
        container.appendChild(label);

        const genre = document.createElement('p');
        genre.className = 'movie_genre';
        genre.textContent = videotape.genre;
        container.appendChild(genre);

        const description = document.createElement('p');
        description.className = 'movie_description';
        description.textContent = videotape.description;
        container.appendChild(description);

        const button = document.createElement('button');
        button.className = 'movie_button';
        button.setAttribute('id', videotape.title);
        button.textContent = 'Rent';
        container.appendChild(button);
        button.addEventListener("click", rentVideotape)
    
    }
}

async function rentVideotape(event) {
    const videotape = event.target.id;
    try {
        const response = await fetch("/api/check_auth");
        const result = await response.json();
        const is_user_logged_in = result.loggedIn && result.role === 'user';
        if (is_user_logged_in) {
            showReservationForm(videotape);
        }
        else if (result.role === 'admin') {
            alert("You are currently logged in as an admin!");
        }
        else {
            window.location.href = `/reserved_area.html?redirect=/rent.html&movieId=${videotape}`;
        }
    }
    catch (error) {
        window.location.href = `/reserved_area.html?redirect=/rent.html&movieId=${videotape}`;
    }
}

function showReservationForm(videotape) {

    const old_form = document.getElementById('reservation_form');
    if (old_form) old_form.remove();

    const form = document.createElement('form');
    form.id = 'reservation_form';

    const current_date = new Date().toJSON().slice(0, 10);

    // Aggiunge il campo data-videotape, contenente il titolo del film selezionato, al form
    form.dataset.videotape = videotape;

    // Data inizio prenotazione 
    const label_start = document.createElement('label');
    label_start.textContent = 'Start Date: ';
    
    const input_start = document.createElement('input');
    input_start.type = 'date';
    input_start.name = 'start_date';
    input_start.setAttribute('min', current_date);
    input_start.required = true;
    
    label_start.appendChild(input_start);
    form.appendChild(label_start);
    
    // Data fine prenotazione
    const label_end = document.createElement('label');
    label_end.textContent = 'End Date: ';
    
    const input_end = document.createElement('input');
    input_end.type = 'date';
    input_end.name = 'end_date';
    input_end.setAttribute('min', current_date);
    input_end.required = true;
    
    label_end.appendChild(input_end);
    form.appendChild(label_end);

    // Bottone conferma
    const reserve_button = document.createElement('button');
    reserve_button.type = 'submit';
    reserve_button.textContent = 'Reserve';
    form.appendChild(reserve_button)

    // Bottone annulla
    const cancel_button = document.createElement('button');
    cancel_button.type = 'button';
    cancel_button.textContent = 'Cancel';
    cancel_button.onclick = () => form.remove();
    form.appendChild(cancel_button);
    
    document.getElementById(videotape).closest('.movie_container').appendChild(form);
    
    // Definisco il comportamento da assumere quando il form viene inviato
    form.addEventListener('submit', sendReservation);
}

async function sendReservation(event) {
    event.preventDefault();
    const form = event.target;
    const form_data = new FormData(form);
    const data = Object.fromEntries(form_data.entries());
    data.videotape = form.dataset.videotape;

    try {
        const json_data = JSON.stringify(data);
        const response = await fetch("/api/send_reservation", {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: json_data
        });
        const result = await response.json();

        const old_res = document.getElementById('reservation_response')
        if (old_res) old_res.remove();
        const form_res = document.createElement('p');
        form_res.textContent = result.message;
        form_res.setAttribute('id', 'reservation_response');
        form.closest('.movie_container').appendChild(form_res);
        if (result.success) form.remove();
    } 
    catch (error) {
        console.error("Errore:", error);
    }
}


function handleSubmitMessage(){
    const info_form = document.getElementById("info_form");
    if(info_form) {
        info_form.addEventListener("submit", async (event) => {
        event.preventDefault();
        await submitMessage();
        });
    }
}

async function submitMessage() {

    const form_res = document.getElementById("info_form_res");
    const form = document.getElementById("info_form");
    const form_data = new FormData(form);
    const data = Object.fromEntries(form_data.entries());

    try {
        const json_data = JSON.stringify(data);
        const response = await fetch("/api/send_message", {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: json_data
        });
        const result = await response.json();
        form_res.textContent = result.message;
        if (result.success) form.reset();
    } 
    catch (error) {
        console.error("Errore:", error);
    }
}

function handleReservedArea(){
    const register_form = document.getElementById("register_form");
    if(register_form) register_form.addEventListener("submit", register);

    const user_login_form = document.getElementById("user_login_form");
    if(user_login_form) user_login_form.addEventListener("submit", login);

    const admin_login_form = document.getElementById("admin_login_form");
    if(admin_login_form) admin_login_form.addEventListener("submit", login);
}

async function register(event) {
    event.preventDefault();
    const form = document.getElementById("register_form");
    const form_res = document.getElementById("register_form_res");

    const form_data = new FormData(form)
    const data = Object.fromEntries(form_data.entries());
    
    if(data['password'] !== data['confirm_password']) {
        form_res.textContent = "The passwords do not match";
        return;
    }

    try {
        const json_data = JSON.stringify(data);
        const response = await fetch("/api/register", {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: json_data
        });
        const result = await response.json();
        form_res.textContent = result.message;
        if(result.success) form.reset();
        const params = new URLSearchParams(window.location.search);
        const redirect = params.get('redirect');
        const videotape = params.get('movieId');
        if (redirect && videotape) {
            window.location.href = `${redirect}?movieId=${videotape}`
        }
    }
    catch (error) {
        console.error("Errore:", error);
    }
}

async function login(event) {
    
    event.preventDefault();
    const form = event.target;
    const form_res = document.getElementById(form.id.concat("_res"));

    const form_data = new FormData(form);
    const data = Object.fromEntries(form_data.entries());

    try {
        const json_data = JSON.stringify(data);
        let response;

        if (form.id === "user_login_form") {  
            response = await fetch("/api/user_login", {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: json_data
            });
        } else if (form.id === "admin_login_form") {
            response = await fetch("/api/admin_login", {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: json_data
            });
        }
        const result = await response.json();
        form_res.textContent = result.message;
        if (result.success && form.id === "user_login_form") {
            form.reset();
            const params = new URLSearchParams(window.location.search);
            const redirect = params.get('redirect');
            const videotape = params.get('movieId');
            if (redirect && videotape) {
                window.location.href = `${redirect}?movieId=${videotape}`
            } else {
                window.location.href = "/private/user_dashboard.html";
            }
        }
        else if (result.success && form.id === "admin_login_form"){
            form.reset();
            window.location.href = "/admin/admin_dashboard.html";
        }
    } 
    catch (error) {
        console.error("Errore:", error);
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