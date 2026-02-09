// Datos en memoria (solo para fallback)
let productos = [];
let categorias = [];
let proveedores = [];

// Variables para edición
let productoEditando = null;

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Iniciando aplicación...');
    
    // Configurar navegación
    setupNavigation();
    
    // Configurar eventos de botones
    configurarEventos();
    
    // Cargar datos del backend
    await cargarDatosIniciales();
    
    // Cargar productos en la tabla
    await cargarProductos();
    
    // Cargar dropdowns en el modal
    await cargarDropdownsModal();
    
    console.log('✅ Aplicación lista');
});

// Configurar navegación entre páginas
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remover clase active de todos los enlaces
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Agregar clase active al enlace clickeado
            this.classList.add('active');
            
            // Ocultar todas las páginas
            document.querySelectorAll('.page').forEach(page => {
                page.style.display = 'none';
            });
            
            // Mostrar la página correspondiente
            const pageId = this.getAttribute('data-page');
            const pageElement = document.getElementById(`${pageId}Page`);
            if (pageElement) {
                pageElement.style.display = 'block';
            }
            
            // Actualizar título de página
            const pageTitle = this.querySelector('span').textContent;
            document.querySelector('.page-title').textContent = pageTitle;
        });
    });
}

// Configurar eventos
function configurarEventos() {
    // Botón nuevo producto
    document.getElementById('btnNuevoProducto').addEventListener('click', () => {
        resetearFormularioProducto();
        mostrarModal('modalProducto');
    });
    
    // Botón escanear
    document.getElementById('btnEscanear').addEventListener('click', () => {
        mostrarModal('modalEscanear');
    });
    
    // Botón agregar producto desde página productos
    const btnAgregarProducto = document.getElementById('btnAgregarProducto');
    if (btnAgregarProducto) {
        btnAgregarProducto.addEventListener('click', () => {
            resetearFormularioProducto();
            mostrarModal('modalProducto');
        });
    }
    
    // Formulario de producto
    document.getElementById('formProducto').addEventListener('submit', async function(e) {
        e.preventDefault();
        await guardarProducto();
    });
    
    // Búsqueda en tiempo real
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            buscarProductos(e.target.value);
        });
    }
    
    // Verificar código de barras en tiempo real
    const codigoInput = document.getElementById('codigoBarras');
    if (codigoInput) {
        // Verificar al perder el foco
        codigoInput.addEventListener('blur', async function() {
            if (this.value.trim().length > 0) {
                await verificarCodigoBarras(this.value);
            }
        });
        
        // También permitir verificar manualmente con Enter
        codigoInput.addEventListener('keypress', async function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (this.value.trim().length > 0) {
                    await verificarCodigoBarras(this.value);
                }
            }
        });
    }
    
    // Botón buscar producto en modal escanear
    const btnBuscarProducto = document.querySelector('#modalEscanear .btn-primary');
    if (btnBuscarProducto) {
        btnBuscarProducto.addEventListener('click', async function() {
            const codigoManual = document.getElementById('codigoManual').value;
            if (codigoManual) {
                await buscarProductoPorCodigo(codigoManual);
            }
        });
    }
}

// Cargar datos iniciales
async function cargarDatosIniciales() {
    try {
        console.log('📦 Cargando datos del backend...');
        
        // Cargar categorías
        const categoriasData = await ProductosAPI.obtenerCategorias();
        categorias = categoriasData;
        console.log(`✅ ${categorias.length} categorías cargadas`);
        
        // Cargar proveedores
        const proveedoresData = await ProductosAPI.obtenerProveedores();
        proveedores = proveedoresData;
        console.log(`✅ ${proveedores.length} proveedores cargados`);
        
    } catch (error) {
        console.error('Error cargando datos iniciales:', error);
        mostrarNotificacion('Error al cargar datos del servidor', 'error');
    }
}

// Cargar productos en la tabla
async function cargarProductos() {
    try {
        console.log('🔄 Cargando productos...');
        
        const response = await ProductosAPI.obtenerProductos();
        productos = response.data || [];
        
        const tbody = document.getElementById('productosTableBody');
        if (!tbody) {
            console.warn('Tabla de productos no encontrada');
            return;
        }
        
        tbody.innerHTML = '';
        
        if (productos.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center; padding: 2rem;">
                        <i class="fas fa-box-open" style="font-size: 2rem; color: #ccc; margin-bottom: 1rem;"></i>
                        <p>No hay productos registrados</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        productos.forEach(producto => {
            const estado = determinarEstado(producto.stock_actual, producto.stock_minimo);
            const estadoTexto = obtenerTextoEstado(estado);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${producto.codigo_barras || 'N/A'}</td>
                <td>${producto.nombre}</td>
                <td>${producto.categoria_nombre || producto.categoria_id || 'Sin categoría'}</td>
                <td>${formatearPrecio(parseFloat(producto.precio_venta))}</td>
                <td>${formatearPrecio(parseFloat(producto.costo))}</td>
                <td>
                    <span class="stock-info">
                        ${producto.stock_actual}
                        ${producto.stock_actual <= producto.stock_minimo ? 
                          `<span class="stock-warning"> (mín: ${producto.stock_minimo})</span>` : ''}
                    </span>
                </td>
                <td><span class="status ${estado}">${estadoTexto}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon edit" onclick="editarProducto(${producto.id})" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon delete" onclick="eliminarProducto(${producto.id})" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            
            tbody.appendChild(row);
        });
        
        console.log(`✅ ${productos.length} productos cargados`);
        
        // Actualizar estadísticas
        actualizarEstadisticas();
        
    } catch (error) {
        console.error('Error cargando productos:', error);
        mostrarNotificacion('Error al cargar productos', 'error');
    }
}

// Cargar dropdowns en el modal
async function cargarDropdownsModal() {
    const categoriaSelect = document.getElementById('categoria');
    const proveedorSelect = document.getElementById('proveedor');
    
    if (categoriaSelect) {
        categoriaSelect.innerHTML = '<option value="">Seleccionar categoría</option>';
        categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.nombre;
            categoriaSelect.appendChild(option);
        });
    }
    
    if (proveedorSelect) {
        proveedorSelect.innerHTML = '<option value="">Seleccionar proveedor</option>';
        proveedores.forEach(prov => {
            const option = document.createElement('option');
            option.value = prov.id;
            option.textContent = prov.nombre;
            proveedorSelect.appendChild(option);
        });
    }
}

// Buscar productos
function buscarProductos(termino) {
    if (!termino.trim()) {
        cargarProductos();
        return;
    }
    
    const productosFiltrados = productos.filter(producto => 
        producto.nombre.toLowerCase().includes(termino.toLowerCase()) ||
        producto.codigo_barras?.toLowerCase().includes(termino.toLowerCase()) ||
        producto.categoria_nombre?.toLowerCase().includes(termino.toLowerCase())
    );
    
    const tbody = document.getElementById('productosTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (productosFiltrados.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 2rem;">
                    <i class="fas fa-search" style="font-size: 2rem; color: #ccc; margin-bottom: 1rem;"></i>
                    <p>No se encontraron productos</p>
                </td>
            </tr>
        `;
        return;
    }
    
    productosFiltrados.forEach(producto => {
        const estado = determinarEstado(producto.stock_actual, producto.stock_minimo);
        const estadoTexto = obtenerTextoEstado(estado);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${producto.codigo_barras || 'N/A'}</td>
            <td>${producto.nombre}</td>
            <td>${producto.categoria_nombre || 'Sin categoría'}</td>
            <td>${formatearPrecio(parseFloat(producto.precio_venta))}</td>
            <td>${formatearPrecio(parseFloat(producto.costo))}</td>
            <td>${producto.stock_actual}</td>
            <td><span class="status ${estado}">${estadoTexto}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon edit" onclick="editarProducto(${producto.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete" onclick="eliminarProducto(${producto.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// Verificar código de barras
async function verificarCodigoBarras(codigo) {
    try {
        const resultado = await ProductosAPI.verificarCodigoBarras(codigo);
        
        if (resultado.existe) {
            mostrarNotificacion(`⚠️ Código ya existe: ${resultado.producto.nombre}`, 'warning');
        } else {
            mostrarNotificacion('✅ Código disponible', 'success');
        }
    } catch (error) {
        console.error('Error verificando código:', error);
    }
}

// Buscar producto por código
async function buscarProductoPorCodigo(codigo) {
    try {
        const resultado = await ProductosAPI.verificarCodigoBarras(codigo);
        
        if (resultado.existe) {
            mostrarNotificacion(`✅ Producto encontrado: ${resultado.producto.nombre}`, 'success');
            // Aquí podrías redirigir a la página de edición o mostrar detalles
        } else {
            mostrarNotificacion('❌ Producto no encontrado', 'error');
        }
    } catch (error) {
        console.error('Error buscando producto:', error);
        mostrarNotificacion('Error al buscar producto', 'error');
    }
}

// Guardar nuevo producto
async function guardarProducto() {
    const btnSubmit = document.querySelector('#formProducto button[type="submit"]');
    const originalText = btnSubmit.innerHTML;
    
    try {
        // Mostrar loading
        btnSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
        btnSubmit.disabled = true;
        
        const producto = {
            codigo_barras: document.getElementById('codigoBarras').value.trim(),
            nombre: document.getElementById('nombreProducto').value.trim(),
            categoria_id: document.getElementById('categoria').value || null,
            proveedor_id: document.getElementById('proveedor').value || null,
            precio_venta: parseFloat(document.getElementById('precioVenta').value),
            costo: parseFloat(document.getElementById('costo').value),
            stock_inicial: parseInt(document.getElementById('stockInicial').value),
            stock_minimo: parseInt(document.getElementById('stockMinimo').value),
            url_proveedor: document.getElementById('urlProveedor').value.trim() || null
        };
        
        // Validaciones
        if (!producto.codigo_barras || !producto.nombre) {
            throw new Error('Código de barras y nombre son requeridos');
        }
        
        if (producto.precio_venta <= 0 || producto.costo <= 0) {
            throw new Error('Precio y costo deben ser mayores a 0');
        }
        
        if (producto.stock_inicial < 0 || producto.stock_minimo < 0) {
            throw new Error('Los valores de stock no pueden ser negativos');
        }
        
        let resultado;
        if (productoEditando) {
            // Actualizar producto existente
            resultado = await ProductosAPI.actualizarProducto(productoEditando.id, producto);
            mostrarNotificacion('✅ Producto actualizado exitosamente', 'success');
        } else {
            // Crear nuevo producto
            resultado = await ProductosAPI.crearProducto(producto);
            mostrarNotificacion('✅ Producto creado exitosamente', 'success');
        }
        
        // Cerrar modal y limpiar formulario
        cerrarModal('modalProducto');
        document.getElementById('formProducto').reset();
        productoEditando = null;
        
        // Actualizar lista de productos
        await cargarProductos();
        
        console.log('Producto guardado:', resultado);
        
    } catch (error) {
        console.error('Error guardando producto:', error);
        mostrarNotificacion(`❌ Error: ${error.message}`, 'error');
    } finally {
        // Restaurar botón
        btnSubmit.innerHTML = originalText;
        btnSubmit.disabled = false;
    }
}

// Editar producto
async function editarProducto(id) {
    try {
        // Buscar producto en la lista local
        const producto = productos.find(p => p.id === id);
        if (!producto) {
            mostrarNotificacion('Producto no encontrado', 'error');
            return;
        }
        
        // Llenar formulario con datos del producto
        document.getElementById('codigoBarras').value = producto.codigo_barras || '';
        document.getElementById('nombreProducto').value = producto.nombre || '';
        document.getElementById('categoria').value = producto.categoria_id || '';
        document.getElementById('proveedor').value = producto.proveedor_id || '';
        document.getElementById('precioVenta').value = producto.precio_venta || '';
        document.getElementById('costo').value = producto.costo || '';
        document.getElementById('stockInicial').value = producto.stock_actual || 0;
        document.getElementById('stockMinimo').value = producto.stock_minimo || 0;
        document.getElementById('urlProveedor').value = producto.url_proveedor || '';
        
        // Guardar referencia al producto que estamos editando
        productoEditando = producto;
        
        // Cambiar título del modal
        document.querySelector('#modalProducto .modal-title').textContent = 'Editar Producto';
        
        // Mostrar modal
        mostrarModal('modalProducto');
        
    } catch (error) {
        console.error('Error editando producto:', error);
        mostrarNotificacion('Error al cargar producto para editar', 'error');
    }
}

// Eliminar producto
async function eliminarProducto(id) {
    try {
        const producto = productos.find(p => p.id === id);
        if (!producto) return;
        
        if (!confirm(`¿Está seguro de eliminar el producto "${producto.nombre}"?`)) {
            return;
        }
        
        await ProductosAPI.eliminarProducto(id);
        
        // Eliminar de la lista local
        const index = productos.findIndex(p => p.id === id);
        if (index !== -1) {
            productos.splice(index, 1);
        }
        
        // Recargar productos
        await cargarProductos();
        
        mostrarNotificacion('✅ Producto eliminado exitosamente', 'success');
        
    } catch (error) {
        console.error('Error eliminando producto:', error);
        mostrarNotificacion('Error al eliminar producto', 'error');
    }
}

// Resetear formulario de producto
function resetearFormularioProducto() {
    document.getElementById('formProducto').reset();
    document.querySelector('#modalProducto .modal-title').textContent = 'Nuevo Producto';
    productoEditando = null;
}

// Actualizar estadísticas
function actualizarEstadisticas() {
    if (productos.length === 0) return;
    
    // Calcular estadísticas
    const totalProductos = productos.length;
    const stockBajo = productos.filter(p => 
        p.stock_actual <= p.stock_minimo && p.stock_actual > 0
    ).length;
    const sinStock = productos.filter(p => p.stock_actual === 0).length;
    
    const valorInventario = productos.reduce((total, p) => {
        return total + (parseFloat(p.costo) * p.stock_actual);
    }, 0);
    
    // Actualizar UI si existen los elementos
    const elementos = {
        'productosTotales': totalProductos,
        'valorInventario': formatearPrecio(valorInventario),
        'stockBajoCount': stockBajo,
        'sinStockCount': sinStock
    };
    
    // Aquí podrías actualizar elementos específicos en tu dashboard
    console.log('📊 Estadísticas:', elementos);
}

// Mostrar modal
function mostrarModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

// Cerrar modal
function cerrarModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Mostrar notificación
function mostrarNotificacion(mensaje, tipo) {
    // Crear elemento de notificación
    const notificacion = document.createElement('div');
    notificacion.textContent = mensaje;
    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: var(--border-radius);
        color: var(--bg-primary);
        font-weight: 600;
        z-index: 2000;
        box-shadow: var(--shadow-lg);
        animation: slideIn 0.3s ease-out;
        max-width: 300px;
    `;
    
    // Configurar color según tipo
    if (tipo === 'success') {
        notificacion.style.backgroundColor = 'var(--pastel-green)';
    } else if (tipo === 'info') {
        notificacion.style.backgroundColor = 'var(--pastel-blue)';
    } else if (tipo === 'warning') {
        notificacion.style.backgroundColor = 'var(--pastel-yellow)';
    } else if (tipo === 'error') {
        notificacion.style.backgroundColor = 'var(--pastel-pink)';
    }
    
    document.body.appendChild(notificacion);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notificacion.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => {
            document.body.removeChild(notificacion);
        }, 300);
    }, 3000);
    
    // Añadir estilos de animación si no existen
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

// Cerrar modales al hacer clic fuera
window.addEventListener('click', function(e) {
    const modales = document.querySelectorAll('.modal');
    modales.forEach(modal => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
});