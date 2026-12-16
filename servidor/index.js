const express = require("express")
const cors = require("cors")
const pool = require("./db")

const app = express()
const PUERTO = 3000

app.use(express.json())
app.use(cors())

// Columnas que devolvemos, con los nombres que espera la app
const COLUMNAS = `
    id, fecha, hora, importe, categoria,
    medio_pago AS "medioPago",
    recargo, cobrado, comision, acreditado,
    fecha_acreditacion AS "fechaAcreditacion"
`

app.get("/", function (req, res) {
    res.send("¡Hola! El servidor del kiosco funciona 🎉")
})

// Traer todas las ventas
app.get("/ventas", async function (req, res) {
    const resultado = await pool.query(`SELECT ${COLUMNAS} FROM ventas ORDER BY id`)
    res.json(resultado.rows)
})

// Guardar una venta nueva
app.post("/ventas", async function (req, res) {
    const v = req.body

    const resultado = await pool.query(`
        INSERT INTO ventas (fecha, hora, importe, categoria, medio_pago, recargo, cobrado, comision, acreditado, fecha_acreditacion)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING ${COLUMNAS}
    `, [v.fecha, v.hora, v.importe, v.categoria, v.medioPago, v.recargo, v.cobrado, v.comision, v.acreditado, v.fechaAcreditacion || null])

    res.status(201).json(resultado.rows[0])
})

// Borrar una venta
app.delete("/ventas/:id", async function (req, res) {
    const id = Number(req.params.id)
    const resultado = await pool.query("DELETE FROM ventas WHERE id = $1", [id])

    if (resultado.rowCount === 0) {
        return res.status(404).json({ error: "Venta no encontrada" })
    }

    res.status(204).send()
})

app.listen(PUERTO, function () {
    console.log(`Servidor andando en http://localhost:${PUERTO}`)
})