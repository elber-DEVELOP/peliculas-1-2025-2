const Media = require('../models/media');
const createCrudController = require('./crudController');

module.exports = createCrudController(Media, {
  collection: 'medias',
  populate: ['genero_id', 'director_id', 'productora_id', 'tipo_id']
});
