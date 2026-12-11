# Read Receipts

**English** · [Español](#español)

A Phoenix plugin that adds WhatsApp-style read receipts to Discord:

- ✓ sent · ✓✓ delivered · blue ✓✓ read, with the exact time
- **"Seen by…"** on your messages in servers, to see who read them
- A notification when someone reads your DM

It only works between people who have the plugin installed. For people without it, it can mark a message as read approximately (when they reply, react or start typing).

## Download

👉 **[Download read-receipts.js](https://github.com/crislegenxp-svg/read-receipts/releases/latest/download/read-receipts.js)**

## Installation

1. Download `read-receipts.js` using the link above.
2. Open Discord with Phoenix and go to the **plugins** section.
3. Add the `read-receipts.js` file (or paste the download link if your Phoenix version installs plugins from a URL).
4. Enable the plugin and accept the permissions it asks for: `gateway`, `discord` and `http`.

## Settings

| Setting | What it does |
|---|---|
| Share my read receipts | Shares when you read messages. If you turn it off, you won't see other people's either. |
| Ticks in the DM list | Shows the ticks next to each person in the DM list. |
| Estimated read for people without the plugin | Marks as read when they reply, react or start typing. |
| Notify me when my DM is read | Sends a notification when your DM is read. |
| Also notify in servers | Sends a notification when the first person reads your message in a server. |
| 'Read' section on profiles | Adds a "Read" section to each person's profile. |
| Clear local history | Deletes the history saved on your device. |

## Privacy

Reads are shared through a relay server: only the channel ID, the ID of the last message read, your user ID and your display name are sent. Message content is never sent. You can stop sharing at any time by turning off **Share my read receipts**.

---

# Español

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
