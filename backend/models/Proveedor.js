const db = require('../config/database');

class Proveedor {
  static async obtenerTodos() {
    const [rows] = await db.execute(
      'SELECT id, nombre, contacto, telefono FROM proveedores ORDER BY nombre'
    );
    return rows;
  }

  static async crear(proveedorData) {
    const { nombre, contacto, telefono } = proveedorData;
    const [result] = await db.execute(
      'INSERT INTO proveedores (nombre, contacto, telefono) VALUES (?, ?, ?)',
      [nombre, contacto, telefono]
    );
    return result.insertId;
  }
}

module.exports = Proveedor;