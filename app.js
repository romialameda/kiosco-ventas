// Elementos
const formulario = document.getElementById("form-venta")
const inputMonto = document.getElementById("monto")
const selectCategoria = document.getElementById("categoria")
const selectMedioPago = document.getElementById("medioPago")
const inputFecha = document.getElementById("fecha-acreditacion")
const listaVentas = document.getElementById("lista-ventas")
const listaTarjetas = document.getElementById("lista-tarjetas")
const listaQrTransferencias = document.getElementById("lista-qr-transferencias")
const textoTotal = document.getElementById("total")
const textoTotalAlmacen = document.getElementById("total-almacen")
const textoTotalCigarrillos = document.getElementById("total-cigarrillos")
const textoTotalEfectivo = document.getElementById("total-efectivo")
const textoTotalVirtual = document.getElementById("total-virtual")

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

// Datos
const ventas = JSON.parse(localStorage.getItem("ventas")) || []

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

function actualizarCampoFecha() {
    const esTarjeta = MEDIOS_TARJETA.includes(selectMedioPago.value)
    inputFecha.hidden = !esTarjeta
    inputFecha.required = esTarjeta
}

function guardarVentas() {
    localStorage.setItem("ventas", JSON.stringify(ventas))
}

function borrarVenta(id) {
    const venta = ventas.find(v => v.id === id)
    const confirmado = confirm(`¿Borrar la venta de $${venta.importe} (${venta.hora})?`)
    if (!confirmado) {
        return
    }

    const posicion = ventas.findIndex(v => v.id === id)
    ventas.splice(posicion, 1)
    guardarVentas()
    mostrarTodo()
}

function mostrarVenta(venta) {
    // Hoja de ventas: todas, con botón para borrar
    const itemVenta = document.createElement("li")
    itemVenta.textContent = `${venta.hora} - $${venta.importe} - ${venta.categoria} `

    const botonBorrar = document.createElement("button")
    botonBorrar.textContent = "Borrar"
    botonBorrar.addEventListener("click", function () {
        borrarVenta(venta.id)
    })
    itemVenta.appendChild(botonBorrar)
    listaVentas.appendChild(itemVenta)

    // Cuaderno de tarjetas: débito y crédito
    if (MEDIOS_TARJETA.includes(venta.medioPago)) {
        const item = document.createElement("li")
        item.textContent = `${venta.hora} - ${venta.medioPago} - $${venta.cobrado} - acredita: ${venta.fechaAcreditacion}`
        listaTarjetas.appendChild(item)
    }

    // Cuaderno de QR y transferencias
    if (MEDIOS_QR_TRANSFERENCIA.includes(venta.medioPago)) {
        const item = document.createElement("li")
        item.textContent = `${venta.hora} - ${venta.medioPago} - $${venta.importe}`
        listaQrTransferencias.appendChild(item)
    }
}

function actualizarTotales() {
    let total = 0
    let totalAlmacen = 0
    let totalCigarrillos = 0
    let totalEfectivo = 0
    let totalVirtual = 0

    for (const v of ventasDeHoy()) {
        total += v.importe

        if (v.categoria === "cigarrillos") {
            totalCigarrillos += v.importe
        } else {
            totalAlmacen += v.importe
        }

        if (v.medioPago === "efectivo") {
            totalEfectivo += v.importe
        } else {
            totalVirtual += v.importe
        }
    }

    textoTotal.textContent = `$${total}`
    textoTotalAlmacen.textContent = `Almacén: $${totalAlmacen}`
    textoTotalCigarrillos.textContent = `Cigarrillos: $${totalCigarrillos}`
    textoTotalEfectivo.textContent = `Efectivo: $${totalEfectivo}`
    textoTotalVirtual.textContent = `Virtual: $${totalVirtual}`
}

function mostrarTodo() {
    // Vaciar las listas y volver a dibujarlas desde cero
    listaVentas.innerHTML = ""
    listaTarjetas.innerHTML = ""
    listaQrTransferencias.innerHTML = ""

    for (const v of ventasDeHoy()) {
        mostrarVenta(v)
    }
    actualizarTotales()
}

// Eventos
selectMedioPago.addEventListener("change", actualizarCampoFecha)

formulario.addEventListener("submit", function (event) {
    event.preventDefault();

    const importe = Number(inputMonto.value)
    const categoria = selectCategoria.value
    const medioPago = selectMedioPago.value

    const porcentajeRecargo = RECARGOS[medioPago]
    const porcentajeComision = COMISIONES[medioPago]

    const recargo = Math.round(importe * porcentajeRecargo)
    const cobrado = importe + recargo
    const comision = cobrado * porcentajeComision

    const venta = {
        id: Date.now(),
        fecha: fechaDeHoy(),
        hora: horaActual(),
        importe,
        categoria,
        medioPago,
        recargo,
        cobrado,
        comision,
        fechaAcreditacion: inputFecha.value
    }

    ventas.push(venta)
    guardarVentas()
    mostrarTodo()

    // Dejar el formulario listo para la próxima venta
    inputMonto.value = ""
    inputFecha.value = ""
    selectMedioPago.value = "efectivo"
    actualizarCampoFecha()
    inputMonto.focus()
})

// Al abrir la página
mostrarTodo()