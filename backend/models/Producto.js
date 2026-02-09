const db = require('../config/database');

class Producto {
  static async crear(productoData) {
    const {
      codigo_barras,
      nombre,
      categoria_id,
      proveedor_id,
      precio_venta,
      costo,
      stock_inicial,
      stock_minimo,
      url_proveedor
    } = productoData;

    const [result] = await db.execute(
      `INSERT INTO productos 
      (codigo_barras, nombre, categoria_id, proveedor_id, precio_venta, costo, stock_actual, stock_minimo, url_proveedor, fecha_creacion) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [codigo_barras, nombre, categoria_id, proveedor_id, precio_venta, costo, stock_inicial, stock_minimo, url_proveedor]
    );

    return result.insertId;
  }

  static async obtenerPorCodigoBarras(codigo_barras) {
    const [rows] = await db.execute(
      'SELECT * FROM productos WHERE codigo_barras = ?',
      [codigo_barras]
    );
    return rows[0];
  }

  static async obtenerTodos() {
    const [rows] = await db.execute(`
      SELECT p.*, c.nombre as categoria_nombre, pr.nombre as proveedor_nombre
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      LEFT JOIN proveedores pr ON p.proveedor_id = pr.id
      ORDER BY p.fecha_creacion DESC
    `);
    return rows;
  }
}

module.exports = Producto;