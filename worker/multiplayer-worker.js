export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/multiplayer")) {
      return new Response("Blockbound multiplayer relay", { status: 200 });
    }
    const room = String(url.searchParams.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    if (!room || room.length < 4) return new Response("Missing room code", { status: 400 });
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }
    const id = env.BLOCKBOUND_ROOMS.idFromName(room);
    return env.BLOCKBOUND_ROOMS.get(id).fetch(request);
  }
};

const MAX_MESSAGE_BYTES = 256 * 1024;
const PLAYER_MIN_GAP_MS = 45;
const SOCKET_BACKPRESSURE_BYTES = 512 * 1024;

export class BlockboundRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.sessions = new Map();
    this.hostId = "";
  }

  async fetch(request) {
    const url = new URL(request.url);
    const room = String(url.searchParams.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    server.accept();

    const session = {
      id: "",
      room,
      socket: server,
      profile: null,
      host: false,
      player: null,
      joinedAt: Date.now(),
      lastPlayerAt: 0,
      lastSeen: Date.now()
    };

    const send = (socket, data) => {
      try {
        socket.send(JSON.stringify(data));
      } catch (e) {}
    };

    const sendTo = (id, data) => {
      const peer = this.sessions.get(id);
      if (!peer) return false;
      try {
        peer.socket.send(JSON.stringify(data));
        return true;
      } catch (e) {
        return false;
      }
    };

    const broadcast = (data, exceptId) => {
      const text = JSON.stringify(data);
      for (const [id, peer] of this.sessions) {
        if (id === exceptId) continue;
        if (data.targetClientId && id !== data.targetClientId) continue;
        try {
          if (peer.socket.bufferedAmount > SOCKET_BACKPRESSURE_BYTES && data.type === "player") continue;
          peer.socket.send(text);
        } catch (e) {}
      }
    };

    const removeSession = () => {
      const id = session.id;
      if (id && this.sessions.get(id) === session) this.sessions.delete(id);
      if (id) broadcast({ type: "leave", clientId: id, room }, id);
      if (id && this.hostId === id) {
        this.hostId = "";
        const next = this.sessions.keys().next();
        const nextHost = next.done ? "" : next.value;
        this.hostId = nextHost;
        if (nextHost && this.sessions.has(nextHost)) {
          this.sessions.get(nextHost).host = true;
          broadcast({ type: "hostChanged", hostId: this.hostId, room }, "");
          sendTo(nextHost, { type: "requestSnapshot", room, clientId: nextHost });
        }
      }
    };

    server.addEventListener("message", event => {
      const rawText = typeof event.data === "string" ? event.data : "";
      if (!rawText || rawText.length > MAX_MESSAGE_BYTES) return;
      let msg;
      try {
        msg = JSON.parse(rawText);
      } catch (e) {
        return;
      }
      if (!msg || typeof msg !== "object") return;
      const clientId = String(msg.clientId || session.id || "").slice(0, 80);
      if (!clientId) return;
      msg.room = room;
      msg.clientId = clientId;

      if (!session.id) {
        const existing = this.sessions.get(clientId);
        if (existing && existing !== session) {
          try { existing.socket.close(4001, "replaced"); } catch (e) {}
          this.sessions.delete(clientId);
        }
        session.id = clientId;
        this.sessions.set(clientId, session);
      }
      session.lastSeen = Date.now();
      if (msg.profile) session.profile = msg.profile;

      if (msg.type === "hello") {
        const currentHost = this.hostId && this.sessions.has(this.hostId) ? this.hostId : "";
        if (!currentHost || currentHost === clientId || (msg.host && !currentHost)) {
          this.hostId = clientId;
          session.host = true;
        } else {
          session.host = false;
        }
        send(server, { type: "welcome", room, clientId, hostId: this.hostId, peers: this.sessions.size });
        for (const [id, peer] of this.sessions) {
          if (id === clientId || !peer.profile) continue;
          send(server, {
            type: "hello",
            room,
            clientId: id,
            hostId: this.hostId,
            profile: peer.profile,
            player: peer.player || null,
            sentAt: Date.now()
          });
        }
        broadcast(Object.assign({}, msg, { hostId: this.hostId }), clientId);
        if (clientId !== this.hostId && this.hostId) {
          sendTo(this.hostId, { type: "requestSnapshot", room, clientId, sentAt: Date.now() });
        }
        return;
      }

      if (msg.type === "player") {
        const now = Date.now();
        if (now - session.lastPlayerAt < PLAYER_MIN_GAP_MS) return;
        session.lastPlayerAt = now;
        session.player = msg.player || session.player;
        broadcast(msg, clientId);
        return;
      }

      if (msg.type === "worldSnapshot" || msg.type === "worldSnapshotStart" || msg.type === "worldSnapshotChunk" || msg.type === "worldSnapshotEnd") {
        if (this.hostId && clientId !== this.hostId) return;
        broadcast(msg, clientId);
        return;
      }

      if (msg.type === "requestSnapshot") {
        if (this.hostId) sendTo(this.hostId, Object.assign({}, msg, { clientId, room, sentAt: Date.now() }));
        return;
      }

      if (msg.type === "leave") {
        removeSession();
        return;
      }

      broadcast(msg, clientId);
    });

    server.addEventListener("close", removeSession);
    server.addEventListener("error", removeSession);
    return new Response(null, { status: 101, webSocket: client });
  }
}
