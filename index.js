const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const session = require("express-session");
const app = express();
const port = 3000;

// Middleware para interpretar JSON e formulários
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos da pasta public
app.use(express.static("public"));

// Configurar sessão
app.use(session({
  secret: "segredo123",
  resave: false,
  saveUninitialized: true
}));

// Conectar ao banco SQLite
const db = new sqlite3.Database("./banco.db", (err) => {
  if (err) {
    console.error("Erro ao conectar no banco:", err.message);
  } else {
    console.log("Conectado ao banco SQLite.");
  }
});

// Criar tabela de usuários se não existir
db.run(`CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT NOT NULL
)`);

// Array de produtos fictícios
const produtos = [
  { id: 1, nome: "Pedra da Lua", preco: 50 },
  { id: 2, nome: "Fragment de Plutão", preco: 87.50 },
  { id: 3, nome: "Mochila a Jato", preco: 120.00 }
];

// --------------------
// PÁGINA PRINCIPAL (Mini-blog)
// --------------------
app.get("/", (req, res) => {
  const usuario = req.session.usuario;

  res.send(`
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>future-shopping</title>
        <style>
          body { font-family: Arial, sans-serif; margin:0; padding:0; background:#f0f0f0; }
          .container { max-width: 800px; margin:auto; padding:20px; }
          .card { background:#fff; padding:20px; border-radius:10px; margin-bottom:20px; box-shadow:0 2px 5px rgba(0,0,0,0.1); }
          h1,h2,h3 { color:#333; }
          input[type=text], input[type=email] { width:100%; padding:10px; margin:5px 0; border-radius:5px; border:1px solid #ccc; }
          button { padding:10px 20px; border:none; border-radius:5px; background:#4CAF50; color:white; cursor:pointer; }
          a.button { display:inline-block; padding:10px 20px; background:#2196F3; color:white; border-radius:5px; text-decoration:none; margin-top:10px; }
          .usuarios-link { position: fixed; bottom:10px; right:10px; font-size:14px; color:#999; text-decoration:none; }
          @media (max-width:600px) { .container { padding:10px; } }
        </style>
      </head>
      <body>
        <div class="container">

          <div class="card">
            <h1>Bem-vindo(a) ao Shopping!</h1>
          </div>

          <div class="card">
            ${usuario ? `
              <p>Olá, <strong>${usuario.nome}</strong>! <a href="/logout" style="color:#f44336;">Sair</a></p>
            ` : `
              <h2>Cadastro de Usuário</h2>
              <form method="POST" action="/cadastro">
                <input type="text" name="nome" placeholder="Nome" required>
                <input type="email" name="email" placeholder="Email" required>
                <button type="submit">Cadastrar</button>
              </form>
            `}
          </div>

          <div class="card">
            <h2>Produtos</h2>
            <a class="button" href="/produtos">Ver Produtos</a>
          </div>

          <div class="card">
            <h2>VICTORIA SANTINNI</h2>
            <a class="button" href="/criadora">Ver Perfil</a>
          </div>

          <a class="usuarios-link" href="/usuarios">Ver usuários cadastrados</a>

        </div>
      </body>
    </html>
  `);
});

// --------------------
// ROTA CADASTRO
// --------------------
app.post("/cadastro", (req, res) => {
  const { nome, email } = req.body;

  if (!nome || !email) {
    return res.status(400).send("Nome e email são obrigatórios!");
  }

  const query = `INSERT INTO usuarios (nome, email) VALUES (?, ?)`;
  db.run(query, [nome, email], function(err) {
    if (err) {
      return res.status(500).send("Erro ao cadastrar usuário: " + err.message);
    }

    req.session.usuario = { nome, email };
    res.redirect("/");
  });
});

// --------------------
// LOGOUT
// --------------------
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

// --------------------
// ROTA PRODUTOS
// --------------------
app.get("/produtos", (req, res) => {
  let listaProdutos = produtos.map(p => `<li>${p.nome} - R$ ${p.preco.toFixed(2)}</li>`).join("");

  res.send(`
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Produtos - future-shopping</title>
        <style>
          body { font-family: Arial, sans-serif; background:#f0f0f0; margin:0; padding:0; }
          .container { max-width:600px; margin:auto; padding:20px; }
          .card { background:#fff; padding:20px; border-radius:10px; margin-bottom:20px; box-shadow:0 2px 5px rgba(0,0,0,0.1); }
          ul { list-style:none; padding:0; font-size:18px; }
          a.button { display:inline-block; padding:10px 20px; background:#4CAF50; color:white; border-radius:5px; text-decoration:none; margin-top:10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="card">
            <h1>Produtos</h1>
            <ul>${listaProdutos}</ul>
            <a class="button" href="/">Voltar</a>
          </div>
        </div>
      </body>
    </html>
  `);
});

// --------------------
// ROTA CRIADORA
// --------------------
app.get("/criadora", (req, res) => {
  res.send(`
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Perfil da Criadora - future-shopping</title>
        <style>
          body { font-family: Arial, sans-serif; background:#f0f0f0; margin:0; padding:0; }
          .container { max-width:600px; margin:auto; padding:20px; text-align:center; }
          img { width:200px; height:200px; border-radius:50%; display:block; margin:auto; }
          .card { background:#fff; padding:20px; border-radius:10px; box-shadow:0 2px 5px rgba(0,0,0,0.1); }
          a.button { display:inline-block; padding:10px 20px; background:#4CAF50; color:white; border-radius:5px; text-decoration:none; margin-top:10px; }
        </style>
      </head>
      <body>
        <div class="container card">
          <h1>VICTORIA SANTINNI</h1>
          <img src="/victoria.jpg" alt="Foto da Victoria">
          <p>Programadora PdA. Amo mitologias, escrever e desenvolver projetos web. Futura perita cibernética!</p>
          <a class="button" href="/">Voltar</a>
        </div>
      </body>
    </html>
  `);
});

// --------------------
// ROTA PARA LISTAR USUÁRIOS
// --------------------
app.get("/usuarios", (req, res) => {
  db.all("SELECT * FROM usuarios", [], (err, rows) => {
    if (err) {
      return res.status(500).send("Erro ao listar usuários: " + err.message);
    }

    let lista = "<h1>Usuários cadastrados:</h1><ul>";
    rows.forEach(user => {
      lista += `<li>${user.nome} - ${user.email}</li>`;
    });
    lista += "</ul><a href='/'>Voltar</a>";
    res.send(lista);
  });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
