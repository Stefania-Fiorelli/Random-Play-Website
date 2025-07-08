# Random Play

## Manuale d'uso per Admin

Gli Admin possono effettuare l'accesso mediante il relativo form di login presente nella pagina Reserved Area
usando le credenziali:
<br> `Admin: admin` 
<br> `Password: randomplay1!`
### Insert Videotape
Gli Admin possono aggiungere, mediante il form nella sezione Insert Videotape, nuove videocassette disponibili per il noleggio. Affinchè l'immagine di copertina del film venga visualizzata è necessario che l'immagine venga inserita nella directory `/public/images/videotapes` e che nel campo Cover del form venga scritto il nome completo dell'immagine (es. `The_Ridu_Tour.png`).

### Show Reservations
Gli Admin possono visualizzare le prenotazioni di tutti gli utenti con le rispettive informazioni. Premendo il bottone `Cancel` possono decidere di cancellare una prenotazione. Se una prenotazione viene elimata, è generato un messaggio, con mittente System e destinatario l'utente che aveva effettuato la prenotazione, al fine di notificare gli utenti della cancellazione.

### Show Messages
Nella sezione Show Messages gli Admin possono visualizzare tutti i messaggi generati dal sistema e inviati dagli utenti, registrati e non, mediante il form presente nella pagina Contact. Possono rispondere tramite email premendo sull'email del cliente mittente.

## Avvio
```bash
npm start
```

## Installazione

### 1. Installare Node.js e NPM
``` bash
sudo apt update
sudo apt install nodejs npm
```

#### Verificare l'installazione
```bash
node -v
npm -v
```

### 2. Installare le dipendenze
```bash 
npm install package.json
```

### 3. Configurare l'ambiente
Creare un file `.env` nella directory del progetto contente i seguenti parametri e modificandoli se necessario:
```env
DB_PASSWORD='randomplay1!'
JWT_SECRET='gbeuDSAdwsfQGWQIASGYasdgh'
```

### 4. Installare MySQL Server
```bash
sudo apt-get install mysql-server
```

### 5. Avviare MySQL
``` bash 
sudo systemctl start mysql
```

### 5. Creare il Database Random Play
Accedere come root a MySQL:
```bash
sudo mysql -u root -p
```
Creare il Database:
```sql 
CREATE DATABASE random_play;
```

### 6. Creare un utente per il Database e fornire i permessi
```sql 
CREATE USER 'user1'@'localhost' IDENTIFIED BY 'randomplay1!';
GRANT ALL PRIVILEGES ON random_play.* TO 'user1'@'localhost';
FLUSH PRIVILEGES;
SHOW GRANTS FOR 'user1'@'localhost';
EXIT;
```

### 6. Popolare il Database
```bash
mysql -u user1 -p random_play < database.sql
```

