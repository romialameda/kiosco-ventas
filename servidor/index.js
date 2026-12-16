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

const CATEGORIAS = ["almacen", "cigarrillos"]
const MEDIOS_PAGO = ["efectivo", "qr", "transferencia", "debito", "credito"]

// Traer todas las ventas
app.get("/ventas", async function (req, res) {
    try {
        const resultado = await pool.query(`SELECT ${COLUMNAS} FROM ventas ORDER BY id`)
        res.json(resultado.rows)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: "No se pudieron traer las ventas" })
    }
})

// Guardar una venta nueva
app.post("/ventas", async function (req, res) {
    const v = req.body

    // Validar los datos antes de guardar
    if (typeof v.importe !== "number" || v.importe <= 0) {
        return res.status(400).json({ error: "El importe tiene que ser un número mayor a 0" })
    }
    if (!CATEGORIAS.includes(v.categoria)) {
        return res.status(400).json({ error: "Categoría inválida" })
    }
    if (!MEDIOS_PAGO.includes(v.medioPago)) {
        return res.status(400).json({ error: "Medio de pago inválido" })
    }

    try {
        const resultado = await pool.query(`
            INSERT INTO ventas (fecha, hora, importe, categoria, medio_pago, recargo, cobrado, comision, acreditado, fecha_acreditacion)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING ${COLUMNAS}
        `, [v.fecha, v.hora, v.importe, v.categoria, v.medioPago, v.recargo, v.cobrado, v.comision, v.acreditado, v.fechaAcreditacion || null])

        res.status(201).json(resultado.rows[0])
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: "No se pudo guardar la venta" })
    }
})

// Borrar una venta
app.delete("/ventas/:id", async function (req, res) {
    try {
        const id = Number(req.params.id)
        const resultado = await pool.query("DELETE FROM ventas WHERE id = $1", [id])

        if (resultado.rowCount === 0) {
            return res.status(404).json({ error: "Venta no encontrada" })
        }

        res.status(204).send()
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: "No se pudo borrar la venta" })
    }
})

app.listen(PUERTO, function () {
    console.log(`Servidor andando en http://localhost:${PUERTO}`)
})