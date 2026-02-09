-- Crear base de datos
CREATE DATABASE IF NOT EXISTS inventario_db;
USE inventario_db;

-- Tabla de categorías
CREATE TABLE IF NOT EXISTS categorias (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de proveedores
CREATE TABLE IF NOT EXISTS proveedores (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(200) NOT NULL,
  contacto VARCHAR(200),
  telefono VARCHAR(20),
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de productos
CREATE TABLE IF NOT EXISTS productos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  codigo_barras VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(200) NOT NULL,
  categoria_id INT,
  proveedor_id INT,
  precio_venta DECIMAL(10, 2) NOT NULL,
  costo DECIMAL(10, 2) NOT NULL,
  stock_actual INT NOT NULL DEFAULT 0,
  stock_minimo INT NOT NULL DEFAULT 10,
  url_proveedor TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL,
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id) ON DELETE SET NULL
);

-- Datos iniciales para categorías
INSERT INTO categorias (nombre) VALUES 
('Electrónicos'),
('Ropa'),
('Alimentos'),
('Bebidas'),
('Limpieza'),
('Papelería'),
('Juguetes'),
('Deportes'),
('Hogar'),
('Salud');

-- Datos iniciales para proveedores
INSERT INTO proveedores (nombre, contacto, telefono) VALUES 
('Distribuidora Nacional', 'Juan Pérez', '555-0101'),
('Importaciones Globales', 'María García', '555-0102'),
('Proveedor Express', 'Carlos López', '555-0103'),
('Suministros Industriales', 'Ana Martínez', '555-0104');