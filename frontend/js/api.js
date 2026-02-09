// Configuración de la API
const API_URL = 'http://localhost:3000/api';

// Clase para manejar operaciones con la API
class ProductosAPI {
    // Obtener todos los productos
    static async obtenerProductos() {
        try {
            const response = await fetch(`${API_URL}/productos`);
            if (!response.ok) throw new Error('Error al obtener productos');
            return await response.json();
        } catch (error) {
            console.error('Error API obtenerProductos:', error);
            throw error;
        }
    }

    // Obtener categorías
    static async obtenerCategorias() {
        try {
            const response = await fetch(`${API_URL}/categorias`);
            if (!response.ok) throw new Error('Error al obtener categorías');
            return await response.json();
        } catch (error) {
            console.error('Error API obtenerCategorias:', error);
            throw error;
        }
    }

    // Obtener proveedores
    static async obtenerProveedores() {
        try {
            const response = await fetch(`${API_URL}/proveedores`);
            if (!response.ok) throw new Error('Error al obtener proveedores');
            return await response.json();
        } catch (error) {
            console.error('Error API obtenerProveedores:', error);
            throw error;
        }
    }

    // Verificar código de barras
    static async verificarCodigoBarras(codigo) {
        try {
            const response = await fetch(`${API_URL}/productos/verificar/${codigo}`);
            if (!response.ok) throw new Error('Error al verificar código');
            return await response.json();
        } catch (error) {
            console.error('Error API verificarCodigoBarras:', error);
            throw error;
        }
    }

    // Crear nuevo producto
    static async crearProducto(producto) {
        try {
            const response = await fetch(`${API_URL}/productos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(producto)
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Error al crear producto');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error API crearProducto:', error);
            throw error;
        }
    }

    // Actualizar producto
    static async actualizarProducto(id, producto) {
        try {
            const response = await fetch(`${API_URL}/productos/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(producto)
            });
            
            if (!response.ok) throw new Error('Error al actualizar producto');
            return await response.json();
        } catch (error) {
            console.error('Error API actualizarProducto:', error);
            throw error;
        }
    }

    // Eliminar producto
    static async eliminarProducto(id) {
        try {
            const response = await fetch(`${API_URL}/productos/${id}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) throw new Error('Error al eliminar producto');
            return await response.json();
        } catch (error) {
            console.error('Error API eliminarProducto:', error);
            throw error;
        }
    }
}

// Función para formatear precio
function formatearPrecio(precio) {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN'
    }).format(precio);
}

// Función para determinar estado del stock
function determinarEstado(stock, stockMinimo) {
    if (stock === 0) return 'out-of-stock';
    if (stock <= stockMinimo) return 'low-stock';
    return 'in-stock';
}

// Función para obtener texto del estado
function obtenerTextoEstado(estado) {
    const estados = {
        'in-stock': 'En Stock',
        'low-stock': 'Stock Bajo',
        'out-of-stock': 'Sin Stock'
    };
    return estados[estado] || 'Desconocido';
}