const express = require('express');
const db = require('../models/database');
const router = express.Router();

// Gerar código de casal
router.post('/gerar-codigo', (req, res) => {
  const { userId } = req.body;
  const codigo = Math.random().toString(36).substring(2, 8).toUpperCase();
  const expiraEm = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000); // 2 dias

  db.run(
    'INSERT INTO codigos_casal (codigo, user1_id, expira_em) VALUES (?, ?, ?)',
    [codigo, userId, expiraEm.toISOString()],
    function(err) {
      if (err) return res.status(500).json({ error: 'Erro ao gerar código' });
      res.json({ codigo, expira_em: expiraEm });
    }
  );
});

// Usar código de casal
router.post('/usar-codigo', (req, res) => {
  const { codigo, userId } = req.body;

  db.get(
    'SELECT * FROM codigos_casal WHERE codigo = ? AND expira_em > datetime("now") AND usado = FALSE',
    [codigo],
    (err, row) => {
      if (err) return res.status(500).json({ error: 'Erro no servidor' });
      if (!row) return res.status(400).json({ error: 'Código inválido ou expirado' });

      // Atualizar código como usado e adicionar segundo usuário
      db.run(
        'UPDATE codigos_casal SET user2_id = ?, usado = TRUE WHERE id = ?',
        [userId, row.id],
        function(err) {
          if (err) return res.status(500).json({ error: 'Erro ao usar código' });
          res.json({ message: 'Casal vinculado com sucesso!', casal_id: row.id });
        }
      );
    }
  );
});

module.exports = router;