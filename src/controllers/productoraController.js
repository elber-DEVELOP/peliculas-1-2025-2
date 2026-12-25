const Productora = require('../models/productora');
const createCrudController = require('./crudController');

module.exports = createCrudController(Productora, {
  collection: 'productoras',
  protectFromMedia: 'productora_id'
});
