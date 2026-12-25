// Modelo para la colección media (películas y series)
const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  serial: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  titulo: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255
  },
  sinopsis: {
    type: String,
    default: null
  },
  url: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  imagen: {
    type: String,
    default: null
  },
  anio_estreno: {
    type: Number,
    required: true,
    min: 1888,
    max: new Date().getFullYear() + 10
  },
  genero_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Genero',
    required: true
  },
  director_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Director',
    required: true
  },
  productora_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Productora',
    required: true
  },
  tipo_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tipo',
    required: true
  }
}, {
  timestamps: true
});

const Media = mongoose.model('Media', mediaSchema);

module.exports = Media;
