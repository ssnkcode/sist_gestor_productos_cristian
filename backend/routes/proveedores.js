const express = require('express');
const router = express.Router();
const proveedorController = require('../controllers/proveedorController');

// Obtener todos los proveedores (para dropdown)
router.get('/', proveedorController.obtenerProveedores);

// Crear nuevo proveedor
router.post('/', proveedorController.crearProveedor);

module.exports = router;