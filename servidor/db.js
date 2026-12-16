require("dotenv").config()
const { Pool, types } = require("pg")

// Que los NUMERIC lleguen como números y no como texto
types.setTypeParser(1700, valor => parseFloat(valor))
// Que las fechas lleguen como texto "2026-12-15"
types.setTypeParser(1082, valor => valor)

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

module.exports = pool