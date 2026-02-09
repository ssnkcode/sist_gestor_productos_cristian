const express = require('express');
const router = express.Router();
const productoController = require('../controllers/productoController');
const { validarProducto } = require('../middlewares/validators');

// Crear nuevo producto
router.post('/', validarProducto, productoController.crearProducto);

// Verificar si código de barras existe
router.get('/verificar-codigo/:codigo_barras', productoController.verificarCodigoBarras);

// Obtener todos los productos
router.get('/', productoController.obtenerProductos);

module.exports = router;