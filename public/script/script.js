window.onload = function() {
    changeLogo();

    // Se nella pagina di errore e viene passato un parametro, mostra lo stato di errore
    const errorStatusElem = document.getElementById('error-status');
    if (errorStatusElem) {
        const params = new URLSearchParams(window.location.search);
        const status = params.get('status') || 'Unknown';
        errorStatusElem.textContent = status + ' Error';
    }

    // Controlla pagina caricata
    switch (window.location.pathname) {
        case '/':
            console.log("Home page");
            handleHome();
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

// Gestisce la pagina home
// Mostra le immagini in loop e gestisce i bottoni per passare alle immagini precedenti e successive
function handleHome() {
    let index = 0;

    document.getElementById("next_button").addEventListener("click", () => {
        index = move(index, 1);
    });    
    document.getElementById("prev_button").addEventListener("click", () => {
        index = move(index, -1);
    });

    setInterval(() => {
        index = move(index, 1)
    }, 9000);
}

// Mostra, una alla volta, le immagini nello slideshow
function move(index, direction) {
    const track = document.getElementById("slideshow_track");
    const slides = document.getElementsByClassName("slide");

    // Calcolo la larghezza delle immagini
    const slideWidth = slides[0].offsetWidth;

    // Aggiorno l'indice ciclando tra le slides
    // direction = indica se passare all'immagine precedente o alla succesiva
    // slides.length = assicura il loop
    index = (index + direction + slides.length) % (slides.length);

    // Calcolo lo spostamento orizzontale necessario
    const offset = -(index * slideWidth);

    track.style.transform = `translateX(${offset}px)`;
    
    return index;
}

// Gestisce la pagina Rent
// Chiama la funzione per ottenere le videocassette dal server 
// Ottenute le videoccassette chiama la funzione per costruire la pagina
// Se è stato passato un parametro movieId, mostra i dettagli della videocassetta selezionata
async function handleRent(){
    const result = await getVideotapes();
    let mainContainer = document.getElementById('videotapes_section');
    if (result.success && result.videotapes) {
        buildRentPage(result.videotapes);
        
        const params = new URLSearchParams(window.location.search);
        const videotape = params.get('movieId');
        if (videotape) {
            await showVideotape(videotape);
            showReservationForm(videotape);
        }
    }
    else {
        const paragraph = document.createElement('p');
        paragraph.textContent = result.message;
        mainContainer.appendChild(paragraph);
    }
}

// Richiede tutte le videocassette al server
async function getVideotapes(){
    const response = await fetch("/api/get_videotapes");
    const data = await response.json();
    return data;
    
}

// Costruisce la pagina per la sezione videocassette
function buildRentPage(videotapes) {
    const videotapesContainer =  document.getElementById('videotapes_container');

    for (let videotape of videotapes) {

        const container = document.createElement('div');
        container.className = 'movie_container';
        videotapesContainer.appendChild(container);
        
        const image = document.createElement('img');
        image.className = 'movie_image';
        image.setAttribute('src', videotape.image);
        container.appendChild(image);

        const div = document.createElement('div');
        div.className = 'movie_overlay';
        container.appendChild(div);

        const title = document.createElement('h3');
        title.className = 'movie_title';
        title.textContent = videotape.title;
        div.appendChild(title);

        const button = document.createElement('button');
        button.className = 'movie_button';
        button.setAttribute('id', videotape.title);
        button.textContent = 'Details';
        div.appendChild(button);
        button.addEventListener("click", () => showVideotape(button.id));   
    
    }
}

// Mostra i dettagli della videocassetta selezionata
async function showVideotape(videotape) {
    // Chiude  i dettagli delle eventuali videocassette già aperte
    const openContainers = document.querySelectorAll(".movie_container.active");
    openContainers.forEach(container => {
        const backButton = document.getElementById('hide_details');
        if (backButton) backButton.click();
    });

    const detailsButton = document.getElementById(videotape);

    // Richiede i dettagli della videocassetta al server
    const response = await fetch(`/api/get_videotape_details?title=${encodeURIComponent(videotape)}`);
    const result = await response.json();

    if (result.success) {
        // Aggiunge la classe active per definirne lo stile nel file CSS
        const movieContainer = detailsButton.closest('.movie_container');
        movieContainer.classList.add("active");

        window.scroll(0,100);

        // Sposta in cima la videocassetta di cui si stanno visualizzando i dettagli
        const videotapesContainer = document.getElementById('videotapes_container');
        videotapesContainer.prepend(movieContainer);

        // Costruisce la pagina aggiungendo i dettagli richiesti e i bottoni con le rispettive funzioni
        const detailsContainer = document.createElement('div');
        detailsContainer.setAttribute('id', 'details_container');
        movieContainer.appendChild(detailsContainer);

        detailsButton.style.display = "none";

        const details = result.details[0];

        const movieTitle = movieContainer.querySelector('.movie_title');
        detailsContainer.prepend(movieTitle);

        const genreLine = document.createElement('p');
        const label = document.createElement('strong');
        label.textContent = 'Genre:';
        genreLine.appendChild(label);
        genreLine.appendChild(document.createTextNode(' ' + details.genre));
        detailsContainer.appendChild(genreLine);

        const description = document.createElement('p');
        description.className = 'movie_description';
        description.textContent = details.description;
        detailsContainer.appendChild(description);

        const rentButton = document.createElement('button');
        rentButton.setAttribute('id', 'rent_button');
        rentButton.textContent = 'Rent';
        detailsContainer.appendChild(rentButton);
        rentButton.addEventListener("click", () => rentVideotape(videotape));

        const backButton = document.createElement('button');
        backButton.setAttribute('id', 'hide_details');
        backButton.textContent = 'Back';
        movieContainer.prepend(backButton);
        backButton.addEventListener("click", () => {
            detailsContainer.remove();
            backButton.remove();
            detailsButton.style.display = "inline-block";
            movieContainer.classList.remove("active");
            movieContainer.querySelector('.movie_overlay').prepend(movieTitle);
        });

    }
    else {
        alert(result.message);
    }
    
}

// Gestisce la richiesta di prenotazione di una videocassetta
// Mostra il form di prenotazione se l'utente è autenticato
// Reindirizza l'utente non autenticato alla pagina di login, ricordando il titolo della videocassetta selezionata
async function rentVideotape(videotape) {
    try {
        const response = await fetch("/api/check_auth");
        const result = await response.json();
        const isUserLoggedIn = result.loggedIn && result.role === 'user';
        if (isUserLoggedIn) {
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
        console.error("Errore: ", error);
        window.location.href = `/reserved_area.html?redirect=/rent.html&movieId=${videotape}`;
    }
}

// Mostra il form di prenotazione
function showReservationForm(videotape) {
    // Nasconde il bottone per aprire il form
    const rentButton = document.getElementById('rent_button');
    if (rentButton) rentButton.style.display = "none";

    // Rimuove eventuali form già esistenti
    const oldForm = document.getElementById('reservation_form');
    if (oldForm) oldForm.remove();

    // Crea il form di prenotazione
    const form = document.createElement('form');
    form.id = 'reservation_form';

    // Aggiunge il campo data-videotape, contenente il titolo del film selezionato, al form
    form.dataset.videotape = videotape;

    const currentDate = new Date().toJSON().slice(0, 10);

    // Data inizio prenotazione 
    const labelStart = document.createElement('label');
    labelStart.textContent = 'Start Date: ';
    
    const inputStart = document.createElement('input');
    inputStart.type = 'date';
    inputStart.name = 'start_date';
    inputStart.setAttribute('min', currentDate);
    inputStart.required = true;
    
    labelStart.appendChild(inputStart);
    form.appendChild(labelStart);
    
    // Data fine prenotazione
    const labelEnd = document.createElement('label');
    labelEnd.textContent = 'End Date: ';
    
    const inputEnd = document.createElement('input');
    inputEnd.type = 'date';
    inputEnd.name = 'end_date';
    inputEnd.setAttribute('min', currentDate);
    inputEnd.required = true;
    
    labelEnd.appendChild(inputEnd);
    form.appendChild(labelEnd);

    // Bottone annulla
    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.textContent = 'Cancel';
    cancelButton.onclick = () => {
        form.remove();
        rentButton.style.display = "inline-block";
    }
    form.appendChild(cancelButton);

    // Bottone conferma
    const reserveButton = document.createElement('button');
    reserveButton.type = 'submit';
    reserveButton.textContent = 'Reserve';
    form.appendChild(reserveButton)


    
    const detailsContainer = document.getElementById('details_container');
    if (detailsContainer) detailsContainer.appendChild(form);
    
    // Definisco il comportamento da assumere quando il form viene inviato
    form.addEventListener('submit', sendReservation);
}

// Invia la richiesta di prenotazione al server
async function sendReservation(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    data.videotape = form.dataset.videotape;

    try {
        const jsonData = JSON.stringify(data);
        const response = await fetch("/api/send_reservation", {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: jsonData
        });
        if (response.status === 302) {
            window.location.href = '/error.html?status=302';
        }
        const result = await response.json();

        const oldRes = document.getElementById('reservation_response')
        if (oldRes) oldRes.remove();
        const formRes = document.createElement('p');
        formRes.textContent = result.message;
        formRes.setAttribute('id', 'reservation_response');
        form.closest('#details_container').appendChild(formRes);
        if (result.success) form.remove();
    } 
    catch (error) {
        console.error("Errore:", error);
    }
}

// Gestisce la pagina Contacts
// Mostra il form per inviare un messaggio al server
function handleSubmitMessage(){
    const infoForm = document.getElementById("info_form");
    if(infoForm) {
        infoForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        await submitMessage();
        });
    }
}

// Invia il messaggio al server
async function submitMessage() {

    const formRes = document.getElementById("info_form_res");
    const form = document.getElementById("info_form");
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
        const jsonData = JSON.stringify(data);
        const response = await fetch("/api/send_message", {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: jsonData
        });
        const result = await response.json();
        formRes.textContent = result.message;
        if (result.success) form.reset();
    } 
    catch (error) {
        console.error("Errore:", error);
    }
}

// Gestisce la pagina Reserved Area
// Mostra i form per registrare un nuovo utente o effettuare il login
function handleReservedArea(){
    const registerForm = document.getElementById("register_form");
    if(registerForm) registerForm.addEventListener("submit", register);

    const userLoginForm = document.getElementById("user_login_form");
    if(userLoginForm) userLoginForm.addEventListener("submit", login);

    const adminLoginForm = document.getElementById("admin_login_form");
    if(adminLoginForm) adminLoginForm.addEventListener("submit", login);
}

// Registra un nuovo utente
async function register(event) {
    event.preventDefault();
    const form = document.getElementById("register_form");
    const formRes = document.getElementById("register_form_res");

    const formData = new FormData(form)
    const data = Object.fromEntries(formData.entries());
    
    if(data['password'] !== data['confirm_password']) {
        formRes.textContent = "The passwords do not match";
        return;
    }

    try {
        const jsonData = JSON.stringify(data);
        const response = await fetch("/api/register", {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: jsonData
        });
        const result = await response.json();
        formRes.textContent = result.message;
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

// Effettua il login dell'utente o dell'admin
async function login(event) {
    event.preventDefault();
    const form = event.target;
    const formRes = document.getElementById(form.id.concat("_res"));

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
        const jsonData = JSON.stringify(data);
        let response;

        if (form.id === "user_login_form") {  
            response = await fetch("/api/user_login", {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: jsonData
            });
        } else if (form.id === "admin_login_form") {
            response = await fetch("/api/admin_login", {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: jsonData
            });
        }
        const result = await response.json();
        formRes.textContent = result.message;
        if (result.success && form.id === "user_login_form") {
            form.reset();
            // Se sono stati passati dei parametri, reindirizza l'utente alla pagina Rent ricordando il titolo della videocassetta che era stata selezionata
            // Altrimenti reindirizza alla pagina di user_dashboard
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

// Rende visibile i form di login
function showLogin(overlayId, formId) {
    const form = document.getElementById(formId);
    if (form) form.reset();

    const overlay = document.getElementById(overlayId);
    overlay.classList.toggle('active');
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