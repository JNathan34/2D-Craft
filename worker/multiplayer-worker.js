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

export class BlockboundRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.sessions = new Map();
    this.latestSnapshot = null;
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
      joinedAt: Date.now()
    };

    const send = (socket, data) => {
      try {
        socket.send(JSON.stringify(data));
      } catch (e) {}
    };

    const broadcast = (data, exceptId) => {
      const text = JSON.stringify(data);
      for (const [id, peer] of this.sessions) {
        if (id === exceptId) continue;
        try {
          peer.socket.send(text);
        } catch (e) {}
      }
    };

    const removeSession = () => {
      const id = session.id;
      if (id && this.sessions.get(id) === session) this.sessions.delete(id);
      if (id) broadcast({ type: "leave", clientId: id, room }, id);
      if (id && this.hostId === id) {
        const next = this.sessions.keys().next();
        this.hostId = next.done ? "" : next.value;
        if (this.hostId && this.sessions.has(this.hostId)) {
          this.sessions.get(this.hostId).host = true;
          broadcast({ type: "hostChanged", hostId: this.hostId, room }, "");
        }
      }
    };

    server.addEventListener("message", event => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch (e) {
        return;
      }
      if (!msg || typeof msg !== "object") return;
      const clientId = String(msg.clientId || session.id || "").slice(0, 80);
      if (!clientId) return;
      msg.room = room;
      msg.clientId = clientId;

      if (!session.id) {
        session.id = clientId;
        this.sessions.set(clientId, session);
      }
      if (msg.profile) session.profile = msg.profile;

      if (msg.type === "hello") {
        if (msg.host || !this.hostId) {
          this.hostId = clientId;
          session.host = true;
        }
        send(server, { type: "welcome", room, clientId, hostId: this.hostId, peers: this.sessions.size });
        broadcast(Object.assign({}, msg, { hostId: this.hostId }), clientId);
        if (this.latestSnapshot && clientId !== this.hostId) send(server, this.latestSnapshot);
        else if (clientId !== this.hostId && this.hostId) broadcast({ type: "requestSnapshot", room, clientId }, clientId);
        return;
      }

      if (msg.type === "worldSnapshot") {
        this.latestSnapshot = msg;
        broadcast(msg, clientId);
        return;
      }

      if (msg.type === "requestSnapshot") {
        if (this.latestSnapshot) send(server, this.latestSnapshot);
        if (this.hostId) broadcast(msg, clientId);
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
