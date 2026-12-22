const bcrypt = require("bcryptjs")
const pool = require("./db")

async function crearUsuario() {
    const [usuario, password] = process.argv.slice(2)

    if (!usuario || !password) {
        console.log("Uso: node crearUsuario.js <usuario> <contraseña>")
        process.exit(1)
    }

    const hash = await bcrypt.hash(password, 10)

    await pool.query(
        "INSERT INTO usuarios (usuario, password_hash) VALUES ($1, $2)",
        [usuario, hash]
    )

    console.log(`Usuario "${usuario}" creado`)
    await pool.end()
}

crearUsuario().catch(function (error) {
    console.error("Error:", error.message)
    process.exit(1)
})