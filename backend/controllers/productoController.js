const Producto = require('../models/Producto');

exports.crearProducto = async (req, res) => {
  try {
    const productoId = await Producto.crear(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      data: { id: productoId }
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    
    // Manejar error de código de barras duplicado
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'El código de barras ya existe'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error al crear producto'
    });
  }
};

exports.verificarCodigoBarras = async (req, res) => {
  try {
    const { codigo_barras } = req.params;
    const producto = await Producto.obtenerPorCodigoBarras(codigo_barras);
    
    res.json({
      existe: !!producto,
      producto: producto || null
    });
  } catch (error) {
    console.error('Error al verificar código:', error);
    res.status(500).json({
      success: false,
      message: 'Error al verificar código de barras'
    });
  }
};

exports.obtenerProductos = async (req, res) => {
  try {
    const productos = await Producto.obtenerTodos();
    res.json({
      success: true,
      data: productos
    });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener productos'
    });
  }
};