// Rutas para el módulo de género
const express = require('express');
const router = express.Router();
const generoController = require('../controllers/generoController');
const asyncHandler = require('./asyncHandler');

router.get('/', asyncHandler(generoController.getAll));
router.get('/:id', asyncHandler(generoController.getById));
router.post('/', asyncHandler(generoController.create));
router.put('/:id', asyncHandler(generoController.update));
router.delete('/:id', asyncHandler(generoController.delete));

module.exports = router;
