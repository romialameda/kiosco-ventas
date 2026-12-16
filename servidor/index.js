const express = require("express")
const cors = require("cors")
const pool = require("./db")

const app = express()
app.use(express.json())
app.use(cors())
const PUERTO = 3000

const ventas = []

app.get("/ventas", async function (req, res) {
    const resultado = await pool.query(`
        SELECT id, fecha, hora, importe, categoria,
               medio_pago AS "medioPago",
               recargo, cobrado, comision, acreditado,
               fecha_acreditacion AS "fechaAcreditacion"
        FROM ventas
        ORDER BY id
    `)
    res.json(resultado.rows)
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