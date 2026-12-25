// Rutas para el módulo de tipo
const express = require('express');
const router = express.Router();
const tipoController = require('../controllers/tipoController');
const asyncHandler = require('./asyncHandler');

router.get('/', asyncHandler(tipoController.getAll));
router.get('/:id', asyncHandler(tipoController.getById));
router.post('/', asyncHandler(tipoController.create));
router.put('/:id', asyncHandler(tipoController.update));
router.delete('/:id', asyncHandler(tipoController.delete));

module.exports = router;
