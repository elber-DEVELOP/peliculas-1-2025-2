// Rutas para el módulo de productora
const express = require('express');
const router = express.Router();
const productoraController = require('../controllers/productoraController');
const asyncHandler = require('./asyncHandler');

router.get('/', asyncHandler(productoraController.getAll));
router.get('/:id', asyncHandler(productoraController.getById));
router.post('/', asyncHandler(productoraController.create));
router.put('/:id', asyncHandler(productoraController.update));
router.delete('/:id', asyncHandler(productoraController.delete));

module.exports = router;
