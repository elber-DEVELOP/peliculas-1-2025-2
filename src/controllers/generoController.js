const Genero = require('../models/genero');
const createCrudController = require('./crudController');

module.exports = createCrudController(Genero, {
  collection: 'generos',
  protectFromMedia: 'genero_id'
});
