/* =====================================
   PERFUMES MIKI - JAVASCRIPT
===================================== */

/* =====================================
   CONFIGURACIÓN
===================================== */

// Coloca tu número de WhatsApp con indicativo.
// Ejemplo de formato para Colombia: 57XXXXXXXXXX
const telefono = "";


/* =====================================
   PRODUCTOS
===================================== */

const productos = [
    { id: 1, nombre: "Black Aoud", precio: 320000, categoria: "hombre" },
    { id: 2, nombre: "Wood & Spices", precio: 290000, categoria: "hombre" },
    { id: 3, nombre: "Oud Tobacco", precio: 310000, categoria: "hombre" },

    { id: 4, nombre: "Dark Purple", precio: 300000, categoria: "mujer" },
    { id: 5, nombre: "Roses Musk", precio: 285000, categoria: "mujer" },
    { id: 6, nombre: "Pure Gold", precio: 295000, categoria: "mujer" },

    { id: 7, nombre: "Chocolate Greedy", precio: 280000, categoria: "unisex" },
    { id: 8, nombre: "Arabians Tonka", precio: 330000, categoria: "unisex" },
    { id: 9, nombre: "Arabians Rose Leather", precio: 315000, categoria: "unisex" }
];


/* =====================================
   FORMATO DE PRECIOS
===================================== */

function formatoPrecio(valor) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(valor);
}


/* =====================================
   CARRITO DE COMPRAS
===================================== */

let carrito = [];

try {
    const carritoGuardado = JSON.parse(
        localStorage.getItem("carritoPerfumeMiki")
    );

    if (Array.isArray(carritoGuardado)) {
        carrito = carritoGuardado
            .map(item => {
                const producto = productos.find(p => p.id === item.id);

                if (!producto) return null;

                return {
                    ...producto,
                    cantidad: Math.max(1, Number(item.cantidad) || 1)
                };
            })
            .filter(Boolean);
    }
} catch (error) {
    carrito = [];
}


function guardarCarrito() {
    localStorage.setItem(
        "carritoPerfumeMiki",
        JSON.stringify(carrito)
    );
}


/* =====================================
   AGREGAR PRODUCTOS
===================================== */

function agregarCarrito(id) {

    const producto = productos.find(p => p.id === id);

    if (!producto) return;

    const productoExistente = carrito.find(p => p.id === id);

    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        carrito.push({
            ...producto,
            cantidad: 1
        });
    }

    guardarCarrito();
    actualizarCarrito();
    mostrarMensaje(`${producto.nombre} agregado al carrito`);
}


/* =====================================
   ACTUALIZAR CARRITO
===================================== */

function actualizarCarrito() {

    const lista = document.getElementById("lista-carrito");
    const totalElemento = document.getElementById("total");
    const contador = document.getElementById("cart-count");

    let total = 0;
    let cantidadTotal = 0;

    if (lista) {

        lista.innerHTML = "";

        if (carrito.length === 0) {
            lista.innerHTML = `
                <p class="carrito-vacio">
                    Tu carrito está vacío.
                </p>
            `;
        }

        carrito.forEach(producto => {

            const subtotal = producto.precio * producto.cantidad;

            total += subtotal;
            cantidadTotal += producto.cantidad;

            const elemento = document.createElement("div");

            elemento.classList.add("cart-item");

            elemento.innerHTML = `
                <div>
                    <h3>${producto.nombre}</h3>
                    <p>${formatoPrecio(producto.precio)}</p>

                    <div class="cart-controls">
                        <button onclick="cambiarCantidad(${producto.id}, -1)">−</button>

                        <span>${producto.cantidad}</span>

                        <button onclick="cambiarCantidad(${producto.id}, 1)">+</button>
                    </div>
                </div>

                <div>
                    <strong>${formatoPrecio(subtotal)}</strong>

                    <button
                        class="remove-btn"
                        onclick="eliminarProducto(${producto.id})">
                        Eliminar
                    </button>
                </div>
            `;

            lista.appendChild(elemento);
        });
    }

    if (totalElemento) {
        totalElemento.textContent = formatoPrecio(total);
    }

    if (contador) {
        contador.textContent = cantidadTotal;
    }
}


/* =====================================
   CAMBIAR CANTIDAD
===================================== */

function cambiarCantidad(id, cambio) {

    const producto = carrito.find(p => p.id === id);

    if (!producto) return;

    producto.cantidad += cambio;

    if (producto.cantidad <= 0) {
        carrito = carrito.filter(p => p.id !== id);
    }

    guardarCarrito();
    actualizarCarrito();
}


/* =====================================
   ELIMINAR PRODUCTO
===================================== */

function eliminarProducto(id) {

    carrito = carrito.filter(p => p.id !== id);

    guardarCarrito();
    actualizarCarrito();

    mostrarMensaje("Producto eliminado");
}


/* =====================================
   VACIAR CARRITO
===================================== */

function vaciarCarrito() {

    carrito = [];

    guardarCarrito();
    actualizarCarrito();

    mostrarMensaje("Carrito vaciado");
}


/* =====================================
   COMPRAR POR WHATSAPP
===================================== */

function comprarWhatsApp() {

    if (carrito.length === 0) {
        mostrarMensaje("Tu carrito está vacío");
        return;
    }

    if (!telefono) {
        mostrarMensaje("Primero configura tu número de WhatsApp");
        return;
    }

    let mensaje = "¡Hola! Quiero realizar este pedido en Perfume Miki:\n\n";

    let total = 0;

    carrito.forEach(producto => {

        const subtotal = producto.precio * producto.cantidad;

        total += subtotal;

        mensaje += `• ${producto.nombre}\n`;
        mensaje += `Cantidad: ${producto.cantidad}\n`;
        mensaje += `Subtotal: ${formatoPrecio(subtotal)}\n\n`;
    });

    mensaje += `TOTAL: ${formatoPrecio(total)}`;

    const enlace = `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;

    window.open(enlace, "_blank");
}


/* =====================================
   BUSCADOR Y FILTROS
===================================== */

let categoriaActual = "todos";

function filtrarProductos() {

    const buscador = document.getElementById("buscador");

    const texto = buscador
        ? buscador.value.toLowerCase().trim()
        : "";

    const tarjetas = document.querySelectorAll(".product-card");

    tarjetas.forEach(tarjeta => {

        const nombre = tarjeta.textContent.toLowerCase();

        const categoria = tarjeta.dataset.category;

        const coincideTexto = nombre.includes(texto);

        const coincideCategoria =
            categoriaActual === "todos" ||
            categoria === categoriaActual;

        tarjeta.hidden = !(coincideTexto && coincideCategoria);
    });
}


/* =====================================
   BOTONES DE CATEGORÍAS
===================================== */

document.querySelectorAll(".filter-btn").forEach(boton => {

    boton.addEventListener("click", () => {

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        boton.classList.add("active");

        categoriaActual = boton.dataset.filter;

        filtrarProductos();
    });
});


/* =====================================
   BUSCADOR EN TIEMPO REAL
===================================== */

const buscador = document.getElementById("buscador");

if (buscador) {
    buscador.addEventListener("input", filtrarProductos);
}


/* =====================================
   MENÚ PARA CELULARES
===================================== */

const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

if (menuToggle && mainNav) {

    menuToggle.addEventListener("click", () => {
        mainNav.classList.toggle("active");
    });

    mainNav.querySelectorAll("a").forEach(enlace => {

        enlace.addEventListener("click", () => {
            mainNav.classList.remove("active");
        });

    });
}


/* =====================================
   MENSAJES EMERGENTES
===================================== */

function mostrarMensaje(texto) {

    let toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = texto;

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


/* =====================================
   FORMULARIO DE CONTACTO
===================================== */

function enviarFormulario(evento) {

    evento.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const mensajeUsuario = document.getElementById("mensaje").value.trim();

    if (!nombre || !correo || !mensajeUsuario) {
        mostrarMensaje("Completa todos los campos");
        return;
    }

    if (!telefono) {
        mostrarMensaje("Primero configura tu número de WhatsApp");
        return;
    }

    const mensaje = `
Hola, soy ${nombre}.

Mi correo es: ${correo}

Mensaje:
${mensajeUsuario}
    `;

    const enlace = `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;

    window.open(enlace, "_blank");
}


/* =====================================
   ANIMACIONES AL DESPLAZARSE
===================================== */

const elementos = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

    const observador = new IntersectionObserver((entradas, observer) => {

        entradas.forEach(entrada => {

            if (entrada.isIntersecting) {

                entrada.target.classList.add("visible");

                observer.unobserve(entrada.target);
            }

        });

    }, {
        threshold: 0.15
    });

    elementos.forEach(elemento => {
        observador.observe(elemento);
    });

} else {

    elementos.forEach(elemento => {
        elemento.classList.add("visible");
    });

}


/* =====================================
   IR A LA TIENDA
===================================== */

function irATienda() {

    const tienda = document.getElementById("tienda");

    if (tienda) {
        tienda.scrollIntoView({
            behavior: "smooth"
        });
    }
}


/* =====================================
   INICIAR PÁGINA
===================================== */

actualizarCarrito();

console.log("Perfume Miki está funcionando correctamente.");
