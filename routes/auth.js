const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models/database');
const router = express.Router();

const JWT_SECRET = 'seu_jwt_secret_super_seguro_aqui';

// Registro
router.post('/register', async (req, res) => {
  const { nome, email, senha } = req.body;

  try {
    // Verificar se usuário já existe
    db.get('SELECT id FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) return res.status(500).json({ error: 'Erro no servidor' });
      if (row) return res.status(400).json({ error: 'Email já cadastrado' });

      // Hash da senha
      const hashedSenha = await bcrypt.hash(senha, 12);

      // Inserir usuário
      db.run('INSERT INTO users (nome, email, senha) VALUES (?, ?, ?)',
        [nome, email, hashedSenha],
        function(err) {
          if (err) return res.status(500).json({ error: 'Erro ao criar usuário' });

          const token = jwt.sign({ userId: this.lastID }, JWT_SECRET);
          res.json({ 
            token, 
            user: { id: this.lastID, nome, email },
            message: 'Usuário criado com sucesso!'
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro no servidor' });
  }
});

// Login
router.post('/login', (req, res) => {
  const { email, senha } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) return res.status(500).json({ error: 'Erro no servidor' });
    if (!user) return res.status(400).json({ error: 'Credenciais inválidas' });

    const senhaValida = await bcrypt.compare(senha, user.senha);
    if (!senhaValida) return res.status(400).json({ error: 'Credenciais inválidas' });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET);
    res.json({ 
      token, 
      user: { id: user.id, nome: user.nome, email: user.email }
    });
  });
});

module.exports = router;