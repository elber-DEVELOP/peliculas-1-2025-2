const mongoose = require('mongoose');

const productoraSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true, maxlength: 150 },
  estado: { type: String, enum: ['Activo', 'Inactivo'], default: 'Activo' },
  slogan: { type: String, trim: true, maxlength: 255, default: null },
  descripcion: { type: String, trim: true, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Productora', productoraSchema);
