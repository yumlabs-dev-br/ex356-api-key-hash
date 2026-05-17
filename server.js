const express = require('express');
const crypto = require('crypto');
const app = express();
app.use(express.json());

// BUG: API keys armazenadas em texto claro
// Se o banco vazar, todas as chaves são expostas imediatamente
const apiKeys = new Map([
  ['ak_live_abc123def456', { clienteId: 1, nome: 'Cliente A', ativa: true }],
  ['ak_live_xyz789uvw012', { clienteId: 2, nome: 'Cliente B', ativa: true }],
]);

// BUG: comparação em texto claro
app.use((req, res, next) => {
  if (req.path === '/api-keys' || req.path === '/login') return next();
  const key = req.headers['x-api-key'];
  if (!key) return res.status(401).json({ erro: 'API key obrigatória' });
  if (!apiKeys.has(key)) return res.status(401).json({ erro: 'API key inválida' }); // BUG: texto claro
  req.cliente = apiKeys.get(key);
  next();
});

app.get('/dados', (req, res) => {
  res.json({ cliente: req.cliente.nome, dados: 'secretos' });
});

// TODO: refatorar para armazenar SHA-256 das chaves
// 1. Gerar chave: mostrar UMA VEZ ao cliente (não armazenar plain)
// 2. Armazenar: hash SHA-256 da chave
// 3. Validar: hash da chave recebida e comparar com hash armazenado

app.post('/api-keys', (req, res) => {
  // TODO: gerar nova API key e retornar apenas uma vez
  res.json({ erro: 'Não implementado — implemente com hash' });
});

app.listen(3000);
