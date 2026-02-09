const db = require('../config/database');

class Categoria {
  static async obtenerTodas() {
    const [rows] = await db.execute(
      'SELECT id, nombre FROM categorias ORDER BY nombre'
    );
    return rows;
  }

  static async crear(nombre) {
    const [result] = await db.execute(
      'INSERT INTO categorias (nombre) VALUES (?)',
      [nombre]
    );
    return result.insertId;
  }
}

module.exports = Categoria;