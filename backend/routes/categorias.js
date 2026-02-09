const express = require('express');
const router = express.Router();
const categoriaController = require('../controllers/categoriaController');

// Obtener todas las categorías (para dropdown)
router.get('/', categoriaController.obtenerCategorias);

// Crear nueva categoría
router.post('/', categoriaController.crearCategoria);

module.exports = router;