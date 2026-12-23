// Si la app está publicada en GitHub Pages, usa el servidor online.
// Si la estoy probando en mi compu, usa el servidor local.
const API = location.hostname === "romialameda.github.io"
    ? "https://kiosco-ventas-xxxx.onrender.com"
    : "http://localhost:3000"

// Elementos: login
const pantallaLogin = document.getElementById("pantalla-login")
const pantallaApp = document.getElementById("pantalla-app")
const formularioLogin = document.getElementById("form-login")
const inputLoginUsuario = document.getElementById("login-usuario")
const inputLoginPassword = document.getElementById("login-password")
const botonCerrarSesion = document.getElementById("btn-cerrar-sesion")

// Elementos: ventas
const formulario = document.getElementById("form-venta")
const inputMonto = document.getElementById("monto")
const selectCategoria = document.getElementById("categoria")
const selectMedioPago = document.getElementById("medioPago")
const campoFecha = document.getElementById("campo-fecha")
const inputFecha = document.getElementById("fecha-acreditacion")
const textoACobrar = document.getElementById("a-cobrar")
const textoAviso = document.getElementById("aviso")
const listaVentas = document.getElementById("lista-ventas")
const listaTarjetas = document.getElementById("lista-tarjetas")
const listaQrTransferencias = document.getElementById("lista-qr-transferencias")
const textoCantVentas = document.getElementById("cant-ventas")
const textoCantTarjetas = document.getElementById("cant-tarjetas")
const textoCantQrTransferencias = document.getElementById("cant-qr-transferencias")
const textoTotal = document.getElementById("total")
const textoTotalAlmacen = document.getElementById("total-almacen")
const textoTotalCigarrillos = document.getElementById("total-cigarrillos")
const textoTotalEfectivo = document.getElementById("total-efectivo")
const textoTotalVirtual = document.getElementById("total-virtual")
const textoTotalTarjetas = document.getElementById("total-tarjetas")
const botonAgregar = formulario.querySelector("button[type=submit]")

// Configuración
const RECARGOS = {
    efectivo: 0,
    qr: 0,
    transferencia: 0,
    debito: 0.03,
    credito: 0.10
};

const COMISIONES = {
    efectivo: 0,
    qr: 0.00968,
    transferencia: 0,
    debito: 0.0188,
    credito: 0.030855
};

const MEDIOS_TARJETA = ["debito", "credito"]
const MEDIOS_QR_TRANSFERENCIA = ["qr", "transferencia"]

const NOMBRES = {
    almacen: "Almacén",
    cigarrillos: "Cigarrillos",
    efectivo: "Efectivo",
    qr: "QR",
    transferencia: "Transferencia",
    debito: "Débito",
    credito: "Crédito"
}

// Datos
let ventas = []
let token = localStorage.getItem("token")
let temporizadorAviso = null

// Funciones de formato
function formatearPlata(numero) {
    // 10300 → "$ 10.300"
    return numero.toLocaleString("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
    })
}

function formatearPlataConCentavos(numero) {
    // 8102.0632 → "$ 8.102,06"
    return numero.toLocaleString("es-AR", {
        style: "currency",
        currency: "ARS",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })
}

function formatearFecha(fecha) {
    // "2026-12-10" → "10/12"
    const [anio, mes, dia] = fecha.split("-")
    return `${dia}/${mes}`
}

// Funciones de sesión
function mostrarLogin() {
    pantallaApp.hidden = true
    pantallaLogin.hidden = false
    inputLoginUsuario.focus()
}

function mostrarApp() {
    pantallaLogin.hidden = true
    pantallaApp.hidden = false
    cargarVentas()
}

function cerrarSesion() {
    token = null
    localStorage.removeItem("token")
    ventas = []
    mostrarLogin()
}

// Hace un pedido al servidor mandando el token.
// Si el servidor dice que la sesión no es válida (401), vuelve al login.
async function pedir(ruta, opciones = {}) {
    const respuesta = await fetch(`${API}${ruta}`, {
        ...opciones,
        headers: {
            ...opciones.headers,
            Authorization: `Bearer ${token}`
        }
    })

    if (respuesta.status === 401) {
        cerrarSesion()
        mostrarAviso("Tu sesión venció. Iniciá sesión de nuevo.", true)
        throw new Error("Sesión inválida")
    }

    if (!respuesta.ok) {
        throw new Error("El servidor respondió con error")
    }

    return respuesta
}

// Funciones
function fechaDeHoy() {
    // Devuelve la fecha local en formato "2026-12-07"
    return new Date().toLocaleDateString("en-CA")
}

function horaActual() {
    // Devuelve la hora local en formato "20:30"
    return new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
}

function ventasDeHoy() {
    const hoy = fechaDeHoy()
    return ventas.filter(v => v.fecha === hoy)
}

function calcularRecargo(importe, medioPago) {
    return Math.round(importe * RECARGOS[medioPago])
}

function mostrarAviso(texto, esError = false) {
    textoAviso.textContent = texto
    textoAviso.classList.toggle("error", esError)
    textoAviso.hidden = false

    // Si ya había un aviso esperando para irse, lo cancelamos
    clearTimeout(temporizadorAviso)

    // Los errores se quedan más tiempo, para que se lean bien
    temporizadorAviso = setTimeout(function () {
        textoAviso.hidden = true
    }, esError ? 4000 : 2000)
}

function actualizarCampoFecha() {
    const esTarjeta = MEDIOS_TARJETA.includes(selectMedioPago.value)
    campoFecha.hidden = !esTarjeta
    inputFecha.required = esTarjeta
}

function actualizarACobrar() {
    const medioPago = selectMedioPago.value
    const importe = Number(inputMonto.value)
    const esTarjeta = MEDIOS_TARJETA.includes(medioPago)

    if (!esTarjeta || importe === 0) {
        textoACobrar.hidden = true
        return
    }

    const cobrado = importe + calcularRecargo(importe, medioPago)
    textoACobrar.textContent = `Cobrar en posnet: ${formatearPlata(cobrado)}`
    textoACobrar.hidden = false
}

async function cargarVentas() {
    try {
        const respuesta = await pedir("/ventas")
        ventas = await respuesta.json()
        mostrarTodo()
    } catch (error) {
        console.error(error)
        if (token) {
            mostrarAviso("No se pudieron cargar las ventas. Revisá la conexión.", true)
        }
    }
}

async function borrarVenta(id) {
    const venta = ventas.find(v => v.id === id)
    const confirmado = confirm(`¿Borrar la venta de ${formatearPlata(venta.importe)} (${venta.hora})?`)
    if (!confirmado) {
        return
    }

    try {
        await pedir(`/ventas/${id}`, { method: "DELETE" })

        const posicion = ventas.findIndex(v => v.id === id)
        ventas.splice(posicion, 1)
        mostrarTodo()
        mostrarAviso("✓ Venta borrada")
    } catch (error) {
        console.error(error)
        if (token) {
            mostrarAviso("No se pudo borrar la venta. Revisá la conexión.", true)
        }
    }
}

function crearItem(texto) {
    const item = document.createElement("li")
    const span = document.createElement("span")
    span.textContent = texto
    item.appendChild(span)
    return item
}

function mostrarVenta(venta) {
    // Hoja de ventas: todas, con botón para borrar
    const itemVenta = crearItem(`${venta.hora} · ${formatearPlata(venta.importe)} · ${NOMBRES[venta.categoria]}`)

    const botonBorrar = document.createElement("button")
    botonBorrar.textContent = "Borrar"
    botonBorrar.addEventListener("click", function () {
        borrarVenta(venta.id)
    })
    itemVenta.appendChild(botonBorrar)
    listaVentas.appendChild(itemVenta)

    // Cuaderno de tarjetas: débito y crédito
    if (MEDIOS_TARJETA.includes(venta.medioPago)) {
        const item = crearItem(`${venta.hora} · ${NOMBRES[venta.medioPago]} · ${formatearPlata(venta.cobrado)} → ${formatearPlataConCentavos(venta.acreditado)} · acredita ${formatearFecha(venta.fechaAcreditacion)}`)
        listaTarjetas.appendChild(item)
    }

    // Cuaderno de QR y transferencias
    if (MEDIOS_QR_TRANSFERENCIA.includes(venta.medioPago)) {
        const item = crearItem(`${venta.hora} · ${NOMBRES[venta.medioPago]} · ${formatearPlata(venta.importe)}`)
        listaQrTransferencias.appendChild(item)
    }
}

function actualizarTotales() {
    let total = 0
    let totalAlmacen = 0
    let totalCigarrillos = 0
    let totalEfectivo = 0
    let totalVirtual = 0
    let totalTarjetas = 0

    for (const v of ventasDeHoy()) {
        total += v.importe

        if (v.categoria === "cigarrillos") {
            totalCigarrillos += v.importe
        } else {
            totalAlmacen += v.importe
        }

        if (v.medioPago === "efectivo") {
            totalEfectivo += v.importe
        } else if (MEDIOS_QR_TRANSFERENCIA.includes(v.medioPago)) {
            totalVirtual += v.importe
        } else if (MEDIOS_TARJETA.includes(v.medioPago)) {
            totalTarjetas += v.importe
        }
    }

    textoTotal.textContent = formatearPlata(total)
    textoTotalAlmacen.textContent = formatearPlata(totalAlmacen)
    textoTotalCigarrillos.textContent = formatearPlata(totalCigarrillos)
    textoTotalEfectivo.textContent = formatearPlata(totalEfectivo)
    textoTotalVirtual.textContent = formatearPlata(totalVirtual)
    textoTotalTarjetas.textContent = formatearPlata(totalTarjetas)
}

function actualizarCantidades() {
    const deHoy = ventasDeHoy()
    const cantTarjetas = deHoy.filter(v => MEDIOS_TARJETA.includes(v.medioPago)).length
    const cantQrTransferencias = deHoy.filter(v => MEDIOS_QR_TRANSFERENCIA.includes(v.medioPago)).length

    textoCantVentas.textContent = `(${deHoy.length})`
    textoCantTarjetas.textContent = `(${cantTarjetas})`
    textoCantQrTransferencias.textContent = `(${cantQrTransferencias})`
}

function mostrarTodo() {
    // Vaciar las listas y volver a dibujarlas desde cero
    listaVentas.innerHTML = ""
    listaTarjetas.innerHTML = ""
    listaQrTransferencias.innerHTML = ""

    // Las más nuevas primero
    const masNuevasPrimero = ventasDeHoy().slice().reverse()
    for (const v of masNuevasPrimero) {
        mostrarVenta(v)
    }

    actualizarTotales()
    actualizarCantidades()
}

// Eventos: login
formularioLogin.addEventListener("submit", async function (event) {
    event.preventDefault()

    try {
        const respuesta = await fetch(`${API}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                usuario: inputLoginUsuario.value.trim(),
                password: inputLoginPassword.value
            })
        })

        if (respuesta.status === 401) {
            mostrarAviso("Usuario o contraseña incorrectos", true)
            return
        }
        if (!respuesta.ok) {
            throw new Error("El servidor respondió con error")
        }

        const datos = await respuesta.json()
        token = datos.token
        localStorage.setItem("token", token)
        inputLoginPassword.value = ""
        mostrarApp()
    } catch (error) {
        console.error(error)
        mostrarAviso("No se pudo iniciar sesión. Revisá la conexión.", true)
    }
})

botonCerrarSesion.addEventListener("click", cerrarSesion)

// Eventos: ventas
selectMedioPago.addEventListener("change", actualizarCampoFecha)
selectMedioPago.addEventListener("change", actualizarACobrar)
inputMonto.addEventListener("input", actualizarACobrar)

formulario.addEventListener("submit", async function (event) {
    event.preventDefault()

    const importe = Number(inputMonto.value)
    const categoria = selectCategoria.value
    const medioPago = selectMedioPago.value

    const recargo = calcularRecargo(importe, medioPago)
    const cobrado = importe + recargo
    const comision = cobrado * COMISIONES[medioPago]
    const acreditado = cobrado - comision

    // El id lo pone la base de datos
    const venta = {
        fecha: fechaDeHoy(),
        hora: horaActual(),
        importe,
        categoria,
        medioPago,
        recargo,
        cobrado,
        comision,
        acreditado,
        fechaAcreditacion: inputFecha.value
    }

    // Desactivar el botón para que no se cargue dos veces
    botonAgregar.disabled = true

    try {
        const respuesta = await pedir("/ventas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(venta)
        })

        const ventaGuardada = await respuesta.json()
        ventas.push(ventaGuardada)
        mostrarTodo()
        mostrarAviso(`✓ Venta de ${formatearPlata(importe)} agregada`)

        // Dejar el formulario listo para la próxima venta
        inputMonto.value = ""
        inputFecha.value = ""
        selectMedioPago.value = "efectivo"
        actualizarCampoFecha()
        actualizarACobrar()
        inputMonto.focus()
    } catch (error) {
        // Si falla, el formulario no se limpia, para poder reintentar
        console.error(error)
        if (token) {
            mostrarAviso("No se pudo guardar la venta. Revisá la conexión e intentá de nuevo.", true)
        }
    } finally {
        botonAgregar.disabled = false
    }
})

// Al abrir la página: si ya hay sesión, mostrar la app; si no, el login
if (token) {
    mostrarApp()
} else {
    mostrarLogin()
}