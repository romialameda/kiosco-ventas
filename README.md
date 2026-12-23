# Kiosco Ventas 🧾📱

App web full stack para digitalizar el registro de ventas de un kiosco que trabajaba todo en papel.

👉 **App en producción:** https://romialameda.github.io/kiosco-ventas
_(requiere usuario y contraseña: la usa el kiosco con datos reales)_

<p align="center">
  <img src="capturas/cobro.png" alt="Cálculo del cobro con recargo para el posnet" width="300">
  <img src="capturas/totales.png" alt="Cierre del día con los totales" width="300">
</p>

## El problema

En el kiosco de mi familia, donde trabajé atendiendo, todo se anotaba a mano:

- Una **hoja de ventas**, separada en almacén y cigarrillos
- Un **cuaderno de tarjetas**, con lo cobrado, lo que acredita el posnet y la fecha
- Un **cuaderno de QR y transferencias**

Cada venta con tarjeta se anotaba dos veces, el recargo se calculaba con calculadora y a la noche se sumaba todo a mano.

## Qué hace

- ✅ **Cada venta se carga una sola vez** y aparece en el registro que corresponde, igual que en papel
- ✅ **Calcula cuánto cobrar en el posnet** con el recargo de débito o crédito, mientras se escribe el monto
- ✅ **Calcula lo que acredita el posnet** según su comisión real
- ✅ **Cierre del día automático:** total separado en almacén y cigarrillos, y en efectivo, virtual y tarjetas
- ✅ **Datos en la nube:** las ventas se guardan en una base de datos y se ven desde cualquier dispositivo
- ✅ **Login** con usuario y contraseña
- ✅ **Manejo de errores:** avisa si no hay conexión y no pierde lo que se estaba cargando
- ✅ Diseño pensado para el **celular** y para usuarios de todas las edades

## Arquitectura

```
Frontend (GitHub Pages)  ──fetch / JSON──▶  API REST (Render)  ──SQL──▶  PostgreSQL (Neon)
HTML, CSS, JavaScript                        Node.js + Express            Base de datos en la nube
```

- El **frontend** nunca accede a la base de datos directamente: todo pasa por la API, que guarda las credenciales de forma segura.
- La **API** valida los datos, protege las rutas con un token y usa consultas SQL parametrizadas.

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Frontend | HTML, CSS, JavaScript (sin frameworks) |
| Backend | Node.js, Express |
| Base de datos | PostgreSQL (Neon) |
| Autenticación | bcrypt (contraseñas hasheadas) y JWT (tokens) |
| Deploy | GitHub Pages (frontend) y Render (backend) |

## API

| Método | Ruta | Qué hace | Requiere login |
|---|---|---|---|
| `POST` | `/login` | Inicia sesión y devuelve un token | No |
| `GET` | `/ventas` | Devuelve todas las ventas | Sí |
| `POST` | `/ventas` | Crea una venta | Sí |
| `DELETE` | `/ventas/:id` | Borra una venta | Sí |

Las rutas protegidas esperan el encabezado `Authorization: Bearer <token>`.

## Seguridad

- Las **contraseñas se guardan hasheadas** con bcrypt, nunca en texto plano.
- La sesión usa un **token JWT firmado**, que vence a los 30 días.
- Las consultas usan **parámetros** (`$1, $2...`) para evitar inyección SQL.
- Los **secretos** (conexión a la base de datos y clave de los tokens) van en variables de entorno, nunca en el repositorio.
- **CORS** limitado: solo la app publicada puede usar la API.

## Decisiones de diseño

- **Empecé con un MVP** que guardaba todo en el navegador (`localStorage`), lo probé en el kiosco y después lo evolucioné a una app con backend y base de datos.
- **No registra cada producto**, solo el importe. Con fila en el mostrador, si la app es más lenta que el cuaderno, nadie la usa.
- **Recargo y comisión van por separado:** el recargo lo paga el cliente con tarjeta, y la comisión la absorbe el kiosco.
- **Las listas imitan los cuadernos en papel**, para que sea fácil de adoptar.
- **Las ventas más nuevas aparecen primero** y las listas se pueden plegar. Lo cambié después de la primera prueba en el kiosco, por un comentario de quien la usa.

## Cómo correrla en tu compu

**Requisitos:** Node.js y una base de datos PostgreSQL (por ejemplo, un proyecto gratis en Neon).

1. Cloná el repo:
   ```
   git clone https://github.com/romialameda/kiosco-ventas.git
   cd kiosco-ventas/servidor
   npm install
   ```
2. Creá las tablas con el archivo [`servidor/esquema.sql`](servidor/esquema.sql).
3. Copiá `.env.example` como `.env` y completá tus datos.
4. Creá un usuario:
   ```
   node crearUsuario.js <usuario> <contraseña>
   ```
5. Prendé el servidor:
   ```
   npm start
   ```
6. Abrí `index.html` con Live Server (o cualquier servidor local) e iniciá sesión.

## Próximos pasos

- [ ] Ver días anteriores
- [ ] Sección "por acreditar", para saber qué plata de tarjetas entra y cuándo
- [ ] Mensaje de "conectando" mientras el servidor se activa
- [ ] Que funcione sin internet (PWA)

## Autora

Romina, estudiante de Ingeniería en Sistemas en la UTN FRC.
