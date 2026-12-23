-- Tablas de la base de datos del kiosco

CREATE TABLE ventas (
    id SERIAL PRIMARY KEY,
    fecha DATE NOT NULL,
    hora TEXT NOT NULL,
    importe NUMERIC(12, 2) NOT NULL,
    categoria TEXT NOT NULL,
    medio_pago TEXT NOT NULL,
    recargo NUMERIC(12, 2) NOT NULL DEFAULT 0,
    cobrado NUMERIC(12, 2) NOT NULL,
    comision NUMERIC(12, 2) NOT NULL DEFAULT 0,
    acreditado NUMERIC(12, 2) NOT NULL,
    fecha_acreditacion DATE
);

CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    usuario TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
);
