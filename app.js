//Elementos
const inputMonto = document.getElementById("monto")
const selectCategoria = document.getElementById("categoria")
const selectMedioPago = document.getElementById("medioPago")
const formulario = document.getElementById("form-venta")
const ventas = []
const listaVentas = document.getElementById("lista-ventas")


const RECARGOS = {
  efectivo: 0,
  qr: 0,
  debito: 0.03,
  credito: 0.10
};

const COMISIONES = {
    efectivo: 0,
    qr: 0.0145,
    debito: 0,
    credito: 0
};


formulario.addEventListener("submit", function(event){
    event.preventDefault();
    
    const importe = Number(inputMonto.value)
    
    const categoria = selectCategoria.value

    const medioPago = selectMedioPago.value

    const porcentajeRecargo = RECARGOS[medioPago]

    const porcentajeComision = COMISIONES[medioPago]

    const venta = {
        importe,
        categoria,
        medioPago,
        recargo: porcentajeRecargo * importe,
        comision: porcentajeComision * importe
    }

    console.log(venta)
    ventas.push(venta)

    const item = document.createElement("li")
    item.textContent = `$${importe} - ${categoria} - ${medioPago}`
    listaVentas.appendChild(item)

})