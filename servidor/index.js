const express = require("express")

const app = express()
const PUERTO = 3000

app.get("/", function (req, res) {
    res.send("¡Hola! El servidor del kiosco funciona 🎉")
})

app.listen(PUERTO, function () {
    console.log(`Servidor andando en http://localhost:${PUERTO}`)
})