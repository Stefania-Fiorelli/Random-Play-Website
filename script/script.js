window.onload = function() {
    changeLogo();
}

window.onresize = function() {
    changeLogo();
}

function changeLogo() {
    const img = document.getElementsByClassName("topnav_logo")[0];
    img.setAttribute("alt", "Random Play");
    if(window.innerWidth <= 900) {
        img.setAttribute("src", "images/random_play_logo_small.png");
    } else {
        img.setAttribute("src", "images/random_play_logo.png");
    }
}

function openMenu() {
    document.getElementsByClassName("menu")[0].classList.toggle("responsive");
    const burger_icon = document.getElementById("burger");
    if(burger_icon.getAttribute("src") == "images/burger_open.png") {
        burger_icon.style.transform = "rotate(180deg)";
        burger_icon.setAttribute("src", "images/burger_close.png"); 
    } else {
        burger_icon.style.transform = "rotate(0deg)";
        burger_icon.setAttribute("src", "images/burger_open.png");
    }
}