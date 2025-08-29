const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const port = 3000;

// Middleware para interpretar JSON
app.use(express.json());

// Conectar ao banco SQLite (se não existir, cria o arquivo "banco.db")
const db = new sqlite3.Database("./banco.db", (err) => {
  if (err) {
    console.error("Erro ao conectar no banco:", err.message);
  } else {
    console.log("Conectado ao banco SQLite.");
  }
});

// Criar tabela se não existir
db.run(`CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT NOT NULL
)`);

// Rota de teste
app.get("/", (req, res) => {
  res.send("API funcionando!");
});

// Rota para cadastrar usuário
app.post("/cadastro", (req, res) => {
  const { nome, email } = req.body;

  if (!nome || !email) {
    return res.status(400).json({ error: "Nome e email são obrigatórios!" });
  }

  const query = `INSERT INTO usuarios (nome, email) VALUES (?, ?)`;
  db.run(query, [nome, email], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Usuário cadastrado com sucesso!", id: this.lastID });
  });
});

// Rota para listar todos os usuários
app.get("/usuarios", (req, res) => {
  const query = `SELECT * FROM usuarios`;

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
