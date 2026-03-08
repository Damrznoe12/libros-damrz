//  CONFIGURACIÓN GLOBAL DE RUTAS
const CONFIG = {
    PHP_PATH: 'php/' // Carpeta donde están los archivos PHP
};

//  CONFIGURACIÓN GLOBAL Y CACHÉ
const AppState = {
    generosCache: [],
    librosCacheAdmin: [],
    todosLosLibros: [],
    sesion: null,

    // Inicializar sesión
    init() {
        this.sesion = this.obtenerSesion();
    },

    obtenerSesion() {
        try {
            return JSON.parse(localStorage.getItem('sesion_activa'));
        } catch {
            return null;
        }
    },

    guardarSesion(usuario) {
        localStorage.setItem('sesion_activa', JSON.stringify(usuario));
        this.sesion = usuario;
    },

    cerrarSesion() {
        localStorage.removeItem('sesion_activa');
        this.sesion = null;
    }
};

// =========================================================
//  UTILIDADES DE API (CON RUTAS ACTUALIZADAS)
// =========================================================
const API = {
    async request(url, options = {}) {
        try {
            // Agregar automáticamente el prefijo php/ si no lo tiene
            const rutaCompleta = url.startsWith('http') ? url : CONFIG.PHP_PATH + url;

            const response = await fetch(rutaCompleta, {
                headers: { 'Content-Type': 'application/json' },
                ...options
            });
            return await response.json();
        } catch (error) {
            console.error(`Error en ${url}:`, error);
            return { success: false, message: 'Error de conexión' };
        }
    },

    get(url) {
        return this.request(url);
    },

    post(url, data) {
        return this.request(url, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    postFormData(url, formData) {
        // Para FormData también necesitamos agregar el prefijo
        const rutaCompleta = url.startsWith('http') ? url : CONFIG.PHP_PATH + url;

        return fetch(rutaCompleta, {
            method: 'POST',
            body: formData
        }).then(res => res.json())
            .catch(err => ({ success: false, message: err.message }));
    }
};

// =========================================================
//  UTILIDADES GENERALES
// =========================================================
const Utils = {
    escaparHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },

    truncar(texto, longitud) {
        return texto.length > longitud ? texto.substring(0, longitud) + '...' : texto;
    },

    validarImagen(ruta) {
        return (ruta && ruta !== 'null' && ruta.trim() !== '')
            ? ruta
            : 'img/Img_PorDefecto.png';
    },

    mostrarAlerta(mensaje) {
        alert(mensaje);
    }
};

// =========================================================
//  MÓDULO: CARRITO DE COMPRAS
// =========================================================
const CartModule = {
    KEY: 'booksorrai_carrito',

    // Agregar libro al carrito
    agregarAlCarrito(libro) {
        let carrito = this.obtenerCarrito();

        // Verificar duplicados
        const existe = carrito.find(item => item.id === libro.id);
        if (existe) {
            Utils.mostrarAlerta("Este libro ya está en tu carrito.");
            return;
        }

        // Asegurar que tenga precio (Si la BD devuelve 0 o null, simulamos uno por ahora)
        // NOTA: Cuando tu BD tenga precios reales, quita el Math.random
        if (!libro.precio || parseFloat(libro.precio) === 0) {
            libro.precio = (Math.random() * (80 - 30) + 30).toFixed(2);
        }

        carrito.push(libro);
        this.guardarCarrito(carrito);

        if (confirm(`"${libro.titulo}" agregado. ¿Ir al carrito de compras?`)) {
            window.location.href = 'compra.html';
        }
    },

    obtenerCarrito() {
        return JSON.parse(localStorage.getItem(this.KEY)) || [];
    },

    guardarCarrito(items) {
        localStorage.setItem(this.KEY, JSON.stringify(items));
    },

    eliminarItem(id) {
        let carrito = this.obtenerCarrito();
        carrito = carrito.filter(item => item.id !== id);
        this.guardarCarrito(carrito);
        this.renderizarCarrito(); // Recargar vista
    },

    // Renderizar la vista en compra.html
    renderizarCarrito() {
        const contenedor = document.getElementById('lista-productos-carrito');
        const resumenBox = document.querySelector('.cart-summary-column');
        const emptyMsg = document.getElementById('mensaje-carrito-vacio');

        if (!contenedor) return;

        const carrito = this.obtenerCarrito();

        if (carrito.length === 0) {
            if (resumenBox) resumenBox.style.display = 'none';
            if (emptyMsg) emptyMsg.style.display = 'block';
            contenedor.innerHTML = '';
            return;
        }

        if (emptyMsg) emptyMsg.style.display = 'none';
        if (resumenBox) resumenBox.style.display = 'block';

        contenedor.innerHTML = '';
        let total = 0;

        carrito.forEach(libro => {
            const precio = parseFloat(libro.precio);
            total += precio;
            const img = Utils.validarImagen(libro.imagen);

            const itemDiv = document.createElement('div');
            itemDiv.className = 'cart-item';
            itemDiv.style.cssText = "display:flex; gap:1rem; border-bottom:1px solid #eee; padding:1rem 0; align-items:center;";

            itemDiv.innerHTML = `
                    <img src="${img}" style="width:60px; height:90px; object-fit:cover; border-radius:4px;" onerror="this.src='img/Img_PorDefecto.png'">
                    <div style="flex:1;">
                        <h3 style="font-size:1.2rem; margin-bottom:0.3rem;">${Utils.escaparHTML(libro.titulo)}</h3>
                        <p style="font-size:0.9rem; color:#666;">${Utils.escaparHTML(libro.autor)}</p>
                        <p style="color:var(--secondary-color); font-weight:bold;">S/ ${precio.toFixed(2)}</p>
                    </div>
                    <button onclick="CartModule.eliminarItem(${libro.id})" style="color:#e74c3c; background:none; border:none; cursor:pointer;">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                `;
            contenedor.appendChild(itemDiv);
        });

        // Cálculos de impuestos (Asumiendo que el precio ya incluye IGV)
        const subtotal = total / 1.18;
        const igv = total - subtotal;

        const elSub = document.getElementById('summary-subtotal');
        const elIgv = document.getElementById('summary-igv');
        const elTotal = document.getElementById('summary-total');

        if (elSub) elSub.textContent = `S/ ${subtotal.toFixed(2)}`;
        if (elIgv) elIgv.textContent = `S/ ${igv.toFixed(2)}`;
        if (elTotal) elTotal.textContent = `S/ ${total.toFixed(2)}`;
    },

    async finalizarCompra() {
        if (!AppState.sesion) {
            Utils.mostrarAlerta("Debes iniciar sesión para finalizar la compra.");
            window.location.href = 'login.html';
            return;
        }

        const carrito = this.obtenerCarrito();
        if (carrito.length === 0) return;

        const totalTexto = document.getElementById('summary-total')?.textContent || 'S/ 0.00';

        if (!confirm(`¿Confirmar compra por ${totalTexto}?`)) return;

        // Llamada al Backend PHP que creamos antes
        const response = await API.post('procesar_compra.php', {
            usuario_id: AppState.sesion.id,
            carrito: carrito.map(l => ({ id: l.id })) // Solo enviamos IDs
        });

        if (response.success) {
            Utils.mostrarAlerta("¡Compra exitosa! Los libros han sido agregados a tu biblioteca personal.");
            this.guardarCarrito([]); // Vaciar carrito
            window.location.href = 'mis-libros.html'; // Redirigir a mis libros
        } else {
            Utils.mostrarAlerta("Error al procesar compra: " + response.message);
        }
    }
};

//  MÓDULO: PASARELA DE PAGO
const PaymentModule = {
    carruselIndex: 0,
    metodoActual: 'tarjeta',

    // Abre el modal, carga datos y arranca los listeners
    abrirModal() {
        // 1. Validaciones previas
        if (!AppState.sesion) {
            Utils.mostrarAlerta("Debes iniciar sesión para pagar.");
            window.location.href = 'login.html';
            return;
        }

        const carrito = CartModule.obtenerCarrito();
        if (carrito.length === 0) {
            Utils.mostrarAlerta("El carrito está vacío.");
            return;
        }

        // 2. Mostrar Total
        const total = document.getElementById('summary-total')?.textContent || "S/ 0.00";
        const elTotalModal = document.getElementById('modal-total-amount');
        if (elTotalModal) elTotalModal.textContent = total;

        // 3. Autocompletar nombre del usuario
        if (AppState.sesion) {
            const inputNombre = document.getElementById('pago-nombre');
            if (inputNombre) inputNombre.value = AppState.sesion.nombre;
            this.actualizarTarjetaVisual('nombre', AppState.sesion.nombre);
        }

        // 4. Cargar el Carrusel de Libros
        this.cargarCarrusel(carrito);

        // 5. Mostrar el modal y activar interactividad
        document.getElementById('modal-pago').style.display = 'flex';
        this.iniciarListenersTarjeta();
    },

    cerrarModal() {
        document.getElementById('modal-pago').style.display = 'none';
    },

    // --- LÓGICA: CARRUSEL DE LIBROS ---
    cargarCarrusel(carrito) {
        const track = document.getElementById('modal-carousel-track');
        if (!track) return;

        track.innerHTML = '';
        this.carruselIndex = 0; // Reiniciar

        carrito.forEach(libro => {
            const imgUrl = Utils.validarImagen(libro.imagen);
            const item = document.createElement('div');
            item.className = 'carousel-item';
            item.innerHTML = `<img src="${imgUrl}" alt="Libro" style="width:100%; height:100%; object-fit:cover; border-radius:4px;">`;
            track.appendChild(item);
        });

        this.actualizarCarruselUI();
    },

    moverCarrusel(direccion) {
        const carrito = CartModule.obtenerCarrito();
        if (carrito.length <= 1) return; // No mover si hay solo 1 libro

        const max = carrito.length - 1;
        this.carruselIndex += direccion;

        // Loop infinito
        if (this.carruselIndex < 0) this.carruselIndex = max;
        if (this.carruselIndex > max) this.carruselIndex = 0;

        this.actualizarCarruselUI();
    },

    actualizarCarruselUI() {
        const track = document.getElementById('modal-carousel-track');
        if (track) {
            track.style.transform = `translateX(-${this.carruselIndex * 120}px)`;
        }
    },

    // --- LÓGICA: CAMBIO DE MÉTODO (TARJETA / PAYPAL) ---
    cambiarMetodo(metodo, elemento) {
        this.metodoActual = metodo;

        // 1. Actualizar estilo de los botones de selección
        document.querySelectorAll('.method-option').forEach(el => el.classList.remove('active'));
        elemento.classList.add('active');

        // 2. Cambiar diseño de la tarjeta visual
        const tarjetaVisual = document.querySelector('.credit-card-visual');
        const logo = tarjetaVisual.querySelector('.card-logo i');
        const inputsContainer = document.getElementById('card-inputs-container');

        if (metodo === 'paypal') {
            tarjetaVisual.classList.add('paypal-mode');
            logo.className = 'fa-brands fa-paypal';

            if (inputsContainer) {
                inputsContainer.style.opacity = '0.3';
                inputsContainer.style.pointerEvents = 'none';
            }
        } else {
            tarjetaVisual.classList.remove('paypal-mode');
            logo.className = 'fa-brands fa-cc-visa';

            if (inputsContainer) {
                inputsContainer.style.opacity = '1';
                inputsContainer.style.pointerEvents = 'all';
            }
        }
    },

    // --- LÓGICA: INTERACTIVIDAD DE TARJETA ---
    iniciarListenersTarjeta() {
        const inpNum = document.querySelector('.card-visual-section input[placeholder*="0000"]');
        const inpNombre = document.getElementById('pago-nombre');
        const inpExp = document.querySelector('.card-visual-section input[placeholder*="MM/AA"]');
        const inpCvv = document.querySelector('.card-visual-section input[placeholder*="123"]');

        // 1. Número de Tarjeta (Espacios cada 4 números)
        if (inpNum) {
            inpNum.addEventListener('input', (e) => {
                let val = e.target.value.replace(/\D/g, '').substring(0, 16);
                let formatted = val.match(/.{1,4}/g)?.join(' ') || val;
                e.target.value = formatted;
                this.actualizarTarjetaVisual('numero', formatted || '0000 0000 0000 0000');
            });
        }

        // 2. Nombre del Titular
        if (inpNombre) {
            inpNombre.addEventListener('input', (e) => {
                this.actualizarTarjetaVisual('nombre', e.target.value || 'NOMBRE USUARIO');
            });
        }

        // 3. Expiración (Formato automático con /)
        if (inpExp) {
            inpExp.addEventListener('input', (e) => {
                let val = e.target.value.replace(/\D/g, '').substring(0, 4);

                if (val.length >= 2) {
                    val = val.substring(0, 2) + '/' + val.substring(2);
                }

                e.target.value = val;
                this.actualizarTarjetaVisual('expira', val || 'MM/AA');
            });
        }

        // 4. CVV (Máximo 3 dígitos)
        if (inpCvv) {
            inpCvv.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
            });
        }
    },

    actualizarTarjetaVisual(campo, valor) {
        const visualNum = document.querySelector('.card-number');
        const visualName = document.getElementById('card-holder-name');
        const visualExp = document.querySelector('.card-expiry span');

        if (campo === 'numero' && visualNum) visualNum.textContent = valor;
        if (campo === 'nombre' && visualName) visualName.textContent = valor.toUpperCase();
        if (campo === 'expira' && visualExp) visualExp.textContent = valor;
    },

    // --- PROCESAR PAGO ---
    async procesarPago() {
        const carrito = CartModule.obtenerCarrito();
        const btn = document.querySelector('.btn-pay-now');
        const originalText = btn.innerHTML;

        // Estado de carga
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Procesando...';
        btn.disabled = true;

        try {
            // Enviar datos al PHP
            const response = await API.post('procesar_compra.php', {
                usuario_id: AppState.sesion.id,
                carrito: carrito.map(l => ({ id: l.id }))
            });

            if (response.success) {
                // Preparar datos para la boleta
                let totalVenta = 0;
                carrito.forEach(p => totalVenta += parseFloat(p.precio));
                const idVenta = Math.floor(Math.random() * 10000) + 1000;

                this.cerrarModal();

                // Confirmación y descarga
                if (confirm("✅ ¡PAGO APROBADO!\n\n¿Deseas descargar tu BOLETA ELECTRÓNICA ahora?")) {
                    if (window.RegenerarBoleta) {
                        window.RegenerarBoleta(carrito, totalVenta, idVenta);
                    }
                }

                CartModule.guardarCarrito([]); // Limpiar carrito

                // Redirigir
                setTimeout(() => window.location.href = 'mis-libros.html', 1000);

            } else {
                alert("Error en el pago: " + response.message);
            }

        } catch (error) {
            console.error(error);
            alert("Error de conexión con el servidor de pagos.");
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    }
};

//  MÓDULO: GESTIÓN DE GÉNEROS (CON EDICIÓN)
const GenerosModule = {
    async cargar() {
        const data = await API.get('obtener_generos.php');
        AppState.generosCache = Array.isArray(data) ? data : [];
        return AppState.generosCache;
    },

    llenarSelect(selectId, generoSeleccionado = '') {
        const select = document.getElementById(selectId);
        if (!select) return;

        // Limpiamos y ponemos la opción por defecto
        select.innerHTML = '<option value="">Seleccionar...</option>';

        AppState.generosCache.forEach(g => {
            const option = document.createElement('option');

            // --- AQUÍ ESTÁ EL CAMBIO CRÍTICO ---
            option.value = g.id;         // Usamos el ID (ej: 1, 2, 3...)
            option.textContent = g.nombre; // Mostramos el nombre (ej: Narrativa)
            // -----------------------------------

            // Comparamos IDs (convertimos a String para evitar errores de tipo)
            if (String(g.id) === String(generoSeleccionado)) {
                option.selected = true;
            }
            select.appendChild(option);
        });
    },

    async cargarTabla() {
        const tbody = document.getElementById('tabla-generos-body');
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="3" style="text-align:center">Cargando...</td></tr>';

        const generos = await this.cargar();
        tbody.innerHTML = '';

        if (generos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align:center">No hay géneros creados.</td></tr>';
            return;
        }

        generos.forEach(g => {
            const row = document.createElement('tr');
            row.innerHTML = `
                    <td>${g.id}</td>
                    <td>${Utils.escaparHTML(g.nombre)}</td>
                    <td>
                        <button onclick="GenerosModule.prepararEdicion(${g.id}, '${Utils.escaparHTML(g.nombre)}')" 
                                class="btn-accion btn-editar" 
                                title="Editar género">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button onclick="GenerosModule.eliminar(${g.id})" 
                                class="btn-accion btn-eliminar" 
                                title="Eliminar género">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                `;
            tbody.appendChild(row);
        });
    },

    // NUEVO: Preparar edición
    prepararEdicion(id, nombreActual) {
        const input = document.getElementById('nuevoGeneroInput');
        const btnAgregar = document.querySelector('.panel-header button[onclick="agregarNuevoGenero()"]');

        if (!input || !btnAgregar) return;

        // Cambiar el input y botón a modo edición
        input.value = nombreActual;
        input.dataset.editandoId = id; // Guardamos el ID que estamos editando
        input.placeholder = "Editando género...";
        input.focus();

        // Cambiar el botón
        btnAgregar.innerHTML = '<i class="fa-solid fa-check"></i> Actualizar';
        btnAgregar.onclick = () => this.guardar();
        btnAgregar.style.backgroundColor = '#3498db';

        // Agregar botón de cancelar si no existe
        if (!document.getElementById('btn-cancelar-genero')) {
            const btnCancelar = document.createElement('button');
            btnCancelar.id = 'btn-cancelar-genero';
            btnCancelar.className = 'btn-submit';
            btnCancelar.innerHTML = '<i class="fa-solid fa-times"></i> Cancelar';
            btnCancelar.style.cssText = 'width: auto; margin: 0; padding: 0.8rem 1.5rem; background-color: #95a5a6;';
            btnCancelar.onclick = () => this.cancelarEdicion();
            btnAgregar.parentElement.appendChild(btnCancelar);
        }
    },

    // NUEVO: Cancelar edición
    cancelarEdicion() {
        const input = document.getElementById('nuevoGeneroInput');
        const btnAgregar = document.querySelector('.panel-header button[onclick*="agregarNuevoGenero"]');
        const btnCancelar = document.getElementById('btn-cancelar-genero');

        if (input) {
            input.value = '';
            delete input.dataset.editandoId;
            input.placeholder = "Nuevo género...";
        }

        if (btnAgregar) {
            btnAgregar.innerHTML = '<i class="fa-solid fa-plus"></i> Agregar';
            btnAgregar.onclick = () => agregarNuevoGenero();
            btnAgregar.style.backgroundColor = '';
        }

        if (btnCancelar) {
            btnCancelar.remove();
        }
    },

    // MODIFICADO: Función unificada para agregar o editar
    async guardar() {
        const input = document.getElementById('nuevoGeneroInput');
        const nombre = input.value.trim();

        if (!nombre) {
            Utils.mostrarAlerta('Por favor, escribe un nombre.');
            return;
        }

        const editandoId = input.dataset.editandoId;

        if (editandoId) {
            // EDITAR
            const data = await API.post('editar_genero.php', {
                id: parseInt(editandoId),
                nombre: nombre
            });

            if (data.success) {
                Utils.mostrarAlerta('Género actualizado correctamente.');
                this.cancelarEdicion();
                this.cargarTabla();
            } else {
                Utils.mostrarAlerta('Error: ' + (data.message || 'No se pudo actualizar.'));
            }
        } else {
            // AGREGAR NUEVO
            await this.agregar();
        }
    },

    async agregar() {
        const input = document.getElementById('nuevoGeneroInput');
        const nombre = input.value.trim();

        if (!nombre) {
            Utils.mostrarAlerta('Por favor, escribe un nombre.');
            return;
        }

        const data = await API.post('guardar_genero.php', { nombre });

        if (data.success) {
            Utils.mostrarAlerta('Género agregado correctamente.');
            input.value = '';
            this.cargarTabla();
        } else {
            Utils.mostrarAlerta('Error: ' + (data.message || 'Error desconocido.'));
        }
    },

    async eliminar(id) {
        if (!confirm('¿Eliminar este género? Los libros con este género quedarán sin categoría.')) return;

        const data = await API.post('eliminar_genero.php', { id });

        if (data.success) {
            Utils.mostrarAlerta('Género eliminado correctamente.');
            this.cargarTabla();
        } else {
            Utils.mostrarAlerta('Error al eliminar: ' + (data.message || 'Error desconocido.'));
        }
    }
};

//  MÓDULO: GESTIÓN DE USUARIOS
const UsuariosModule = {
    async cargar() {
        const usuarios = await API.get('obtener_usuarios.php');
        this.actualizarEstadisticas(usuarios);
        this.renderizarTabla(usuarios);
    },

    actualizarEstadisticas(usuarios) {
        const total = document.getElementById('totalUsuarios');
        const activos = document.getElementById('usuariosActivos');
        if (total) total.textContent = usuarios.length;
        if (activos) activos.textContent = usuarios.filter(u => u.estado === 'activo').length;
    },

    renderizarTabla(usuarios) {
        const tbody = document.getElementById('tabla-usuarios-body');
        if (!tbody) return;
        tbody.innerHTML = '';
        usuarios.forEach(u => {
            const row = document.createElement('tr');
            const acciones = this.generarAcciones(u);
            row.innerHTML = `
                    <td>${u.id}</td>
                    <td>${Utils.escaparHTML(u.nombre)}</td>
                    <td>${Utils.escaparHTML(u.email)}</td>
                    <td>${u.rol}</td>
                    <td><span style="${u.estado === 'activo' ? 'color:green' : 'color:red'};font-weight:bold">${u.estado.toUpperCase()}</span></td>
                    <td style="white-space:nowrap">${acciones}</td>
                `;
            tbody.appendChild(row);
        });
    },

    // DENTRO DE UsuariosModule en js/main.js

    generarAcciones(usuario) {
        // Configuramos iconos según estado
        const estadoOpuesto = usuario.estado === 'activo' ? 'bloqueado' : 'activo';
        const iconoEstado = usuario.estado === 'activo' ? 'fa-ban' : 'fa-check';

        // Botón de EDITAR (Ahora disponible para todos)
        let botones = `
                <button onclick="UsuariosModule.prepararEdicion(${usuario.id}, '${Utils.escaparHTML(usuario.nombre)}', '${Utils.escaparHTML(usuario.email)}', '${usuario.rol}')" 
                        class="btn-accion btn-editar" title="Editar">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button onclick="resetearPassword(${usuario.id}, '${Utils.escaparHTML(usuario.nombre)}')" 
                        class="btn-accion btn-resetear" title="Cambiar Clave">
                    <i class="fa-solid fa-key"></i>
                </button>
            `;

        // Si es el ID 1 (Admin Principal), NO mostramos eliminar ni bloquear (por seguridad)
        if (usuario.id != 1) {
            botones += `
                    <button onclick="UsuariosModule.cambiarEstado(${usuario.id}, '${estadoOpuesto}')" 
                            class="btn-accion btn-estado" title="Cambiar Estado">
                        <i class="fa-solid ${iconoEstado}"></i>
                    </button>
                    <button onclick="UsuariosModule.eliminar(${usuario.id})" 
                            class="btn-accion btn-eliminar" title="Eliminar">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                `;
        } else {
            // Etiqueta visual opcional para identificar al principal
            botones += ` <span style="font-size:0.8rem; color:#cba135; font-weight:bold; margin-left:5px;">(Principal)</span>`;
        }

        return botones;
    },

    async cambiarEstado(id, nuevoEstado) {
        const data = await API.post('cambiar_estado.php', { id, estado: nuevoEstado });
        if (data.success) { Utils.mostrarAlerta('Estado actualizado.'); this.cargar(); }
        else Utils.mostrarAlerta('Error al cambiar estado.');
    },

    async eliminar(id) {
        if (!confirm('¿Eliminar usuario?')) return;
        const data = await API.post('eliminar_usuario.php', { id });
        if (data.success) { Utils.mostrarAlerta('Usuario eliminado.'); this.cargar(); }
        else Utils.mostrarAlerta('Error: ' + data.message);
    },

    prepararEdicion(id, nombre, email, rol) {
        document.getElementById('modalUsuario').style.display = 'flex';
        document.getElementById('tituloModalUsuario').textContent = 'Editar Usuario';
        document.getElementById('editUserId').value = id;
        document.getElementById('newUserName').value = nombre;
        document.getElementById('newUserEmail').value = email;
        document.getElementById('newUserRol').value = rol;
        const pass = document.getElementById('newUserPass');
        pass.required = false; pass.placeholder = '(Vacío para mantener)'; pass.value = '';
    },

    abrirModalCrear() {
        document.getElementById('modalUsuario').style.display = 'flex';
        document.getElementById('formNuevoUsuario').reset();
        document.getElementById('tituloModalUsuario').textContent = 'Crear Nuevo Usuario';
        document.getElementById('editUserId').value = '';
        const pass = document.getElementById('newUserPass');
        pass.required = true; pass.placeholder = 'Contraseña obligatoria';
    },

    cerrarModal() { document.getElementById('modalUsuario').style.display = 'none'; },

    async guardar() {
        const id = document.getElementById('editUserId').value;
        const nombre = document.getElementById('newUserName').value;
        const email = document.getElementById('newUserEmail').value;
        const password = document.getElementById('newUserPass').value;
        const rol = document.getElementById('newUserRol').value;

        if (!nombre || !email || !rol) { Utils.mostrarAlerta('Completa campos obligatorios.'); return; }
        const url = id ? 'editar_usuario_admin.php' : 'insertar_usuario_admin.php';
        const datos = { nombre, email, password, rol };
        if (!id) datos.fecha_nacimiento = new Date().toISOString().split('T')[0];
        else datos.id = id;

        const data = await API.post(url, datos);
        if (data.success) {
            Utils.mostrarAlerta(id ? 'Usuario actualizado.' : 'Usuario creado.');
            this.cerrarModal(); this.cargar();
        } else Utils.mostrarAlerta('Error: ' + data.message);
    }
};

// =========================================================
//  FUNCIÓN HELPER GLOBAL (Poner esto antes de los Módulos)
// =========================================================
window.togglePdfInput = function (tipo) {
    const divArchivo = document.getElementById('inputPdfArchivo');
    const divLink = document.getElementById('inputPdfLink');

    // Validación de seguridad para que no se rompa si faltan los divs
    if (!divArchivo || !divLink) return;

    if (tipo === 'archivo') {
        divArchivo.style.display = 'block';
        divLink.style.display = 'none';
    } else {
        divArchivo.style.display = 'none';
        divLink.style.display = 'block';
    }
};

// =========================================================
//  MÓDULO: GESTIÓN DE LIBROS (ADMIN) - CORREGIDO
// =========================================================
const LibrosAdminModule = {
    async cargar() {
        await GenerosModule.cargar();
        GenerosModule.llenarSelect('filtroGeneroAdmin');
        const libros = await API.get('obtener_libros.php');
        AppState.librosCacheAdmin = Array.isArray(libros) ? libros : [];
        this.renderizarTabla(AppState.librosCacheAdmin);

        const contador = document.getElementById('totalLibros');
        if (contador) contador.textContent = AppState.librosCacheAdmin.length;
    },

    renderizarTabla(libros) {
        const tbody = document.getElementById('tabla-libros-body');
        if (!tbody) return;
        tbody.innerHTML = '';

        libros.forEach(l => {
            const rutaImagen = Utils.validarImagen(l.imagen);
            const precio = l.precio ? parseFloat(l.precio).toFixed(2) : '0.00';

            // Escapamos comillas simples para que no rompan el HTML del botón onclick
            const libroJSON = JSON.stringify(l).replace(/'/g, "&#39;");

            const row = document.createElement('tr');
            row.innerHTML = `
                    <td>${l.id}</td>
                    <td><img src="${rutaImagen}" style="width:40px; height:60px; object-fit:cover; border-radius:4px;" onerror="this.src='img/Img_PorDefecto.png'"></td>
                    <td>${Utils.escaparHTML(l.titulo)}</td>
                    <td>${Utils.escaparHTML(l.autor)}</td>
                    <td>${l.genero || '<span style="color:#999">Sin Género</span>'}</td>
                    <td style="font-weight:bold; color:var(--secondary-color);">S/ ${precio}</td>
                    <td>
                        <button onclick='LibrosAdminModule.prepararEdicion(${libroJSON})' class="btn-accion btn-editar"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="LibrosAdminModule.eliminar(${l.id})" class="btn-accion btn-eliminar"><i class="fa-solid fa-trash"></i></button>
                    </td>
                `;
            tbody.appendChild(row);
        });
    },

    filtrar() {
        const generoSeleccionado = document.getElementById('filtroGeneroAdmin').value;
        const filtrados = generoSeleccionado === ""
            ? AppState.librosCacheAdmin
            : AppState.librosCacheAdmin.filter(l => l.genero_id == generoSeleccionado);

        this.renderizarTabla(filtrados);
    },

    abrirModal() {
        document.getElementById('modalLibro').style.display = 'flex';
        document.getElementById('formLibro').reset();
        document.getElementById('libroId').value = '';
        document.getElementById('tituloModal').textContent = 'Agregar Nuevo Libro';
        document.getElementById('imgPreview').src = 'img/Img_PorDefecto.png';
        GenerosModule.llenarSelect('libroGenero');

        // Resetear visualización de PDF a "Archivo" por defecto
        const radioArchivo = document.querySelector('input[name="tipoPdf"][value="archivo"]');
        if (radioArchivo) {
            radioArchivo.checked = true;
            window.togglePdfInput('archivo');
        }
        document.getElementById('pdfName').textContent = 'Sin archivo seleccionado';
    },

    cerrarModal() {
        document.getElementById('modalLibro').style.display = 'none';
    },

    prepararEdicion(libro) {
        // 1. Cargar datos básicos
        document.getElementById('libroId').value = libro.id;
        document.getElementById('libroTitulo').value = libro.titulo;
        document.getElementById('libroAutor').value = libro.autor;
        document.getElementById('libroPrecio').value = libro.precio;
        document.getElementById('tituloModal').textContent = 'Editar Libro';

        // 2. Cargar Género e Imagen
        GenerosModule.llenarSelect('libroGenero', libro.genero_id);
        document.getElementById('imgPreview').src = Utils.validarImagen(libro.imagen);
        document.getElementById('imgPreview').dataset.rutaActual = libro.imagen;

        // 3. LÓGICA DEL PDF (DETECTAR SI ES LINK O ARCHIVO)
        const pdfActual = libro.archivo_pdf || '';
        document.getElementById('pdfActual').value = pdfActual;

        const spanPdf = document.getElementById('pdfName');
        const inputUrl = document.getElementById('libroPdfUrl');

        // --- SEGURIDAD: Verificar que existen los inputs nuevos ---
        const radioArchivo = document.querySelector('input[name="tipoPdf"][value="archivo"]');
        const radioLink = document.querySelector('input[name="tipoPdf"][value="link"]');

        if (!radioArchivo || !radioLink || !inputUrl) {
            console.error("ERROR CRÍTICO: No se encuentran los inputs de PDF en el HTML.");
            alert("Error: Parece que no has actualizado el archivo admin-panel.html con los nuevos botones de PDF. El botón de editar no funcionará hasta que actualices el HTML.");
            return; // Detenemos la función para que no crashee feo
        }

        // Reseteamos inputs
        document.getElementById('libroPdf').value = '';
        inputUrl.value = '';

        if (pdfActual) {
            // Si empieza con http o https, asumimos que es un LINK
            if (pdfActual.startsWith('http')) {
                radioLink.checked = true;
                window.togglePdfInput('link');
                inputUrl.value = pdfActual;
                spanPdf.textContent = 'Enlace actual cargado';
            } else {
                // Es un archivo local (ej: uploads/pdfs/...)
                radioArchivo.checked = true;
                window.togglePdfInput('archivo');
                spanPdf.textContent = 'Archivo PDF actual cargado';
            }
            spanPdf.style.color = '#000000ff';
        } else {
            // No hay nada
            radioArchivo.checked = true;
            window.togglePdfInput('archivo');
            spanPdf.textContent = 'Sin archivo seleccionado';
            spanPdf.style.color = '#666';
        }

        document.getElementById('modalLibro').style.display = 'flex';
    },

    previsualizarImagen(input) {
        const preview = document.getElementById('imgPreview');
        if (input.files && input.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => preview.src = e.target.result;
            reader.readAsDataURL(input.files[0]);
        }
    },

    async guardar() {
        const id = document.getElementById('libroId').value;
        const titulo = document.getElementById('libroTitulo').value.trim();
        const autor = document.getElementById('libroAutor').value.trim();
        const precio = document.getElementById('libroPrecio').value;
        const genero_id = document.getElementById('libroGenero').value;
        const rutaActualImg = document.getElementById('imgPreview').dataset.rutaActual || '';
        const rutaPdfActual = document.getElementById('pdfActual').value;

        if (!titulo || !autor || !genero_id || !precio) {
            Utils.mostrarAlerta('Completa todos los campos obligatorios.');
            return;
        }

        const formData = new FormData();
        formData.append('id', id || '0');
        formData.append('titulo', titulo);
        formData.append('autor', autor);
        formData.append('precio', precio);
        formData.append('genero', genero_id);
        formData.append('ruta_actual', rutaActualImg);
        formData.append('ruta_pdf_actual', rutaPdfActual);

        // IMAGEN
        const archivoInput = document.getElementById('libroImg');
        if (archivoInput.files && archivoInput.files[0]) {
            formData.append('imagen', archivoInput.files[0]);
        }

        // PDF - LÓGICA DE GUARDADO
        const radioPdf = document.querySelector('input[name="tipoPdf"]:checked');
        const tipoPdf = radioPdf ? radioPdf.value : 'archivo'; // fallback

        if (tipoPdf === 'archivo') {
            const pdfInput = document.getElementById('libroPdf');
            if (pdfInput.files && pdfInput.files[0]) {
                formData.append('pdf', pdfInput.files[0]);
            }
        } else {
            const urlPdf = document.getElementById('libroPdfUrl').value.trim();
            if (urlPdf) {
                formData.append('pdf_url', urlPdf);
            }
        }

        const data = await API.postFormData('guardar_libro_foto.php', formData);

        if (data.success) {
            Utils.mostrarAlerta(id ? 'Libro actualizado correctamente.' : 'Libro agregado correctamente.');
            this.cerrarModal();
            this.cargar();
        } else {
            Utils.mostrarAlerta('Error: ' + (data.message || 'No se pudo guardar.'));
        }
    },

    async eliminar(id) {
        if (!confirm('¿Eliminar libro permanentemente?')) return;
        const data = await API.post('eliminar_libro.php', { id: parseInt(id) });
        if (data.success) {
            Utils.mostrarAlerta('Libro eliminado.');
            this.cargar();
        } else {
            Utils.mostrarAlerta('Error: ' + data.message);
        }
    }
};

// =========================================================
//  MÓDULO: BIBLIOTECA (FRONTEND) - CORREGIDO Y "INTELIGENTE"
// =========================================================
const BibliotecaModule = {
    misLibrosCache: [],
    idsMisLibros: [],   // Lista para verificar compras rápidamente

    // 1. CARGAR LIBROS EN LA TIENDA (productos.html)
    async cargarProductos() {
        const contenedor = document.querySelector('.books-grid');
        const loader = document.getElementById('loading-libros');
        if (!contenedor) return;

        if (loader) loader.style.display = 'block';

        // Cargar Géneros
        await GenerosModule.cargar();
        GenerosModule.llenarSelect('filtro-genero');

        // Cargar TODOS los libros
        const libros = await API.get('obtener_todos_libros.php');
        AppState.todosLosLibros = Array.isArray(libros) ? libros : [];

        // --- LÓGICA INTELIGENTE: Cargar IDs de libros comprados ---
        this.idsMisLibros = [];
        if (AppState.sesion) {
            try {
                const misLibros = await API.get(`obtener_mis_libros.php?usuario_id=${AppState.sesion.id}`);
                if (Array.isArray(misLibros)) {
                    this.idsMisLibros = misLibros.map(l => l.id);
                }
            } catch (error) { console.error(error); }
        }
        // ---------------------------------------------------------

        if (loader) loader.style.display = 'none';

        this.llenarFiltroAutores(AppState.todosLosLibros);
        this.mostrarLibros(AppState.todosLosLibros);

        document.getElementById('filtro-genero')?.addEventListener('change', () => this.aplicarFiltros());
        document.getElementById('filtro-autor')?.addEventListener('change', () => this.aplicarFiltros());
    },

    llenarFiltroAutores(libros) {
        const select = document.getElementById('filtro-autor');
        if (!select) return;
        const autoresUnicos = [...new Set(libros.map(l => l.autor))].sort();
        select.innerHTML = '<option value="">Todos los Autores</option>';
        autoresUnicos.forEach(autor => {
            const option = document.createElement('option');
            option.value = autor; option.textContent = autor;
            select.appendChild(option);
        });
    },

    aplicarFiltros() {
        const generoVal = document.getElementById('filtro-genero')?.value || '';
        const autorVal = document.getElementById('filtro-autor')?.value || '';

        const filtrados = AppState.todosLosLibros.filter(libro => {
            const coincideGenero = generoVal === '' || libro.genero_id == generoVal;
            const coincideAutor = autorVal === '' || libro.autor === autorVal;
            return coincideGenero && coincideAutor;
        });

        this.mostrarLibros(filtrados);
    },

    mostrarLibros(libros) {
        const contenedor = document.querySelector('.books-grid');
        if (!contenedor) return;
        contenedor.style.display = 'grid';
        contenedor.innerHTML = '';

        if (libros.length === 0) {
            contenedor.innerHTML = '<p style="grid-column:1/-1; text-align:center; padding:2rem;">No se encontraron libros.</p>';
            return;
        }

        libros.forEach(libro => contenedor.appendChild(this.crearTarjetaLibro(libro)));
    },

    // ESTA FUNCIÓN CREA LA TARJETA (Aquí está el arreglo del botón)
    crearTarjetaLibro(libro) {
        const div = document.createElement('div');
        div.className = 'book-card';
        const img = Utils.validarImagen(libro.imagen);
        const libroString = encodeURIComponent(JSON.stringify(libro));

        let btnAccion = '';

        // CASO 1: ESTAMOS EN "MIS LIBROS" (Botón Leer)
        if (window.location.pathname.includes('mis-libros.html')) {
            btnAccion = `<button onclick="BibliotecaModule.abrirLector(JSON.parse(decodeURIComponent('${libroString}')))" 
                                 class="btn-comprar" style="background-color: var(--secondary-color); color: #000;">
                            <i class="fa-solid fa-book-open"></i> Leer Ahora
                         </button>`;
        }
        // CASO 2: ESTAMOS EN LA TIENDA (Botón Inteligente)
        else {
            const yaLoTiene = this.idsMisLibros.some(id => String(id) === String(libro.id));

            if (yaLoTiene) {
                // YA LO TIENE: Botón "Ver en Biblioteca" CON ESTILO ORIGINAL (Negro/Dorado)
                btnAccion = `<button onclick="window.location.href='mis-libros.html'" 
                                     class="btn-comprar">
                                <i class="fa-solid fa-eye"></i> Ver en Biblioteca
                             </button>`;
            } else {
                // NO LO TIENE: Botón "Agregar" normal
                btnAccion = `<button onclick="CartModule.agregarAlCarrito(JSON.parse(decodeURIComponent('${libroString}')))" 
                                     class="btn-comprar">
                                <i class="fa-solid fa-cart-plus"></i> Agregar
                             </button>`;
            }
        }

        const precioHTML = !window.location.pathname.includes('mis-libros.html')
            ? `<p style="font-weight:bold; margin-bottom:1rem; font-size:1.4rem;">S/ ${libro.precio ? parseFloat(libro.precio).toFixed(2) : '0.00'}</p>`
            : '';

        div.innerHTML = `
            <img src="${img}" class="book-image" onerror="this.src='img/Img_PorDefecto.png'">
            <div class="book-info">
                <h3>${Utils.escaparHTML(libro.titulo)}</h3>
                <p>${Utils.escaparHTML(libro.autor)}</p>
                <p style="font-size: 1.2rem; color: #cba135; margin-bottom: 0.5rem;">
                    ${libro.genero || 'Sin Género'}
                </p>
                ${precioHTML}
                ${btnAccion}
            </div>
        `;
        return div;
    },

    // 2. CARGAR DESTACADOS (Actualizado con lógica inteligente)
    async cargarDestacados() {
        const contenedor = document.querySelector('.books-grid');
        if (!contenedor) return;

        // Cargar IDs de comprados si faltan
        if (AppState.sesion && this.idsMisLibros.length === 0) {
            try {
                const misLibros = await API.get(`obtener_mis_libros.php?usuario_id=${AppState.sesion.id}`);
                if (Array.isArray(misLibros)) this.idsMisLibros = misLibros.map(l => l.id);
            } catch (e) { }
        }

        contenedor.innerHTML = '<p style="text-align:center; width:100%;">Cargando novedades...</p>';
        const libros = await API.get('obtener_destacados.php');
        contenedor.innerHTML = '';

        if (!Array.isArray(libros) || libros.length === 0) {
            contenedor.innerHTML = '<p style="grid-column:1/-1; text-align:center;">Pronto tendremos novedades.</p>';
            return;
        }

        libros.forEach(l => {
            const img = Utils.validarImagen(l.imagen);
            const libroString = encodeURIComponent(JSON.stringify(l));

            // Lógica del botón para DESTACADOS
            const yaLoTiene = this.idsMisLibros.some(id => String(id) === String(l.id));
            let btnAccion = '';

            if (yaLoTiene) {
                // VER EN BIBLIOTECA (Mismo estilo que agregar)
                btnAccion = `<button onclick="window.location.href='mis-libros.html'" class="btn-comprar">
                                <i class="fa-solid fa-eye"></i> Ver en Biblioteca
                             </button>`;
            } else {
                // AGREGAR
                btnAccion = `<button onclick="CartModule.agregarAlCarrito(JSON.parse(decodeURIComponent('${libroString}')))" class="btn-comprar">
                                <i class="fa-solid fa-cart-plus"></i> Agregar
                             </button>`;
            }

            const div = document.createElement('div');
            div.className = 'book-card';
            div.innerHTML = `
                <img src="${img}" class="book-image" onerror="this.src='img/Img_PorDefecto.png'">
                <div class="book-info">
                    <h3>${Utils.escaparHTML(l.titulo)}</h3>
                    <p>${Utils.escaparHTML(l.autor)}</p>
                    <p style="font-size:1.2rem; color: #cba135; font-weight:bold; margin-bottom:10px;">
                        <i class="fa-solid fa-star"></i> Top Popular
                    </p>
                    ${btnAccion}
                </div>
            `;
            contenedor.appendChild(div);
        });
    },

    // 3. FUNCIONES DEL VISOR DE LIBROS (PDF) - SIN CAMBIOS
    abrirLector(libro) {
        const overlay = document.getElementById('visor-libro-overlay');
        const frame = document.getElementById('visor-frame');
        const errorMsg = document.getElementById('visor-mensaje-error');
        if (!overlay) return;

        document.getElementById('visor-titulo-header').textContent = libro.titulo;
        document.getElementById('visor-portada').src = Utils.validarImagen(libro.imagen);
        document.getElementById('visor-autor').textContent = libro.autor;
        document.getElementById('visor-genero').textContent = libro.genero || 'Género Desconocido';

        if (libro.archivo_pdf) {
            frame.style.display = 'block';
            errorMsg.style.display = 'none';
            frame.src = libro.archivo_pdf;
            const btnDown = document.getElementById('btn-descargar-pdf');
            btnDown.href = libro.archivo_pdf;
            btnDown.style.display = 'flex';
        } else {
            frame.style.display = 'none';
            errorMsg.style.display = 'block';
            document.getElementById('btn-descargar-pdf').style.display = 'none';
        }

        this.renderizarLibrosLaterales(libro.id);
        overlay.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    },

    cerrarLector() {
        const overlay = document.getElementById('visor-libro-overlay');
        const frame = document.getElementById('visor-frame');
        if (overlay) {
            overlay.style.display = 'none';
            frame.src = '';
            document.body.style.overflow = 'auto';
        }
    },

    renderizarLibrosLaterales(idLibroActual) {
        const contenedor = document.getElementById('lista-libros-lateral');
        if (!contenedor) return;
        contenedor.innerHTML = '';

        this.misLibrosCache.forEach(l => {
            if (l.id == idLibroActual) return;
            const item = document.createElement('div');
            item.className = 'item-lateral';
            item.onclick = () => this.abrirLector(l);
            item.innerHTML = `
                <img src="${Utils.validarImagen(l.imagen)}" onerror="this.src='img/Img_PorDefecto.png'">
                <div class="item-info">
                    <h4 style="color: #ccc">${Utils.escaparHTML(l.titulo)}</h4>
                    <p style="color: #e0e0e0">${Utils.escaparHTML(l.autor)}</p>
                </div>
            `;
            contenedor.appendChild(item);
        });
    },

    async cargarBibliotecaPersonal(usuarioId) {
        const grid = document.querySelector('.books-grid');
        if (!grid) return;
        grid.innerHTML = '<p style="text-align:center">Cargando tu biblioteca...</p>';

        const libros = await API.get(`obtener_mis_libros.php?usuario_id=${usuarioId}`);
        this.misLibrosCache = Array.isArray(libros) ? libros : [];
        this.idsMisLibros = this.misLibrosCache.map(l => l.id); // Actualizar IDs

        grid.innerHTML = '';
        if (this.misLibrosCache.length === 0) {
            grid.innerHTML = '<p style="grid-column:1/-1; text-align:center">Aún no has comprado libros.</p>';
            return;
        }
        this.misLibrosCache.forEach(libro => {
            grid.appendChild(this.crearTarjetaLibro(libro));
        });
    },

    async cargarHistorialCompras(usuarioId) {
        const contenedor = document.getElementById('historial-compras-container');
        if (!contenedor) return;
        contenedor.innerHTML = '<p style="text-align:center; color:#666;">Cargando...</p>';
        const compras = await API.get(`obtener_historial_compras.php?usuario_id=${usuarioId}`);
        if (!Array.isArray(compras) || compras.length === 0) {
            contenedor.innerHTML = '<p style="text-align:center; color:#999; font-style:italic;">No tienes compras registradas.</p>';
            return;
        }
        contenedor.innerHTML = '';
        compras.forEach(compra => {
            const fecha = new Date(compra.fecha_venta).toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' });
            const card = document.createElement('div');
            card.className = 'compra-card';
            const librosJSON = encodeURIComponent(JSON.stringify(compra.libros));
            card.innerHTML = `
                <div class="compra-header">
                    <div class="compra-info"><h3>Compra #${compra.venta_id}</h3><p class="compra-fecha">${fecha}</p></div>
                    <div class="compra-total">S/ ${parseFloat(compra.total).toFixed(2)}</div>
                </div>
                <div class="compra-detalle">
                    <div class="compra-libros"><i class="fa-solid fa-book"></i> ${compra.cantidad_libros} libro(s) adquirido(s)</div>
                    <button onclick="window.RegenerarBoleta('${librosJSON}', ${compra.total}, ${compra.venta_id}, '${fecha}')" class="btn-descargar-boleta"><i class="fa-solid fa-file-pdf"></i> Descargar Boleta</button>
                </div>`;
            contenedor.appendChild(card);
        });
    },


    // =================================================
    // FUNCIONES DEL VISOR DE LIBROS (PDF)
    // =================================================

    abrirLector(libro) {
        const overlay = document.getElementById('visor-libro-overlay');
        const frame = document.getElementById('visor-frame');
        const errorMsg = document.getElementById('visor-mensaje-error');

        if (!overlay) return;

        // 1. Llenar datos básicos del encabezado y portada
        document.getElementById('visor-titulo-header').textContent = libro.titulo;
        document.getElementById('visor-portada').src = Utils.validarImagen(libro.imagen);
        document.getElementById('visor-autor').textContent = libro.autor;
        document.getElementById('visor-genero').textContent = libro.genero || 'Género Desconocido';

        // 2. Cargar el PDF en el iframe
        if (libro.archivo_pdf) {
            frame.style.display = 'block';
            errorMsg.style.display = 'none';

            // --- TRUCO: Convertir enlace de Drive automáticamente ---
            let urlFinal = libro.archivo_pdf;

            // Si es un enlace de Google Drive y tiene '/view', lo cambiamos a '/preview'
            if (urlFinal.includes('drive.google.com') && urlFinal.includes('/view')) {
                urlFinal = urlFinal.replace('/view', '/preview');
            }
            // --------------------------------------------------------

            frame.src = urlFinal; // Usamos la URL corregida

            // Configurar botón de descarga
            const btnDown = document.getElementById('btn-descargar-pdf');
            btnDown.href = libro.archivo_pdf; // El botón de descarga sí puede usar el enlace original
            btnDown.style.display = 'flex';
        } else {
            // Si no hay PDF, mostrar error bonito
            frame.style.display = 'none';
            errorMsg.style.display = 'block';
            document.getElementById('btn-descargar-pdf').style.display = 'none';
        }

        // 3. Llenar la barra lateral derecha con los otros libros
        this.renderizarLibrosLaterales(libro.id);

        // 4. Mostrar el visor y bloquear el scroll de la página de fondo
        overlay.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    },

    cerrarLector() {
        const overlay = document.getElementById('visor-libro-overlay');
        const frame = document.getElementById('visor-frame');

        if (overlay) {
            overlay.style.display = 'none';
            frame.src = ''; // Limpiar src para detener la carga en memoria
            document.body.style.overflow = 'auto'; // Reactivar scroll
        }
    },

    renderizarLibrosLaterales(idLibroActual) {
        const contenedor = document.getElementById('lista-libros-lateral');
        if (!contenedor) return;
        contenedor.innerHTML = '';

        // Usamos la caché (guardada al cargar la biblioteca)
        this.misLibrosCache.forEach(l => {
            // No mostramos el libro que ya estamos leyendo en la lista lateral
            if (l.id == idLibroActual) return;

            const item = document.createElement('div');
            item.className = 'item-lateral';

            // Al hacer clic, abrimos ese libro en el lector
            item.onclick = () => this.abrirLector(l);

            item.innerHTML = `
                    <img src="${Utils.validarImagen(l.imagen)}" onerror="this.src='img/Img_PorDefecto.png'">
                    <div>
                        <h4>${Utils.escaparHTML(l.titulo)}</h4>
                        <p>${Utils.escaparHTML(l.autor)}</p>
                    </div>
                `;
            contenedor.appendChild(item);
        });
    },

    async cargarBibliotecaPersonal(usuarioId) {
        const grid = document.querySelector('.books-grid');
        if (!grid) return;
        grid.innerHTML = '<p style="text-align:center">Cargando tu biblioteca...</p>';

        const libros = await API.get(`obtener_mis_libros.php?usuario_id=${usuarioId}`);

        // GUARDAMOS EN CACHÉ PARA EL LECTOR LATERAL
        this.misLibrosCache = Array.isArray(libros) ? libros : [];

        grid.innerHTML = '';
        if (this.misLibrosCache.length === 0) {
            grid.innerHTML = '<p style="grid-column:1/-1; text-align:center">Aún no has comprado libros.</p>';
            return;
        }
        this.misLibrosCache.forEach(libro => {
            grid.appendChild(this.crearTarjetaLibro(libro));
        });
    },

    async cargarHistorialCompras(usuarioId) {
        const contenedor = document.getElementById('historial-compras-container');
        if (!contenedor) return;

        contenedor.innerHTML = '<p style="text-align:center; color:#666;">Cargando historial...</p>';

        const compras = await API.get(`obtener_historial_compras.php?usuario_id=${usuarioId}`);

        if (!Array.isArray(compras) || compras.length === 0) {
            contenedor.innerHTML = '<p style="text-align:center; color:#999; font-style:italic;">No tienes compras registradas.</p>';
            return;
        }

        contenedor.innerHTML = '';

        compras.forEach(compra => {
            // Formatear fecha
            const fechaObj = new Date(compra.fecha_venta);
            const fecha = fechaObj.toLocaleDateString('es-PE', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            const card = document.createElement('div');
            card.className = 'compra-card';

            // Preparar datos para el botón de Boleta
            // Convertimos el array de libros a string seguro para pasarlo al HTML
            const librosJSON = encodeURIComponent(JSON.stringify(compra.libros));

            card.innerHTML = `
                    <div class="compra-header">
                        <div class="compra-info">
                            <h3>Compra #${compra.venta_id}</h3>
                            <p class="compra-fecha">${fecha}</p>
                        </div>
                        <div class="compra-total">
                            S/ ${parseFloat(compra.total).toFixed(2)}
                        </div>
                    </div>
                    <div class="compra-detalle">
                        <div class="compra-libros">
                            <i class="fa-solid fa-book"></i>
                            ${compra.cantidad_libros} libro(s) adquirido(s)
                        </div>
                        
                        <button 
                            onclick="window.RegenerarBoleta('${librosJSON}', ${compra.total}, ${compra.venta_id}, '${fecha}')"
                            class="btn-descargar-boleta">
                            <i class="fa-solid fa-file-pdf"></i>
                            Descargar Boleta
                        </button>
                    </div>
                `;

            contenedor.appendChild(card);
        });
    }
};

// =========================================================
//  MÓDULO: AUTENTICACIÓN
// =========================================================
const AuthModule = {
    async login() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const data = await API.post('login.php', { email, password });

        if (data.success) {
            if (data.usuario.estado === 'bloqueado') {
                Utils.mostrarAlerta('Cuenta BLOQUEADA. Contacta admin.'); return;
            }
            AppState.guardarSesion(data.usuario);
            window.location.href = data.usuario.rol === 'admin' ? 'admin-panel.html' : 'index.html';
        } else {
            Utils.mostrarAlerta(data.message);
        }
    },

    async registrar() {
        const nombre = document.getElementById('nombre').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const fecha = document.getElementById('fechaNacimiento').value;
        const data = await API.post('registro.php', { nombre, email, password, fecha });

        if (data.success) {
            Utils.mostrarAlerta('Cuenta creada. Inicia sesión.');
            window.location.href = 'login.html';
        } else {
            Utils.mostrarAlerta(data.message);
        }
    },

    cerrarSesion() {
        if (confirm('¿Cerrar sesión?')) {
            AppState.cerrarSesion();
            window.location.href = 'index.html';
        }
    },

    async validarSesion() {
        if (!AppState.sesion) return;
        const data = await API.get(`verificar_estado_usuario.php?id=${AppState.sesion.id}`);
        if (data.status === 'deleted' || (data.status === 'success' && data.estado_cuenta === 'bloqueado')) {
            Utils.mostrarAlerta('Tu cuenta no está disponible.');
            AppState.cerrarSesion();
            window.location.href = 'index.html';
        }
    }
};

// =========================================================
//  MÓDULO: UI
// =========================================================
const UIModule = {
    actualizarHeader() {
        const navRegistro = document.getElementById('nav-registro');
        if (navRegistro) navRegistro.style.display = AppState.sesion ? 'none' : 'block';

        const loginBtn = document.querySelector('.header-login-btn');
        if (AppState.sesion && loginBtn && loginBtn.parentElement) {

            if (!document.getElementById('nombreUsuarioHeader')) {
                loginBtn.parentElement.innerHTML = `
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span id="nombreUsuarioHeader" style="color:var(--text-light); font-weight:600; text-transform:uppercase; font-size:1.3rem; margin-right: 10px;">
                            HOLA, ${Utils.escaparHTML(AppState.sesion.nombre)}
                        </span>

                        <a href="compra.html" class="header-login-btn" style="padding: 0.8rem 1.5rem;" title="Ver Carrito">
                            <i class="fa-solid fa-cart-shopping"></i>
                        </a>

                        <a href="#" onclick="event.preventDefault(); AuthModule.cerrarSesion()" class="header-login-btn">
                            CERRAR SESIÓN
                        </a>
                    </div>`;
            }
        }
    },

    configurarLogoAdmin() {
        const logo = document.querySelector('.logo-container');
        if (logo) {
            logo.style.cursor = 'pointer';
            logo.onclick = () => {
                const url = (AppState.sesion && AppState.sesion.rol === 'admin') ? 'admin-panel.html' : 'index.html';
                window.location.href = url;
            };
        }
    },

    configurarBuscador() {
        const form = document.querySelector('.search-form');
        if (!form) return;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const term = form.querySelector('input').value.toLowerCase();
            const cards = document.querySelectorAll('.book-card');
            cards.forEach(card => {
                const texto = card.innerText.toLowerCase();
                card.style.display = texto.includes(term) ? 'flex' : 'none';
            });
        });
    },

    marcarMenuActivo() {
        const pagina = window.location.pathname;
        const links = document.querySelectorAll('.menu a');
        links.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') && pagina.includes(link.getAttribute('href'))) {
                link.classList.add('active');
            }
        });
    }
};

// =========================================================
//  FUNCIONES GLOBALES Y COMPATIBILIDAD
// =========================================================
window.mostrarIconoPassword = (inputId, iconId) => {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);
    if (input && icon) icon.style.display = input.value.length > 0 ? 'block' : 'none';
};

window.togglePassword = (inputId, iconId) => {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);
    if (!input || !icon) return;
    if (input.type === 'password') {
        input.type = 'text'; icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        input.type = 'password'; icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
};

window.GenerosModule = GenerosModule;
window.UsuariosModule = UsuariosModule;
window.LibrosAdminModule = LibrosAdminModule;
window.BibliotecaModule = BibliotecaModule;
window.AuthModule = AuthModule;
window.CartModule = CartModule;
window.PaymentModule = PaymentModule;

window.agregarNuevoGenero = () => GenerosModule.guardar();
window.abrirModalUsuario = () => UsuariosModule.abrirModalCrear();
window.cerrarModalUsuario = () => UsuariosModule.cerrarModal();
window.crearUsuarioAdmin = () => UsuariosModule.guardar();
window.abrirModal = () => LibrosAdminModule.abrirModal();
window.cerrarModal = () => LibrosAdminModule.cerrarModal();
window.guardarLibro = () => LibrosAdminModule.guardar();
window.previsualizarImagen = (input) => LibrosAdminModule.previsualizarImagen(input);
window.filtrarTablaAdmin = () => LibrosAdminModule.filtrar();
window.verificarLogin = () => AuthModule.login();
window.registrarUsuario = () => AuthModule.registrar();
window.cerrarSesion = () => AuthModule.cerrarSesion();

window.cambiarSeccion = (seccion, boton) => {
    document.querySelectorAll('.section-panel').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.menu-admin button').forEach(b => b.classList.remove('active'));
    const sec = document.getElementById('section-' + seccion);
    if (sec) sec.classList.add('active');
    if (boton) boton.classList.add('active');
    if (seccion === 'usuarios') UsuariosModule.cargar();
    if (seccion === 'inventario') LibrosAdminModule.cargar();
    if (seccion === 'generos') GenerosModule.cargarTabla();
    if (seccion === 'dashboard') actualizarEstadisticas();
};

// Reemplaza tu función actualizarEstadisticas() por esta versión completa:

// Busca esta función en tu js/main.js y REEMPLÁZALA por completo:

async function actualizarEstadisticas() {
    try {
        // Llamamos al nuevo PHP que creamos en el Paso 1
        const data = await API.get('obtener_dashboard_data.php');

        // 1. Llenar las tarjetas de arriba
        const elIngresos = document.getElementById('dashIngresos');
        const elVentas = document.getElementById('dashVentas');
        const elUsuarios = document.getElementById('totalUsuarios');
        const elLibros = document.getElementById('totalLibros');

        if (elIngresos) elIngresos.textContent = `S/ ${parseFloat(data.total_ingresos || 0).toFixed(2)}`;
        if (elVentas) elVentas.textContent = data.libros_vendidos || 0;
        if (elUsuarios) elUsuarios.textContent = data.total_usuarios || 0;
        if (elLibros) elLibros.textContent = data.total_libros || 0;

        // 2. Llenar la tabla de ventas recientes
        const tbody = document.getElementById('tabla-ventas-recientes');
        if (tbody) {
            tbody.innerHTML = '';

            if (!data.ventas_recientes || data.ventas_recientes.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 20px;">No hay ventas registradas aún.</td></tr>';
            } else {
                data.ventas_recientes.forEach(v => {
                    const fecha = new Date(v.fecha_venta).toLocaleDateString('es-PE', {
                        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    });

                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td style="font-weight:bold;">#${v.id}</td>
                        <td>${Utils.escaparHTML(v.usuario)}</td>
                        <td>${fecha}</td>
                        <td style="color:var(--secondary-dark); font-weight:bold;">S/ ${parseFloat(v.total).toFixed(2)}</td>
                        <td><span style="color:green; font-weight:bold; background: #e8f5e9; padding: 2px 8px; border-radius: 4px;">COMPLETADO</span></td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        }

    } catch (error) {
        console.error("Error cargando dashboard:", error);
    }
}

async function resetearPassword(usuarioId, nombreUsuario) {
    const nueva = prompt(`Nueva contraseña para ${nombreUsuario}:`);
    if (!nueva || nueva.length < 4) { Utils.mostrarAlerta('Mínimo 4 caracteres.'); return; }
    const data = await API.post('reset_password_admin.php', { usuario_id: usuarioId, nueva_password: nueva });
    Utils.mostrarAlerta(data.success ? `Contraseña cambiada a: ${nueva}` : data.message);
}
window.resetearPassword = resetearPassword;

// =========================================================
//  INICIALIZACIÓN PRINCIPAL (ROUTER)
// =========================================================
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Verificar si hay sesión guardada
    await AppState.init();

    // 2. Configuración Global (Header y Logo)
    UIModule.actualizarHeader();
    UIModule.configurarLogoAdmin(); // <--- CORRECCIÓN: ESTO ARREGLA EL CLIC EN EL LOGO

    const pagina = window.location.pathname;

    // --- PÁGINA: INICIO ---
    if (pagina.includes('index.html') || pagina.endsWith('/')) {
        if (BibliotecaModule.cargarDestacados) {
            BibliotecaModule.cargarDestacados();
        }
    }
    // --- PÁGINA: TIENDA (PRODUCTOS) ---
    else if (pagina.includes('productos.html')) {
        BibliotecaModule.cargarProductos();
        UIModule.configurarBuscador();
    }
    // --- PÁGINA: MIS LIBROS ---
    else if (pagina.includes('mis-libros.html')) {
        if (AppState.sesion) {
            BibliotecaModule.cargarBibliotecaPersonal(AppState.sesion.id);
            BibliotecaModule.cargarHistorialCompras(AppState.sesion.id);
        } else {
            window.location.href = 'login.html';
        }
    }
    // --- PÁGINA: LOGIN ---
    else if (pagina.includes('login.html')) {
        const form = document.getElementById('formLogin');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                AuthModule.login();
            });
        }
    }
    // --- PÁGINA: REGISTRO ---
    else if (pagina.includes('registross.html') || pagina.includes('registro.html')) {
        const formReg = document.querySelector('form');
        if (formReg) {
            formReg.addEventListener('submit', (e) => {
                e.preventDefault();
                AuthModule.registrar();
            });
        }
    }
    // --- PÁGINA: CARRITO ---
    else if (pagina.includes('compra.html')) {
        CartModule.renderizarCarrito();
    }
    // --- PÁGINA: ADMIN PANEL (AQUÍ ESTABAN LOS ERRORES DE GUARDADO) ---
    else if (pagina.includes('admin-panel.html')) {
        if (AppState.sesion && AppState.sesion.rol === 'admin') {
            UsuariosModule.cargar();
            LibrosAdminModule.cargar();

            actualizarEstadisticas();

            // CORRECCIÓN: Conectar formulario de USUARIOS
            const formUser = document.getElementById('formNuevoUsuario');
            if (formUser) {
                formUser.addEventListener('submit', (e) => {
                    e.preventDefault(); // Evita recarga
                    UsuariosModule.guardar(); // Llama al JS
                });
            }

            // CORRECCIÓN: Conectar formulario de LIBROS
            const formLibro = document.getElementById('formLibro');
            if (formLibro) {
                formLibro.addEventListener('submit', (e) => {
                    e.preventDefault(); // Evita recarga
                    LibrosAdminModule.guardar(); // Llama al JS
                });
            }

        } else {
            window.location.href = 'login.html';
        }
    }
});