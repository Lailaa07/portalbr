const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

// Database
const sequelize = require('./src/config/database');

const articleRoutes = require('./src/routes/articleRoutes');
const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');


const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true
}
));
// Configure Helmet but allow cross-origin resource policy for static uploads
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'same-origin' }
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folder for uploads
// Serve uploads with permissive Cross-Origin-Resource-Policy so images can be embedded from frontend on different origin
app.use('/uploads', (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.join(__dirname, 'src', 'uploads')));

// Routes
app.use('/api/articles', articleRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
// Use other routes as needed

// Endpoint khusus untuk frontend: /api/berita
const { Article } = require('./src/models');
app.get('/api/berita', async (req, res) => {
  try {
    const articles = await Article.findAll({
      order: [['createdAt', 'DESC']]
    });
    // Format sesuai kebutuhan frontend
    const berita = articles.map(a => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      summary: a.summary || a.content?.slice(0, 120),
      image: a.image,
      date: a.createdAt?.toISOString().slice(0, 10)
    }));
    res.json({ berita });
  } catch (err) {
    res.status(500).json({ berita: [], error: err.message });
  }
});
// Root route
app.get('/', (req, res) => {
  res.send('Portal Berita API');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Database sync and server start
sequelize.sync({ alter: process.env.NODE_ENV === 'development' })
  .then(() => {
    console.log('Database connected');
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch(err => {
    console.error('Unable to connect to the database:', err);
  });
