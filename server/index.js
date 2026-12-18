import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomInt } from 'node:crypto';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: true }, transports: ['websocket', 'polling'] });
const rooms = new Map();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.get('/healthz', (_req, res) => res.json({ status: 'ok', service: 'retro-card-arena', rooms: rooms.size }));
app.get('/api/status', (_req, res) => res.json({ online: true, activeRooms: rooms.size }));

function roomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do { code = Array.from({length:5}, () => chars[randomInt(chars.length)]).join(''); } while (rooms.has(code));
  return code;
}
io.on('connection', socket => {
  socket.on('room:create', ({ name }) => {
    const code = roomCode();
    const room = { code, players: [{ id: socket.id, name: String(name || 'PLAYER').slice(0,16) }], round: 1, plays: {}, playing: false };
    rooms.set(code, room); socket.join(code); socket.data.room = code;
    socket.emit('room:created', { code });
  });
  socket.on('room:join', ({ code, name }) => {
    const room = rooms.get(String(code || '').toUpperCase());
    if (!room) return socket.emit('room:error', { message: 'Room not found. Check the code and try again.' });
    if (room.players.length >= 2) return socket.emit('room:error', { message: 'This room already has two players.' });
    if (room.players.some(p => p.id === socket.id)) return;
    const player = { id: socket.id, name: String(name || 'PLAYER').slice(0,16) };
    room.players.push(player); socket.join(room.code); socket.data.room = room.code;
    socket.emit('room:joined', { code: room.code, opponent: room.players[0].name });
    io.to(room.code).except(socket.id).emit('room:player-joined', { opponent: player.name });
  });
  socket.on('battle:play', ({ code, card, stat }) => {
    const room = rooms.get(String(code || '').toUpperCase());
    if (!room || !room.players.some(p => p.id === socket.id) || room.players.length !== 2 || room.plays[socket.id]) return;
    if (!card || !['power','speed','defence','skill','energy'].includes(stat)) return;
    const safeCard = { id: String(card.id), name: String(card.name).slice(0,30), power: Number(card.power), speed: Number(card.speed), defence: Number(card.defence), skill: Number(card.skill), energy: Number(card.energy), symbol: String(card.symbol).slice(0,4), color: String(card.color), rarity: String(card.rarity), title: String(card.title), quote: String(card.quote) };
    room.plays[socket.id] = { card: safeCard, stat };
    io.to(room.code).emit('battle:played', { round: room.round, playerName: room.players.find(p=>p.id===socket.id).name, card: safeCard });
    if (Object.keys(room.plays).length === 2) {
      const [a,b] = room.players;
      const ca = room.plays[a.id].card, cb = room.plays[b.id].card;
      const chosenStat = room.plays[a.id].stat;
      const av = ca[chosenStat], bv = cb[chosenStat];
      const winner = av === bv ? 'tie' : av > bv ? a.id : b.id;
      const cards = { [a.id]: ca, [b.id]: cb };
      io.to(room.code).emit('battle:result', { round: room.round, stat: chosenStat, winner, cards, names: { [a.id]: a.name, [b.id]: b.name } });
      room.playing = true;
    }
  });
  socket.on('battle:next', ({ code }) => {
    const room = rooms.get(String(code || '').toUpperCase());
    if (!room || !room.players.some(p => p.id === socket.id) || !room.playing) return;
    room.nextVotes = room.nextVotes || new Set();
    room.nextVotes.add(socket.id);
    if (room.nextVotes.size === 2) {
      room.round++; room.plays = {}; room.playing = false; room.nextVotes.clear();
      io.to(room.code).emit('room:next', { round: room.round });
    }
  });
  socket.on('disconnect', () => {
    const code = socket.data.room;
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;
    io.to(code).emit('room:error', { message: 'Your opponent disconnected. Create a new room to play again.' });
    rooms.delete(code);
  });
});
app.use(express.static(path.resolve(__dirname, '../dist')));
app.get('*', (_req, res) => res.sendFile(path.resolve(__dirname, '../dist/index.html')));
httpServer.listen(PORT, '0.0.0.0', () => console.log(`Retro Card Arena listening on ${PORT}`));