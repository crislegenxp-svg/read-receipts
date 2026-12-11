# Read Receipts

Plugin de Phoenix que añade a Discord confirmaciones de lectura al estilo de WhatsApp:

- ✓ enviado · ✓✓ entregado · ✓✓ azul leído, con la hora exacta
- **"Seen by…"** en tus mensajes de servidores, para ver quién los leyó
- Aviso cuando alguien lee tu DM

Solo funciona entre personas que tienen el plugin instalado. Para quien no lo tiene, puede marcar el mensaje como leído de forma aproximada (cuando responde, reacciona o empieza a escribir).

## Descarga

👉 **[Descargar read-receipts.js](https://github.com/crislegenxp-svg/read-receipts/releases/latest/download/read-receipts.js)**

## Instalación

1. Descarga `read-receipts.js` con el enlace de arriba.
2. Abre Discord con Phoenix y ve a la sección de **plugins**.
3. Añade el archivo `read-receipts.js` (o pega el enlace de descarga si tu versión de Phoenix instala plugins desde una URL).
4. Activa el plugin y acepta los permisos que pide: `gateway`, `discord` y `http`.

## Ajustes

| Ajuste | Qué hace |
|---|---|
| Share my read receipts | Comparte cuándo lees mensajes. Si lo desactivas, tampoco ves los de los demás. |
| Ticks in the DM list | Muestra los ticks junto a cada persona en la lista de DMs. |
| Estimated read for people without the plugin | Marca como leído si responden, reaccionan o escriben. |
| Notify me when my DM is read | Notificación cuando leen tu DM. |
| Also notify in servers | Notificación cuando el primero lee tu mensaje en un servidor. |
| 'Read' section on profiles | Sección "Read" en el perfil de cada persona. |
| Clear local history | Borra el historial guardado en tu equipo. |

## Privacidad

Las lecturas se comparten mediante un servidor intermedio (relay): solo se envía el ID del canal, el ID del último mensaje leído, tu ID de usuario y tu nombre visible. Nunca se envía el contenido de los mensajes. Puedes dejar de compartir en cualquier momento desactivando **Share my read receipts**.
