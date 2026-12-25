const Tipo = require('../models/tipo');
const createCrudController = require('./crudController');

module.exports = createCrudController(Tipo, {
  collection: 'tipos',
  protectFromMedia: 'tipo_id'
});
