require('dotenv').config();
const express = require('express');
const path = require('path');
const connectDB = require('./db');
const app = express();
const port = process.env.PORT || 3000;
app.use(express.json({ limit: '1mb' }));

app.use('/api', (req, res, next) => {
  if (process.env.DATA_STORE !== 'mongo') return next();
  connectDB().then(() => next()).catch(next);
});

const generoRoutes = require('./routes/genero');
const directorRoutes = require('./routes/director');
const productoraRoutes = require('./routes/productora');
const tipoRoutes = require('./routes/tipo');
const mediaRoutes = require('./routes/media');
app.use('/api/generos', generoRoutes);
app.use('/api/directores', directorRoutes);
app.use('/api/productoras', productoraRoutes);
app.use('/api/tipos', tipoRoutes);
app.use('/api/medias', mediaRoutes);

app.get('/api/health', (req, res) => {
  res.json({ estado: 'ok' });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Ruta de API no encontrada' });
});

app.use(express.static(path.join(__dirname, '..', 'public')));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.code === 'DATABASE_UNAVAILABLE') {
    return res.status(503).json({ error: err.message });
  }
  if (err.code === 'REFERENCE_CONFLICT') {
    return res.status(409).json({ error: err.message });
  }
  if (err.status === 400) {
    return res.status(400).json({ error: err.message });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Ya existe un registro con ese valor único' });
  }

  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
  });
}

module.exports = app;
//hola