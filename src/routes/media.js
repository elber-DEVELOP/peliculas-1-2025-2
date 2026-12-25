// Rutas para el módulo de media (películas y series)
const express = require('express');
const router = express.Router();
const mediaController = require('../controllers/mediaController');
const asyncHandler = require('./asyncHandler');

router.get('/', asyncHandler(mediaController.getAll));
router.get('/:id', asyncHandler(mediaController.getById));
router.post('/', asyncHandler(mediaController.create));
router.put('/:id', asyncHandler(mediaController.update));
router.delete('/:id', asyncHandler(mediaController.delete));

module.exports = router;
