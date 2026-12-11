# Read Receipts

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
