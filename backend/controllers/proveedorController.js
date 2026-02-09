const Proveedor = require('../models/Proveedor');

exports.obtenerProveedores = async (req, res) => {
  try {
    const proveedores = await Proveedor.obtenerTodos();
    res.json({
      success: true,
      data: proveedores
    });
  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener proveedores'
    });
  }
};

exports.crearProveedor = async (req, res) => {
  try {
    const { nombre, contacto, telefono } = req.body;
    
    if (!nombre) {
      return res.status(400).json({
        success: false,
        message: 'El nombre del proveedor es requerido'
      });
    }
    
    const proveedorId = await Proveedor.crear({ nombre, contacto, telefono });
    
    res.status(201).json({
      success: true,
      message: 'Proveedor creado exitosamente',
      data: { id: proveedorId, nombre, contacto, telefono }
    });
  } catch (error) {
    console.error('Error al crear proveedor:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear proveedor'
    });
  }
};