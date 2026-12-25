// Rutas para el módulo de director
const express = require('express');
const router = express.Router();
const directorController = require('../controllers/directorController');
const asyncHandler = require('./asyncHandler');

router.get('/', asyncHandler(directorController.getAll));
router.get('/:id', asyncHandler(directorController.getById));
router.post('/', asyncHandler(directorController.create));
router.put('/:id', asyncHandler(directorController.update));
router.delete('/:id', asyncHandler(directorController.delete));

module.exports = router;
