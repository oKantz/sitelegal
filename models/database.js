const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Inicializar tabelas
db.serialize(() => {
  // Tabela de usuários
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Tabela de códigos de casal
  db.run(`CREATE TABLE IF NOT EXISTS codigos_casal (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT UNIQUE NOT NULL,
    user1_id INTEGER NOT NULL,
    user2_id INTEGER,
    expira_em DATETIME NOT NULL,
    usado BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user1_id) REFERENCES users (id),
    FOREIGN KEY (user2_id) REFERENCES users (id)
  )`);

  // Tabela de planilhas
  db.run(`CREATE TABLE IF NOT EXISTS planilhas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    casal_id INTEGER NOT NULL,
    nome TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Tabela de salários
  db.run(`CREATE TABLE IF NOT EXISTS salarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    planilha_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    mes_ano TEXT NOT NULL,
    salario DECIMAL(10,2) NOT NULL,
    guardado DECIMAL(10,2) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (planilha_id) REFERENCES planilhas (id),
    FOREIGN KEY (user_id) REFERENCES users (id)
  )`);

  // Tabela de metas
  db.run(`CREATE TABLE IF NOT EXISTS metas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    planilha_id INTEGER NOT NULL,
    nome TEXT NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    observacoes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (planilha_id) REFERENCES planilhas (id)
  )`);

  console.log('✅ Banco de dados inicializado!');
});

module.exports = db;