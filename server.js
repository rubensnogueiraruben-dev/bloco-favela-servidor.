const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  transports: ["websocket", "polling"]
});

app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true, game: "BLOCO FAVELA" }));

const rooms = new Map();
const MAX_PLAYERS = 8;

function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}
function cleanCode(v) {
  return String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
}
function cleanState(data) {
  const n = (v, fallback = 0) => Number.isFinite(Number(v)) ? Math.max(-500, Math.min(500, Number(v))) : fallback;
  return {
    x: n(data && data.x), y: n(data && data.y), z: n(data && data.z),
    yaw: n(data && data.yaw), pitch: n(data && data.pitch),
    down: !!(data && data.down)
  };
}

io.on("connection", socket => {
  socket.on("room:create", (data, reply) => {
    const answer = r => { if (typeof reply === "function") reply(r); };
    // Se o jogador digitou um código, a sala é criada com ele (os amigos usam o mesmo para entrar).
    // Se deixou vazio, o servidor gera um código aleatório.
    let code = cleanCode(data && data.code);
    if (code) {
      if (code.length < 4) return answer({ ok: false, error: "Use pelo menos 4 letras ou números no código da sala." });
      if (rooms.has(code)) return answer({ ok: false, error: "Esse código já está em uso por outra sala. Escolha outro ou use ENTRAR NA SALA." });
    } else {
      do { code = makeCode(); } while (rooms.has(code));
    }
    rooms.set(code, { players: new Map() });
    joinRoom(code, socket, reply);
  });

  socket.on("room:join", (data, reply) => {
    const code = cleanCode(data && data.code);
    joinRoom(code, socket, reply);
  });

  function joinRoom(code, client, reply) {
    const room = rooms.get(code);
    if (!room) return typeof reply === "function" && reply({ ok: false, error: "Sala não encontrada. Confira o código e peça para quem criou a sala continuar dentro dela." });
    if (room.players.size >= MAX_PLAYERS) return typeof reply === "function" && reply({ ok: false, error: "Sala cheia (máximo de 8 jogadores)." });
    if (client.data.room) leaveRoom(client);
    const player = { id: client.id, ...cleanState({ x: 0, y: 0, z: 10 }) };
    room.players.set(client.id, player);
    client.data.room = code;
    client.join(code);
    if (typeof reply === "function") reply({ ok: true, code, players: [...room.players.values()] });
    client.to(code).emit("player:joined", player);
  }

  socket.on("player:update", data => {
    const code = socket.data.room;
    const room = code && rooms.get(code);
    if (!room) return;
    const old = room.players.get(socket.id);
    if (!old) return;
    const next = { id: socket.id, ...cleanState(data) };
    room.players.set(socket.id, next);
    socket.to(code).volatile.emit("player:update", next);
  });

  function leaveRoom(client) {
    const code = client.data.room;
    if (!code) return;
    const room = rooms.get(code);
    if (room) {
      room.players.delete(client.id);
      client.to(code).emit("player:left", client.id);
      if (room.players.size === 0) rooms.delete(code);
    }
    client.leave(code);
    delete client.data.room;
  }
  socket.on("disconnect", () => leaveRoom(socket));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => console.log(`BLOCO FAVELA online em http://localhost:${PORT}`));
