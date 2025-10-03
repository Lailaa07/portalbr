const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken'); // Tambahkan ini
const { User } = require('../models');
const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, email, password } = req.body;
  // Cari user berdasarkan username ATAU email
  const where = username ? { name: username } : { email };
  const user = await User.findOne({ where });
  if (!user) return res.status(401).json({ success: false, message: 'Username/email tidak ditemukan' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ success: false, message: 'Password salah' });

  // Buat token JWT
  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET || 'secretkey',
    { expiresIn: '1d' }
  );

  return res.json({
    success: true,
    token,
    user: { id: user.id, email: user.email, name: user.name }
  });
});


module.exports = router;