const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Configuración de PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'inventario_db',
  password: '', // El mismo password que usaste en setup-database.js
  port: 5434,
});

// Probar conexión
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Error conectando a PostgreSQL:', err.message);
  } else {
    console.log('✅ Conectado a PostgreSQL - Base de datos: inventario_db');
    release();
  }
});

// ==================== RUTAS PARA TU FORMULARIO ====================

// 1. OBTENER CATEGORÍAS (para el dropdown "Seleccionar categoría")
app.get('/api/categorias', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, nombre FROM categorias ORDER BY nombre');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({ error: 'Error al obtener categorías' });
  }
});

// 2. OBTENER PROVEEDORES (para el dropdown "Seleccionar proveedor")
app.get('/api/proveedores', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, nombre FROM proveedores ORDER BY nombre');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    res.status(500).json({ error: 'Error al obtener proveedores' });
  }
});

// 3. VERIFICAR CÓDIGO DE BARRAS (para validar si ya existe)
app.get('/api/productos/verificar/:codigo', async (req, res) => {
  try {
    const { codigo } = req.params;
    const result = await pool.query(
      'SELECT id, nombre FROM productos WHERE codigo_barras = $1',
      [codigo]
    );
    
    if (result.rows.length > 0) {
      res.json({ 
        existe: true, 
        producto: result.rows[0],
        mensaje: '⚠️ Este código de barras ya existe'
      });
    } else {
      res.json({ 
        existe: false,
        mensaje: '✅ Código disponible'
      });
    }
  } catch (error) {
    console.error('Error al verificar código:', error);
    res.status(500).json({ error: 'Error al verificar código' });
  }
});

// 4. CREAR NUEVO PRODUCTO (lo que envía tu formulario HTML)
app.post('/api/productos', async (req, res) => {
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
  } = req.body;

  console.log('📦 Recibiendo producto:', req.body);

  try {
    // Validaciones básicas
    if (!codigo_barras || !nombre) {
      return res.status(400).json({ 
        error: 'Código de barras y nombre son requeridos' 
      });
    }

    // Insertar en la base de datos
    const result = await pool.query(
      `INSERT INTO productos 
       (codigo_barras, nombre, categoria_id, proveedor_id, 
        precio_venta, costo, stock_actual, stock_minimo, url_proveedor) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING id, nombre, codigo_barras`,
      [
        codigo_barras,
        nombre,
        categoria_id || null,
        proveedor_id || null,
        precio_venta,
        costo,
        stock_inicial,
        stock_minimo,
        url_proveedor || null
      ]
    );

    const productoCreado = result.rows[0];

    res.status(201).json({
      success: true,
      message: '✅ Producto creado exitosamente',
      data: {
        id: productoCreado.id,
        nombre: productoCreado.nombre,
        codigo_barras: productoCreado.codigo_barras
      }
    });

  } catch (error) {
    console.error('❌ Error al crear producto:', error);
    
    // Manejar error de código de barras duplicado
    if (error.code === '23505') {
      return res.status(400).json({
        success: false,
        error: 'El código de barras ya existe en la base de datos'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Error al crear producto en la base de datos'
    });
  }
});

// 5. OBTENER TODOS LOS PRODUCTOS (para listar)
app.get('/api/productos', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.nombre as categoria_nombre, pr.nombre as proveedor_nombre
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      LEFT JOIN proveedores pr ON p.proveedor_id = pr.id
      ORDER BY p.fecha_creacion DESC
    `);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al obtener productos' 
    });
  }
});

// 6. OBTENER UN PRODUCTO POR ID
app.get('/api/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT p.*, c.nombre as categoria_nombre, pr.nombre as proveedor_nombre
       FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       LEFT JOIN proveedores pr ON p.proveedor_id = pr.id
       WHERE p.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({ error: 'Error al obtener producto' });
  }
});

// Ruta de prueba principal
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Backend de Inventario - Funcionando ✅</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .success { color: green; }
        .endpoint { background: #f5f5f5; padding: 10px; margin: 10px 0; border-radius: 5px; }
        code { background: #eee; padding: 2px 5px; }
      </style>
    </head>
    <body>
      <h1>🚀 Backend de Inventario funcionando ✅</h1>
      <p class="success">Base de datos: <strong>inventario_db</strong> (PostgreSQL puerto 5434)</p>
      
      <h2>📋 Endpoints disponibles:</h2>
      
      <div class="endpoint">
        <h3>1. Obtener categorías (para dropdown)</h3>
        <p><code>GET <a href="/api/categorias" target="_blank">/api/categorias</a></code></p>
        <p>Devuelve: [{id: 1, nombre: "Electrónicos"}, ...]</p>
      </div>
      
      <div class="endpoint">
        <h3>2. Obtener proveedores (para dropdown)</h3>
        <p><code>GET <a href="/api/proveedores" target="_blank">/api/proveedores</a></code></p>
        <p>Devuelve: [{id: 1, nombre: "Distribuidora Nacional"}, ...]</p>
      </div>
      
      <div class="endpoint">
        <h3>3. Crear nuevo producto (formulario)</h3>
        <p><code>POST /api/productos</code></p>
        <p>Body JSON ejemplo:</p>
        <pre>{
  "codigo_barras": "7501234567890",
  "nombre": "Laptop HP Pavilion",
  "categoria_id": 1,
  "proveedor_id": 2,
  "precio_venta": 899.99,
  "costo": 650.50,
  "stock_inicial": 15,
  "stock_minimo": 5,
  "url_proveedor": "https://proveedor.com/laptop-hp"
}</pre>
      </div>
      
      <div class="endpoint">
        <h3>4. Verificar código de barras</h3>
        <p><code>GET <a href="/api/productos/verificar/123456789" target="_blank">/api/productos/verificar/:codigo</a></code></p>
        <p>Verifica si un código de barras ya existe</p>
      </div>
      
      <div class="endpoint">
        <h3>5. Listar todos los productos</h3>
        <p><code>GET <a href="/api/productos" target="_blank">/api/productos</a></code></p>
      </div>
      
      <h2>🧪 Probar con cURL:</h2>
      <pre>
# Crear un producto
curl -X POST http://localhost:3000/api/productos \\
  -H "Content-Type: application/json" \\
  -d '{
    "codigo_barras": "7501234567890",
    "nombre": "Laptop HP Pavilion",
    "categoria_id": 1,
    "proveedor_id": 2,
    "precio_venta": 899.99,
    "costo": 650.50,
    "stock_inicial": 15,
    "stock_minimo": 5,
    "url_proveedor": "https://proveedor.com/laptop-hp"
  }'
      </pre>
      
      <h2>🔗 Conectar con tu frontend:</h2>
      <pre>
// En tu JavaScript del formulario:
fetch('http://localhost:3000/api/categorias')
  .then(res => res.json())
  .then(categorias => {
    // Llenar el select de categorías
  });

// Al enviar el formulario:
fetch('http://localhost:3000/api/productos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(datosDelFormulario)
});
      </pre>
    </body>
    </html>
  `);
});

// Iniciar servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor backend funcionando en: http://localhost:${PORT}`);
  console.log(`📦 Base de datos: PostgreSQL - inventario_db`);
  console.log(`📡 Endpoints:`);
  console.log(`   GET  /api/categorias    (${categorias.length} categorías)`);
  console.log(`   GET  /api/proveedores   (${proveedores.length} proveedores)`);
  console.log(`   POST /api/productos     (crear nuevo producto)`);
  console.log(`   GET  /api/productos     (listar todos)`);
  console.log(`\n🔗 Abre tu navegador en: http://localhost:${PORT}`);
});

// Datos para mostrar en consola (simulación)
const categorias = ['Electrónicos', 'Ropa', 'Alimentos', 'Bebidas', 'Limpieza'];
const proveedores = ['Distribuidora Nacional', 'Importaciones Globales', 'Proveedor Express'];