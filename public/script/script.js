

window.onload = function() {
    changeLogo();

    // Controlla pagina caricata
    switch (window.location.pathname) {
        case '/':
            console.log("Home page");
            break;
        case '/rent.html':
            console.log("Rent page");
            handle_rent();
            break;
        case '/contacts.html':
            console.log("Contacts page");
            handle_submit_message();
            break;
        case '/reserved_area.html':
            console.log("Reserved Area page");
            handle_reserved_area();
            break;
        default:
            console.log("Unknown page");
    }
}

window.onresize = function() {
    changeLogo();
}

async function handle_rent(){
    const result = await get_videotapes();
    let main_container = document.getElementById('videotapes_section');
    console.log(result);
    if (result.success && result.videotapes) {
        build_rent_page(result.videotapes);
    }
    else {
        const paragraph = document.createElement('p');
        paragraph.textContent = result.message;
        main_container.appendChild(paragraph);
    }
}

async function get_videotapes(){
    const response = await fetch("/api/get_videotapes");
    const data = await response.json();
    return data;
    
}

function build_rent_page(videotapes) {
    let container =  document.getElementById('videotapes_container');

    for (let videotape of videotapes) {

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


        if(!videotape.reserved) {
            const button = document.createElement('button');
            button.className = 'movie_button';
            button.setAttribute('id', videotape.title.replaceAll(' ', '_'));
            button.textContent = 'Rent';
            container.appendChild(button);
            button.addEventListener("click", rent_videotape)
        }
    }
}

function rent_videotape(event) {
    const movie = event.target.id;
}


function handle_submit_message(){
    const info_form = document.getElementById("info_form");
    if(info_form) {
        info_form.addEventListener("submit", async (event) => {
        event.preventDefault();
        await submit_message();
        });
    }
}

async function submit_message() {

    const form_res = document.getElementById("info_form_res");
    const form = document.getElementById("info_form");
    const form_data = new FormData(form);
    const data = Object.fromEntries(form_data.entries());

    try {
        const json_data = JSON.stringify(data);
        console.log(json_data);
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

function handle_reserved_area(){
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
            window.location.href = "/user_private/reserved_user.html";
        }
        else if (result.success && form.id === "admin_login_form"){
            form.reset();
            window.location.href = "/admin_private/reserved_admin.html";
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