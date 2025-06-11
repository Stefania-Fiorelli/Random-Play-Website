USE random_play;

DROP TABLE IF EXISTS Videotapes;
CREATE TABLE IF NOT EXISTS Videotapes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    genre VARCHAR (20) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    image VARCHAR(200) NOT NULL
);

DROP TABLE IF EXISTS Users;
CREATE TABLE IF NOT EXISTS Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(20) NOT NULL,
    last_name VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(100) NOT NULL
);

DROP TABLE IF EXISTS Reservations;
CREATE TABLE IF NOT EXISTS Reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user INT NOT NULL,
    FOREIGN KEY (user) REFERENCES Users(id) ON UPDATE CASCADE ON DELETE CASCADE,
    videotape INT NOT NULL,
    FOREIGN KEY (videotape) REFERENCES Videotapes(id) ON UPDATE CASCADE ON DELETE CASCADE,
    start_date DATE,
    end_date DATE
);

DROP TABLE IF EXISTS Admins;
CREATE TABLE IF NOT EXISTS Admins (
    admin VARCHAR(20) PRIMARY KEY,
    password VARCHAR(100) NOT NULL
);

DROP TABLE IF EXISTS Messages;
CREATE TABLE IF NOT EXISTS Messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(20) NOT NULL,
    last_name VARCHAR(20),
    email VARCHAR(100) NOT NULL,
    message VARCHAR(1000) NOT NULL
);

INSERT INTO Users (first_name, last_name, email, password) VALUES
('Stefania', 'Fiorelli', 'stefaniafiorelli03@gmail.com', 'kaeya5stelle');


INSERT INTO Videotapes (title, genre, description, image) VALUES
('Starlight Knight', 'Adventure', 
'After the meteor shower, it was no longer the peaceful city it once was. The appearance of evil monsters with unknown purposes plunged humanity into a great crisis. At this same time, the sworn enemy of the monsters, the Starlight Knights appeared!

This popular special effects show reached an 11.8% rating for its finale. Its initial target audience group was children, but the excellent monster designs and cool lines led to a large number of young fans. ',
'images/starlight_knight.png'),
('Coffee Mate', 'Comedy',
'In the time it takes to enjoy just one cup of coffee, beautiful customer Angelina and a coffee machine named Mr. Rob fall in love. This is ...no more than an ordinary love story.

A very successful small-budget film. All the scenes that appear in the film happen right in the coffee shop. Excellent camera work and a variety of clever situations that take place in the store make for an interesting viewing experience that\'s not at all fatiguing for the audience. ',
'coffe_mate.png');