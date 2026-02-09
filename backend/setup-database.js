const { Client } = require('pg');

async function setupDatabase() {
  console.log('🔧 CONFIGURANDO BASE DE DATOS AUTOMÁTICAMENTE\n');
  
  // Configuración - CAMBIA EL PASSWORD SI ES NECESARIO
  const config = {
    user: 'postgres',
    host: 'localhost',
    password: '',  // ← ¡CAMBIA ESTO si usaste otro password!
    port: 5434,
    database: 'postgres'  // Conéctate primero a la BD por defecto
  };

  const adminClient = new Client(config);

  try {
    // 1. Conectar
    await adminClient.connect();
    console.log('✅ Conectado a PostgreSQL');

    // 2. Crear base de datos
    try {
      await adminClient.query('CREATE DATABASE inventario_db');
      console.log('✅ Base de datos "inventario_db" creada');
    } catch (err) {
      if (err.code === '42P04') {
        console.log('⚠️  La base de datos ya existe');
      } else {
        throw err;
      }
    }

    // 3. Cambiar a la nueva base de datos
    await adminClient.end();
    
    config.database = 'inventario_db';
    const dbClient = new Client(config);
    await dbClient.connect();
    console.log('✅ Conectado a inventario_db');

    // 4. Crear tablas
    console.log('📋 Creando tablas...');
    
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS categorias (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL UNIQUE
      )
    `);

    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS proveedores (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(200) NOT NULL,
        contacto VARCHAR(200),
        telefono VARCHAR(20)
      )
    `);

    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS productos (
        id SERIAL PRIMARY KEY,
        codigo_barras VARCHAR(50) NOT NULL UNIQUE,
        nombre VARCHAR(200) NOT NULL,
        categoria_id INT REFERENCES categorias(id) ON DELETE SET NULL,
        proveedor_id INT REFERENCES proveedores(id) ON DELETE SET NULL,
        precio_venta DECIMAL(10, 2) NOT NULL,
        costo DECIMAL(10, 2) NOT NULL,
        stock_actual INT NOT NULL DEFAULT 0,
        stock_minimo INT NOT NULL DEFAULT 10,
        url_proveedor TEXT,
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ Todas las tablas creadas');

    // 5. Insertar datos de ejemplo
    console.log('📥 Insertando datos de ejemplo...');
    
    // Insertar categorías si no existen
    const catResult = await dbClient.query('SELECT COUNT(*) FROM categorias');
    if (parseInt(catResult.rows[0].count) === 0) {
      await dbClient.query(`
        INSERT INTO categorias (nombre) VALUES 
        ('Electrónicos'), ('Ropa'), ('Alimentos'), 
        ('Bebidas'), ('Limpieza')
      `);
      console.log('✅ 5 categorías insertadas');
    }

    // Insertar proveedores si no existen
    const provResult = await dbClient.query('SELECT COUNT(*) FROM proveedores');
    if (parseInt(provResult.rows[0].count) === 0) {
      await dbClient.query(`
        INSERT INTO proveedores (nombre, contacto, telefono) VALUES 
        ('Distribuidora Nacional', 'Juan Pérez', '555-0101'),
        ('Importaciones Globales', 'María García', '555-0102'),
        ('Proveedor Express', 'Carlos López', '555-0103')
      `);
      console.log('✅ 3 proveedores insertados');
    }

    await dbClient.end();
    
    console.log('\n🎉 ¡CONFIGURACIÓN COMPLETADA!');
    console.log('\n📋 Resumen:');
    console.log('- Base de datos: inventario_db');
    console.log('- Tablas: categorias, proveedores, productos');
    console.log('- Datos: 5 categorías y 3 proveedores de ejemplo');
    console.log('\n🚀 Ahora ejecuta: node server.js');

  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.log('\n⚠️  Posibles soluciones:');
    console.log('1. ¿PostgreSQL está corriendo en puerto 5434?');
    console.log('2. ¿El password es correcto? (probaste "postgres" o vacío "")');
    console.log('3. ¿Tienes PostgreSQL instalado?');
    
    if (error.message.includes('password authentication')) {
      console.log('\n🔑 Intenta con password vacío:');
      console.log('Cambia en el código: password: ""');
    }
  }
}

// Ejecutar
setupDatabase();