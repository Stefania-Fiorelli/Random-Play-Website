

window.onload = function() {
    changeLogo();

    // Controlla pagina caricata
    switch (window.location.pathname) {
        case '/':
            console.log("Home page");
            break;
        case '/rent.html':
            console.log("Rent page");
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
        const response = await fetch("/send_message", {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: json_data
        });
        const result = await response.json();
        if (result.success) {
            form_res.textContent = result.message;
            form.reset();
        }
        else {
            form_res.textContent = result.message;
        }
    } 
    catch (error) {
        console.error("Errore:", error);
    }
}

function handle_reserved_area(){
    const user_login_form = document.getElementById("user_login_form");

    if(user_login_form){
        user_login_form.addEventListener("submit", async (event) => {
        event.preventDefault();
        await user_login();
        });
    }
}

async function user_login() {
    
    const form_res = document.getElementById("user_login_form_res");
    const form = document.getElementById("user_login_form");
    const form_data = new FormData(form);
    const data = Object.fromEntries(form_data.entries());

    try {
        const json_data = JSON.stringify(data);
        console.log(json_data);
        const response = await fetch("/user_login", {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: json_data
        });
        const result = await response.json();
        if (result.success) {
            form_res.textContent = result.message;
            form.reset();
        }
        else {
            form_res.textContent = result.message;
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