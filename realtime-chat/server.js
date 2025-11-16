// server.js
import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

const PORT = parseInt(process.env.PORT || "3000", 10);

app.prepare().then(() => {
  const server = createServer((req, res) => handle(req, res));
  const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  // basic socket events
  io.on("connection", (socket) => {
    console.log("socket connected:", socket.id);

    socket.on("join-room", ({ room, user }) => {
      socket.join(room);
      io.to(room).emit("system-message", { text: `${user} joined`, ts: Date.now() });
    });

    socket.on("send-message", ({ room, user, text }) => {
      const msg = { user, text, ts: Date.now(), id: Math.random().toString(36).slice(2,9) };
      io.to(room).emit("new-message", msg);
    });

    socket.on("disconnect", () => {
      console.log("socket disconnected:", socket.id);
    });
  });

  server.listen(PORT, () => {
    console.log(`> Ready on http://localhost:${PORT}`);
  });
});
