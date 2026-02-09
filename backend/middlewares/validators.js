const { body } = require('express-validator');

exports.validarProducto = [
  body('codigo_barras')
    .notEmpty().withMessage('El código de barras es requerido')
    .isString().withMessage('El código de barras debe ser texto'),
  
  body('nombre')
    .notEmpty().withMessage('El nombre del producto es requerido')
    .isString().withMessage('El nombre debe ser texto'),
  
  body('categoria_id')
    .optional()
    .isInt().withMessage('La categoría debe ser un ID válido'),
  
  body('proveedor_id')
    .optional()
    .isInt().withMessage('El proveedor debe ser un ID válido'),
  
  body('precio_venta')
    .isFloat({ min: 0 }).withMessage('El precio de venta debe ser un número positivo'),
  
  body('costo')
    .isFloat({ min: 0 }).withMessage('El costo debe ser un número positivo'),
  
  body('stock_inicial')
    .isInt({ min: 0 }).withMessage('El stock inicial debe ser un número entero positivo'),
  
  body('stock_minimo')
    .isInt({ min: 0 }).withMessage('El stock mínimo debe ser un número entero positivo'),
  
  body('url_proveedor')
    .optional()
    .isURL().withMessage('La URL debe ser válida')
];