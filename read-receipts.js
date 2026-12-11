// @description WhatsApp-style read receipts for Discord: ✓ sent, ✓✓ delivered, blue ✓✓ read with the exact time, plus "Seen by…" on your messages in servers. Works between users who have this plugin (read positions are shared through a relay; you can turn sharing off in settings).
// @version 2.0.0
// @author Cris
// @permissions gateway discord http

const RELAY_URL = "https://visto-relay.visto-relay.workers.dev";
const RELAY_TOKEN = "c6319aa7a980eec3cbde84ddb99a415ccc85b9e5bb663eec7f1089bf58162f60";

// ---------- Settings ----------
const settings = phoenix.settings.define({
  share: {
    type: "switch",
    title: "Share my read receipts",
    description:
      "Lets others with the plugin see when you read their messages. If you turn it off, you won't see theirs either (like WhatsApp).",
    default: true,
    onChange: (v) => {
      if (!v) pending.clear();
      redrawAll();
    },
  },
  showTicks: {
    type: "switch",
    title: "Ticks in the DM list",
    description: "✓ sent · ✓✓ delivered · blue ✓✓ read, next to each person.",
    default: true,
    onChange: () => redrawAll(),
  },
  approx: {
    type: "switch",
    title: "Estimated read for people without the plugin",
    description: "Marks as read when they reply, react or start typing.",
    default: true,
    onChange: () => redrawAll(),
  },
  notifySeen: {
    type: "switch",
    title: "Notify me when my DM is read",
    default: true,
  },
  notifyServer: {
    type: "switch",
    title: "Also notify in servers (first reader of each message)",
    default: false,
  },
  showProfile: {
    type: "switch",
    title: "'Read' section on profiles",
    default: true,
  },
  clear: {
    type: "button",
    title: "Clear local history",
    onPress: () => {
      chats = {};
      persist();
      redrawAll();
      toast("Read Receipts: history cleared");
    },
  },
});

// ---------- Utilidades ----------
const relayOk = RELAY_URL.indexOf("CAMBIA-ESTO") === -1 && RELAY_TOKEN.indexOf("CAMBIA-ESTO") === -1;
const GREY = "#8696A0";
const BLUE = "#53BDEB";
const argb = (hex) => (0xff000000 | parseInt(hex.slice(1), 16)) >>> 0;
const isSnow = (s) => typeof s === "string" && /^[1-9][0-9]{14,19}$/.test(s);
const relayHeaders = (extra) => Object.assign({ authorization: "Bearer " + RELAY_TOKEN }, extra || {});
function cmp(a, b) {
  a = String(a);
  b = String(b);
  if (a.length !== b.length) return a.length < b.length ? -1 : 1;
  return a < b ? -1 : a > b ? 1 : 0;
}
const DAY = 86400000;
const snowTs = (id) => Math.floor(Number(id) / 4194304) + 1420070400000;
const pad = (n) => (n < 10 ? "0" : "") + n;
const hhmm = (ts) => {
  const d = new Date(ts);
  return pad(d.getHours()) + ":" + pad(d.getMinutes());
};
function when(ts) {
  const d = new Date(ts);
  const now = new Date();
  const y = new Date(now.getTime() - 86400000);
  const same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  if (same(d, now)) return "today " + hhmm(ts);
  if (same(d, y)) return "yesterday " + hhmm(ts);
  return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + " " + hhmm(ts);
}
function toast(t) {
  try {
    phoenix.ui.toast && phoenix.ui.toast(t);
  } catch (_) {}
}
function notify(title, body) {
  try {
    if (phoenix.ui.notify) phoenix.ui.notify({ title, body, accent: argb(BLUE) });
    else toast(title + " · " + body);
  } catch (_) {
    toast(title + " · " + body);
  }
}
const HOW = {
  real: "opened it",
  typing: "started typing",
  reply: "replied",
  reaction: "reacted",
};

// ---------- Iconos ----------
const CHECK1 = "M1 6.2L2.4 4.8L5.5 7.9L11.6 1.8L13 3.2L5.5 10.7Z";
const CHECK2 = "M8.4 8.8L9.8 7.4L10 7.6L16.1 1.5L17.5 2.9L10 10.4Z";
function tick(double, color) {
  const p = `<path fill="${color}" d="${CHECK1}"/>` + (double ? `<path fill="${color}" d="${CHECK2}"/>` : "");
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="12" viewBox="0 0 18 12">${p}</svg>`,
    color: argb(color),
  };
}
const ICONS = { sent: tick(false, GREY), delivered: tick(true, GREY), seen: tick(true, BLUE) };

// ---------- Estado ----------
// chats[channelId] = {
//   dm: bool, u: recipientId (DM), n: recipientName,
//   mine: lastMyMsgId, mineTs, theirsTs,
//   del: ts, seen: ts, how,                 (DM)
//   readers: { userId: { n, id, ts } },      (relay, cualquier canal)
// }
let chats = {};
let me = null;
let myName = null;
let alive = true;
const online = new Map();
const lookups = new Set();

try {
  const s = phoenix.storage.get("chats");
  if (s && typeof s === "object") chats = s;
} catch (_) {}

let dirty = false;
function persist() {
  try {
    const ids = Object.keys(chats);
    const cutoff = Date.now() - 14 * DAY;
    for (const id of ids) {
      const r = chats[id].readers;
      if (!r) continue;
      const us = Object.keys(r).filter((u) => r[u].ts >= cutoff);
      us.sort((a, b) => r[b].ts - r[a].ts);
      const keep = {};
      for (const u of us.slice(0, 200)) keep[u] = r[u];
      chats[id].readers = keep;
    }
    if (ids.length > 300) {
      ids.sort((a, b) => (chats[b].mineTs || 0) - (chats[a].mineTs || 0));
      for (const id of ids.slice(300)) delete chats[id];
    }
    phoenix.storage.set("chats", chats);
    dirty = false;
  } catch (e) {
    phoenix.log.error("Read Receipts: could not save", e);
  }
}
const markDirty = () => (dirty = true);

function chatByUser(userId) {
  let best = null;
  for (const id in chats) {
    const c = chats[id];
    if (c.dm && c.u === userId && (!best || (c.mineTs || 0) > (best.mineTs || 0))) best = c;
  }
  return best;
}

function stateOf(c) {
  if (!c || !c.mine) return null;
  if (c.theirsTs && c.theirsTs > c.mineTs) return null;
  return rawState(c);
}
function rawState(c) {
  if (!c || !c.mine) return null;
  if (c.seen && ((c.how === "real" && settings.share) || (c.how !== "real" && settings.approx))) return "seen";
  if (c.del) return "delivered";
  return "sent";
}

// ---------- UI ----------
const removers = [];
const redrawAll = () => removers.forEach((r) => r && r.update && r.update());
const redrawUser = (id) => id && removers.forEach((r) => r && r.update && r.update(id));

if (phoenix.ui.addMemberDecoration) {
  removers.push(
    phoenix.ui.addMemberDecoration({
      priority: 5,
      render: ({ userId }) => {
        if (!settings.showTicks || userId == null) return null;
        const st = stateOf(chatByUser(String(userId)));
        return st ? { icons: [ICONS[st]] } : null;
      },
    })
  );
}

if (phoenix.ui.addProfileSection) {
  removers.push(
    phoenix.ui.addProfileSection({
      title: "Read",
      priority: 50,
      render: (ctx) => {
        if (!settings.showProfile || !ctx || !ctx.userId) return null;
        const c = chatByUser(String(ctx.userId));
        if (!c || !c.mine) return null;
        let s = "Your last message: " + when(c.mineTs);
        const st = rawState(c);
        if (st === "seen") s += "\n✓✓ Read " + when(c.seen) + " (" + (HOW[c.how] || "") + ")";
        else if (st === "delivered") s += "\n✓✓ Delivered, not read yet";
        else s += "\n✓ Sent, not read yet";
        return s;
      },
    })
  );
}
if (phoenix.ui.addMessageAction) {
  removers.push(
    phoenix.ui.addMessageAction({
      label: "Seen by…",
      priority: 40,
      visible: (ctx) => {
        if (!ctx || !ctx.messageId || !ctx.channelId) return false;
        const meId = me || ctx.currentUserId;
        const a = ctx.message && ctx.message.author;
        return !!(a && meId && String(a.id) === String(meId));
      },
      onPress: (ctx) => {
        showSeenBy(String(ctx.channelId), String(ctx.messageId));
      },
    })
  );
}

async function showSeenBy(channelId, messageId) {
  let lines = [];
  let note = "";
  const found = {}; // userId -> {n, id, ts}
  const c = chats[channelId];
  if (!relayOk) note = "Relay not configured.";
  else if (!settings.share) note = "Turn on 'Share my read receipts' to see who read it.";
  else {
    if (c && c.readers) for (const u in c.readers) found[u] = c.readers[u];
    try {
      const reads = await pollChannels([channelId], messageId);
      for (const r of reads) {
        if (r.channel_id !== channelId || !isSnow(r.user_id)) continue;
        const prev = found[r.user_id];
        if (!prev || cmp(r.last_read_id, prev.id) > 0)
          found[r.user_id] = { n: r.name || (prev && prev.n) || "", id: r.last_read_id, ts: Number(r.ts) || Date.now() };
      }
    } catch (e) {
      note = "Could not reach the server.";
    }
  }
  const list = Object.keys(found)
    .filter((u) => u !== me && cmp(found[u].id, messageId) >= 0)
    .map((u) => found[u])
    .sort((a, b) => a.ts - b.ts);
  for (const r of list) lines.push("✓✓ " + (r.n || "Someone") + "  ·  " + when(r.ts));
  if (c && c.dm && c.seen && c.how !== "real" && settings.approx && c.mine === messageId)
    lines.push("≈ " + (c.n || "Someone") + "  ·  " + when(c.seen) + " (" + HOW[c.how] + ")");
  const sent = "Sent " + when(snowTs(messageId));
  let text = sent + "\n\n" + (lines.length ? lines.join("\n") : "Nobody with the plugin has read it yet.");
  text += "\n\nOnly people with the plugin are shown.";
  if (note) text += "\n⚠ " + note;
  try {
    if (phoenix.ui.showSheet) await phoenix.ui.showSheet({ title: "Seen by", text });
    else toast(text);
  } catch (_) {
    toast(text);
  }
}

// ---------- Lado lector: publicar mis lecturas ----------
const pending = new Map();
const lastSent = new Map(); // channelId -> messageId ya publicado

function queueRead(channelId, messageId) {
  if (!settings.share || !relayOk || !isSnow(channelId) || !isSnow(messageId)) return;
  const prev = pending.get(channelId) || lastSent.get(channelId);
  if (prev && cmp(messageId, prev) <= 0) return;
  pending.set(channelId, messageId);
}

let flushing = false;
async function flushReads() {
  if (!settings.share) {
    pending.clear();
    return;
  }
  if (flushing || !pending.size || !me) return;
  flushing = true;
  try {
    const batch = Array.from(pending.entries()).slice(0, 10);
    for (const [ch, msg] of batch) {
      pending.delete(ch);
      const requeue = () => {
        if (!pending.has(ch)) pending.set(ch, msg);
      };
      try {
        const res = await phoenix.fetch(RELAY_URL + "/read", {
          method: "POST",
          headers: relayHeaders({ "content-type": "application/json" }),
          body: JSON.stringify({ channel_id: ch, message_id: msg, user_id: me, name: myName || "" }),
        });
        if (res.ok) lastSent.set(ch, msg);
        else {
          phoenix.log.warn("Read Receipts: relay returned " + res.status);
          if (res.status >= 500 || res.status === 429) {
            requeue();
            break;
          }
        }
      } catch (e) {
        phoenix.log.warn("Read Receipts: could not publish read", e);
        requeue();
        break;
      }
    }
  } finally {
    flushing = false;
  }
}

if (phoenix.discord && phoenix.discord.onRequest) {
  // POST /channels/{c}/messages/{m}/ack  → solo observar, nunca modificar.
  removers.push(
    phoenix.discord.onRequest({ method: "POST", pathSuffix: "/ack" }, (req) => {
      try {
        const m = /channels\/([0-9]+)\/messages\/([0-9]+)\/ack$/.exec(req.path || "");
        if (!m) return undefined;
        const b = req.json ? req.json() : null;
        if (b && b.manual === true) return undefined; // "mark as unread"
        queueRead(m[1], m[2]);
      } catch (_) {}
      return undefined;
    })
  );
}

// ---------- Lado autor: consultar el relay ----------
function watchList() {
  const now = Date.now();
  const out = [];
  for (const id in chats) {
    const c = chats[id];
    if (!c.mine) continue;
    const age = now - c.mineTs;
    if (c.dm) {
      if (age > DAY) continue;
      if (c.seen && c.how === "real") continue; // ya visto de verdad
      if (c.theirsTs && c.theirsTs > c.mineTs) continue;
    } else if (age > 2 * 3600000) continue; // en servidores: 2 horas
    out.push({ id, age });
  }
  out.sort((a, b) => a.age - b.age);
  return out;
}

async function pollChannels(ids, sinceId) {
  if (!ids.length) return;
  let url = RELAY_URL + "/reads?channel_id=" + ids.join(",");
  if (sinceId) url += "&since_id=" + sinceId;
  const res = await phoenix.fetch(url, { headers: relayHeaders() });
  if (!res.ok) throw new Error("relay " + res.status);
  const data = res.json();
  const reads = data && Array.isArray(data.reads) ? data.reads : [];
  for (const r of reads) applyRead(r);
  return reads;
}

function applyRead(r) {
  if (!r || !isSnow(r.channel_id) || !isSnow(r.user_id) || !isSnow(r.last_read_id)) return;
  if (r.user_id === me) return;
  const c = chats[r.channel_id];
  if (!c) return;
  c.readers = c.readers || {};
  const prev = c.readers[r.user_id];
  const ts = Number(r.ts) || Date.now();
  if (!prev || cmp(r.last_read_id, prev.id) > 0) {
    c.readers[r.user_id] = { n: r.name || (prev && prev.n) || "", id: r.last_read_id, ts };
    markDirty();
  }
  if (!c.mine || cmp(r.last_read_id, c.mine) < 0) return;

  if (c.dm) {
    if (c.u && c.u !== r.user_id) return;
    if (!(c.seen && c.how === "real")) {
      c.seen = Math.max(ts, c.mineTs);
      c.how = "real";
      c.del = c.del || c.seen;
      markDirty();
      redrawUser(c.u);
      if (settings.notifySeen && c.notified !== c.mine) {
        c.notified = c.mine;
        notify("✓✓ " + (c.n || r.name || "Someone") + " read your message", hhmm(c.seen));
      }
    }
  } else if (settings.notifyServer && c.notified !== c.mine) {
    c.notified = c.mine;
    notify("✓✓ " + (r.name || "Someone") + " read your message", hhmm(ts));
  }
}

async function pollLoop() {
  let wait = 20000;
  while (alive) {
    await phoenix.sleep(wait);
    if (!alive) break;
    const list = settings.share && relayOk && me ? watchList() : [];
    if (!list.length) {
      wait = 30000;
      if (dirty) persist();
      continue;
    }
    try {
      await pollChannels(list.slice(0, 25).map((x) => x.id));
      const age = list[0].age;
      wait = age < 120000 ? 15000 : age < 600000 ? 30000 : age < 3600000 ? 60000 : 180000;
    } catch (e) {
      wait = Math.min(wait * 2, 600000); // backoff si el relay falla
      phoenix.log.warn("Read Receipts: relay poll failed", e);
    }
    if (dirty) persist();
  }
}
async function readLoop() {
  while (alive) {
    await phoenix.sleep(3000);
    if (!alive) break;
    try {
      await flushReads();
    } catch (_) {}
  }
}

// ---------- Visto aproximado + seguimiento de mis mensajes ----------
const isOn = (s) => s && s !== "offline" && s !== "invisible";

function approxSeen(c, ts, how) {
  // margen de 1,5 s: typingStart viene en segundos enteros y los relojes no cuadran exacto
  if (!c || !c.dm || !c.mine || c.seen || ts + 1500 < c.mineTs) return;
  ts = Math.max(ts, c.mineTs);
  c.seen = ts;
  c.how = how;
  c.del = c.del || ts;
  markDirty();
  redrawUser(c.u);
  if (settings.approx && settings.notifySeen && c.notified !== c.mine) {
    c.notified = c.mine;
    notify("✓✓ " + (c.n || "Someone") + " read your message", hhmm(ts) + " · " + HOW[how]);
  }
}

function markDelivered(c) {
  if (!c || !c.dm || !c.mine || c.del || c.seen) return;
  c.del = Date.now();
  markDirty();
  redrawUser(c.u);
}

async function lookupRecipient(channelId) {
  if (lookups.has(channelId) || !phoenix.discord || !phoenix.discord.get) return;
  lookups.add(channelId);
  try {
    const res = await phoenix.discord.get("/channels/" + channelId);
    const ch = res && res.ok ? res.json() : null;
    const c = chats[channelId];
    if (!c || !ch) return;
    if (ch.type !== 1 || !Array.isArray(ch.recipients) || !ch.recipients[0]) {
      // no es un DM 1:1 (grupo o canal de servidor)
      c.dm = false;
      delete c.u;
      markDirty();
      return;
    }
    c.dm = true;
    c.u = String(ch.recipients[0].id);
    c.n = ch.recipients[0].global_name || ch.recipients[0].username || c.n;
    if (isOn(online.get(c.u))) markDelivered(c);
    markDirty();
    redrawUser(c.u);
  } catch (e) {
    phoenix.log.warn("Read Receipts: could not read channel", e);
  } finally {
    lookups.delete(channelId);
  }
}

function listen(key, fn) {
  const s = phoenix.gateway[key];
  if (!s) return phoenix.log.info("Read Receipts: this Phoenix build has no event " + key);
  phoenix.on(s, (raw) => {
    try {
      fn(typeof raw === "string" ? JSON.parse(raw) : raw);
    } catch (e) {
      phoenix.log.error("Read Receipts: error in " + key, e);
    }
  });
}

listen("ready", (p) => {
  if (p && p.user && p.user.id) {
    me = String(p.user.id);
    myName = p.user.global_name || p.user.username || myName;
  }
});

listen("messageCreate", (m) => {
  if (!m || !m.channel_id || !m.author || !me) return;
  const ch = String(m.channel_id);
  const author = String(m.author.id);
  if (!m.guild_id && m.channel_type !== undefined && m.channel_type !== 1) return; // grupos
  // sin guild_id = DM (si channel_type no viene, lookupRecipient lo confirma)
  const dm = !m.guild_id;
  const ts = Date.parse(m.timestamp) || snowTs(m.id);
  let c = chats[ch];

  if (author === me) {
    c = chats[ch] = c || {};
    c.dm = dm;
    c.mine = String(m.id);
    c.mineTs = ts;
    c.seen = 0;
    c.how = null;
    c.del = dm && c.u && isOn(online.get(c.u)) ? ts : 0;
    if (dm && (!c.u || m.channel_type === undefined) && !c.checked) {
      c.checked = 1;
      lookupRecipient(ch);
    }
    markDirty();
    redrawUser(c.u);
    return;
  }

  if (!dm) {
    if (c) c.theirsTs = ts;
    return;
  }
  c = chats[ch] = c || { dm: true };
  c.dm = true;
  c.u = author;
  c.n = m.author.global_name || m.author.username || c.n;
  approxSeen(c, ts, "reply");
  c.theirsTs = ts;
  markDirty();
  redrawUser(author);
});

listen("typingStart", (t) => {
  if (!t || t.guild_id || !t.channel_id || !t.user_id) return;
  const c = chats[String(t.channel_id)];
  const uid = String(t.user_id);
  if (!c || !c.dm || uid === me || (c.u && c.u !== uid)) return;
  approxSeen(c, t.timestamp ? Number(t.timestamp) * 1000 : Date.now(), "typing");
});

listen("messageReactionAdd", (r) => {
  if (!r || r.guild_id || !r.channel_id || !r.user_id) return;
  const c = chats[String(r.channel_id)];
  const uid = String(r.user_id);
  if (!c || !c.dm || uid === me || (c.u && c.u !== uid)) return;
  if (c.mine && r.message_id && cmp(String(r.message_id), c.mine) < 0) return;
  approxSeen(c, Date.now(), "reaction");
});

listen("presenceUpdate", (p) => {
  if (!p || !p.user || !p.user.id) return;
  const id = String(p.user.id);
  online.set(id, p.status);
  if (!isOn(p.status)) return;
  for (const ch in chats) if (chats[ch].u === id) markDelivered(chats[ch]);
});

// ---------- Arranque ----------
(async () => {
  try {
    const u = phoenix.discord && phoenix.discord.me ? await phoenix.discord.me() : null;
    if (u && u.id) {
      me = me || String(u.id);
      myName = myName || u.global_name || u.username || null;
    }
  } catch (_) {}
  if (!relayOk) phoenix.log.warn("Read Receipts: relay not configured.");
  readLoop();
  pollLoop();
})();

phoenix.onUnload(() => {
  alive = false;
  persist();
  online.clear();
});
