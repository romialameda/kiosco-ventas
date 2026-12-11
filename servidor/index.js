const express = require("express")

const app = express()
const PUERTO = 3000

const ventas = [
    { id: 1, importe: 1500, categoria: "almacen", medioPago: "efectivo" },
    { id: 2, importe: 3000, categoria: "cigarrillos", medioPago: "qr" }
]

app.get("/ventas", function (req, res) {
    res.json(ventas)
})

app.get("/", function (req, res) {
    res.send("¡Hola! El servidor del kiosco funciona 🎉")
})

app.listen(PUERTO, function () {
    console.log(`Servidor andando en http://localhost:${PUERTO}`)
})