const Director = require('../models/director');
const createCrudController = require('./crudController');

module.exports = createCrudController(Director, {
  collection: 'directores',
  protectFromMedia: 'director_id'
});
