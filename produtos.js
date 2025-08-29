const express = require("express");
const app = express();
const port = 3001; // Use uma porta diferente para não conflitar com o outro servidor

// Array de produtos fictícios
const produtos = [
  { id: 1, nome: "Pedra da Lua", preco: 50 },
  { id: 2, nome: "Fragment de Plutao", preco: 87.50 },
  { id: 3, nome: "Mochila a Jato", preco: 120.00 }
];

// Rota /produtos
app.get("/produtos", (req, res) => {
  res.json(produtos);
});

app.listen(port, () => {
  console.log(`Servidor de produtos rodando em http://localhost:${port}`);
});
