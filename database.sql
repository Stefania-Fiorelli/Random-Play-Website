DROP DATABASE IF EXISTS random_play;
CREATE DATABASE IF NOT EXISTS random_play;
USE random_play;

CREATE TABLE IF NOT EXISTS Videotapes (
    title VARCHAR(100) NOT NULL PRIMARY KEY,
    genre VARCHAR (20) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    image VARCHAR(200) NOT NULL
);

CREATE TABLE IF NOT EXISTS Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(20) NOT NULL,
    last_name VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS Reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user INT NOT NULL,
    FOREIGN KEY (user) REFERENCES Users(id) ON UPDATE CASCADE ON DELETE CASCADE,
    videotape VARCHAR(100) NOT NULL,
    FOREIGN KEY (videotape) REFERENCES Videotapes(title) ON UPDATE CASCADE ON DELETE CASCADE,
    start_date DATE,
    end_date DATE
);

CREATE TABLE IF NOT EXISTS Admins (
    admin VARCHAR(20) PRIMARY KEY,
    password VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS Messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(20) NOT NULL,
    last_name VARCHAR(20),
    email VARCHAR(100) NOT NULL,
    sender ENUM('System', 'User') NOT NULL,
    date DATE NOT NULL,
    message VARCHAR(1000) NOT NULL
);

INSERT INTO Users (first_name, last_name, email, password) VALUES
('Stefania', 'Fiorelli', 'stefania.fiorelli@studenti.unipg.it', 'stefania3');

INSERT INTO Admins (admin, password) VALUES
('admin', 'randomplay1!');


INSERT INTO Videotapes (title, genre, image, description) VALUES
('Starlight Knight', 'Adventure', '/images/videotapes/Starlight_Knight.png',
'After the meteor shower, it was no longer the peaceful city it once was. The appearance of evil monsters with unknown purposes plunged humanity into a great crisis. At this same time, the sworn enemy of the monsters, the Starlight Knights appeared!

This popular special effects show reached an 11.8% rating for its finale. Its initial target audience group was children, but the excellent monster designs and cool lines led to a large number of young fans. '),
('Coffee Mate', 'Comedy', '/images/videotapes/Coffee_Mate.png',
'In the time it takes to enjoy just one cup of coffee, beautiful customer Angelina and a coffee machine named Mr. Rob fall in love. This is ...no more than an ordinary love story.

A very successful small-budget film. All the scenes that appear in the film happen right in the coffee shop. Excellent camera work and a variety of clever situations that take place in the store make for an interesting viewing experience that\'s not at all fatiguing for the audience. '),

('Enter the Ether', 'Suspence', '/images/videotapes/Enter_the_Ether.png',
'A Proxy infected with an unknown electronic virus becomes gradually unable to distinguish the real world from the virtual, and finally falls into a deep "sleep." In her sleep, she keeps searching for the truth of the virus in the bizarre electronic world of Ether.

A rare film with a Proxy as the main character. The dream scenes deliberately use an old cartoony style, on the one hand, to facilitate the audience to distinguish between dreams and reality, and on the other hand, to also add a distant and unique fantasy atmosphere to the film. '),

('Nihility', 'Retro', '/images/videotapes/Nihility.png',
'A fictional work based on images from the old civilization period. A scientist uncovers the possibility of a coming Hollow disaster and attempts to avert the disaster on his own after his warnings fall on deaf ears. He ultimately proves too weak to stop the disaster... '),

('The Big Hollow', 'Thriller', '/images/videotapes/The_Big_Hollow.png',
'An intern Hollow Investigator from one of the survivor cities encounters a massive crisis on the very first day at work. An enormous Hollow suddenly expands and is predicted to engulf the entire city. '),

('Invasion: Next Gen', 'Action', '/images/videotapes/Invasion_Next_Gen.png',
'An unusual Hollow appears in a city that contains Ethereals that can exist in environments outside of the Hollows. These frightening creatures leave their nest in the Hollow, and enter the city... ');


