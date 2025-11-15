const express = require('express');
const db = require('../models/database');
const router = express.Router();

// Criar planilha
router.post('/criar', (req, res) => {
  const { casal_id, nome } = req.body;

  db.run(
    'INSERT INTO planilhas (casal_id, nome) VALUES (?, ?)',
    [casal_id, nome],
    function(err) {
      if (err) return res.status(500).json({ error: 'Erro ao criar planilha' });
      res.json({ id: this.lastID, nome, message: 'Planilha criada com sucesso!' });
    }
  );
});

// Adicionar salário
router.post('/salario', (req, res) => {
  const { planilha_id, user_id, mes_ano, salario, guardado } = req.body;

  db.run(
    `INSERT INTO salarios (planilha_id, user_id, mes_ano, salario, guardado) 
     VALUES (?, ?, ?, ?, ?)`,
    [planilha_id, user_id, mes_ano, salario, guardado],
    function(err) {
      if (err) return res.status(500).json({ error: 'Erro ao adicionar salário' });
      res.json({ message: 'Salário registrado com sucesso!' });
    }
  );
});

// Adicionar meta
router.post('/meta', (req, res) => {
  const { planilha_id, nome, valor, observacoes } = req.body;

  db.run(
    'INSERT INTO metas (planilha_id, nome, valor, observacoes) VALUES (?, ?, ?, ?)',
    [planilha_id, nome, valor, observacoes || ''],
    function(err) {
      if (err) return res.status(500).json({ error: 'Erro ao adicionar meta' });
      res.json({ message: 'Meta adicionada com sucesso!' });
    }
  );
});

module.exports = router;