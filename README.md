# Random Play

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

### 4. Avviare MySQL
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
CREATE USER 'admin'@'localhost' IDENTIFIED BY 'randomplay1!';
GRANT ALL PRIVILEGES ON random_play.* TO 'admin'@'localhost';
FLUSH PRIVILEGES;
SHOW GRANTS FOR 'admin'@'localhost';
EXIT;
```

### 6. Popolare il Database
```bash
mysql -u admin -p random_play < database.sql
```

