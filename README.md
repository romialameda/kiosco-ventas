# Kiosco Ventas 🧾📱

App web para digitalizar el registro de ventas de un kiosco que trabajaba todo en papel.

👉 **Probala acá:** https://romialameda.github.io/kiosco-ventas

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
- ✅ **Guarda los datos en el celu**, así no se pierden si se cierra la página
- ✅ Permite **borrar ventas** cargadas por error
- ✅ Diseño pensado para el **celular** y para usuarios de todas las edades

## Tecnologías

- HTML
- CSS
- JavaScript (sin frameworks)
- `localStorage` para guardar los datos
- GitHub Pages para publicarla

## Cómo funciona por dentro

La app sigue siempre el mismo patrón: **cambiar los datos → guardar → dibujar la pantalla**.

1. Todas las ventas viven en un array `ventas`, y cada venta es un objeto con su importe, categoría, medio de pago, recargo, comisión, etc.
2. Cada vez que se agrega o borra una venta, el array se guarda en `localStorage`.
3. La función `mostrarTodo()` vuelve a armar las listas y los totales a partir del array.

Los porcentajes de recargo y comisión están en un solo lugar del código (`RECARGOS` y `COMISIONES`), así que si cambian, se modifica una sola línea.

## Decisiones de diseño

- **Es un MVP.** Empecé por lo que más se repite todos los días: registrar ventas y hacer el cierre.
- **No registra cada producto**, solo el importe. Con fila en el mostrador, si la app es más lenta que el cuaderno, nadie la usa.
- **Recargo y comisión van por separado:** el recargo lo paga el cliente con tarjeta, y la comisión la absorbe el kiosco. Mezclarlos daba totales incorrectos.
- **Las listas imitan los cuadernos en papel**, para que sea fácil de adoptar.
- **Las ventas más nuevas aparecen primero** y las listas se pueden plegar. Lo cambié después de la primera prueba en el kiosco, por un comentario de quien la usa.

## Cómo usarla en tu compu

1. Cloná el repo: `git clone https://github.com/romialameda/kiosco-ventas.git`
2. Abrí `index.html` en el navegador

No necesita instalar nada.

## Próximos pasos

- [ ] Ver días anteriores
- [ ] Sección "por acreditar", para saber qué plata de tarjetas entra y cuándo
- [ ] Exportar un backup de las ventas
- [ ] Que funcione sin internet (PWA)
- [ ] Base de datos en la nube, para usarla desde varios dispositivos

## Autora

Romina, estudiante de Ingeniería en Sistemas en la UTN FRC.
