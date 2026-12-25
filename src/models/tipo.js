const mongoose = require('mongoose');

const tipoSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true, maxlength: 100 },
  descripcion: { type: String, trim: true, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Tipo', tipoSchema);
