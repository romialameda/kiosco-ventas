const express = require("express")

const app = express()
app.use(express.json())
const PUERTO = 3000

const ventas = [
    { id: 1, importe: 1500, categoria: "almacen", medioPago: "efectivo" },
    { id: 2, importe: 3000, categoria: "cigarrillos", medioPago: "qr" }
]

app.get("/ventas", function (req, res) {
    res.json(ventas)
})

app.post("/ventas", function (req, res) {
    const venta = req.body
    venta.id = Date.now()
    ventas.push(venta)
    res.status(201).json(venta)
})

app.delete("/ventas/:id", function (req, res) {
    const id = Number(req.params.id)
    const posicion = ventas.findIndex(v => v.id === id)

    if (posicion === -1) {
        return res.status(404).json({ error: "Venta no encontrada" })
    }

    ventas.splice(posicion, 1)
    res.status(204).send()
})

app.get("/", function (req, res) {
    res.send("¡Hola! El servidor del kiosco funciona 🎉")
})

app.listen(PUERTO, function () {
    console.log(`Servidor andando en http://localhost:${PUERTO}`)
})