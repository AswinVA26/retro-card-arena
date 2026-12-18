import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomInt } from 'node:crypto';
import admin from 'firebase-admin';
import { CARD_BY_ID } from './cards.js';
const app=express(),httpServer=createServer(app);
const io=new Server(httpServer,{cors:{origin:true},transports:['websocket','polling']});
const rooms=new Map(),PORT=process.env.PORT||3000,__dirname=path.dirname(fileURLToPath(import.meta.url));
let adminAuth=null,adminDb=null;
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const serviceAccount=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    if (!admin.apps.length) admin.initializeApp({credential:admin.credential.cert(serviceAccount)});
    adminAuth=admin.auth();
    adminDb=admin.firestore();
    console.log('Firebase Admin connected');
  } else {
    console.warn('Firebase Admin is not configured; account stats will not be recorded.');
  }
} catch (error) {
  console.error('Firebase Admin configuration error:',error.message);
}
io.use(async(socket,next)=>{
  const token=socket.handshake.auth?.token;
  if(!token){socket.data.uid=null;return next();}
  if(!adminAuth){socket.data.uid=null;return next();}
  try { const decoded=await adminAuth.verifyIdToken(token);socket.data.uid=decoded.uid;next(); }
  catch { next(new Error('Your sign-in session expired. Please sign in again.')); }
});
async function refreshSocketAuth(socket,token){
  if(!token){socket.data.uid=null;return;}
  if(!adminAuth) return;
  const decoded=await adminAuth.verifyIdToken(token);
  socket.data.uid=decoded.uid;
}
async function recordOnlineResult(room,winnerId){
  if(!adminDb || room.players.some(player=>!player.uid)) return;
  try {
    const refs=room.players.map(player=>adminDb.collection('users').doc(player.uid));
    await adminDb.runTransaction(async tx=>{
      const snapshots=await Promise.all(refs.map(ref=>tx.get(ref)));
      room.players.forEach((player,index)=>{
        const previous=snapshots[index].data()?.stats||{};
        const isDraw=winnerId==='tie';
        const won=winnerId===player.id;
        const matches=Number(previous.matches||0)+1;
        const wins=Number(previous.wins||0)+(won?1:0);
        const losses=Number(previous.losses||0)+(!won&&!isDraw?1:0);
        const draws=Number(previous.draws||0)+(isDraw?1:0);
        const xp=Number(previous.xp||0)+(won?25:isDraw?15:10);
        const awards=new Set(Array.isArray(previous.awards)?previous.awards:[]);
        if(wins>=1) awards.add('first_win');
        if(matches>=10) awards.add('ten_matches');
        if(wins>=10) awards.add('ten_wins');
        const stats={wins,losses,draws,matches,xp,level:Math.floor(xp/100)+1,awards:[...awards]};
        tx.set(ref,{stats,updatedAt:admin.firestore.FieldValue.serverTimestamp()},{merge:true});
      });
    });
  } catch(error) { console.error('Could not save match statistics:',error.message); }
}
app.get('/healthz',(_req,res)=>res.json({status:'ok',service:'retro-card-arena',rooms:rooms.size}));
app.get('/api/status',(_req,res)=>res.json({online:true,activeRooms:rooms.size}));
function makeCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let code='';do{code=Array.from({length:5},()=>chars[randomInt(chars.length)]).join('')}while(rooms.has(code));return code;}
const validStats=['power','speed','defence','skill','energy'];
function sendState(room){room.players.forEach(p=>io.to(p.id).emit('battle:state',{round:room.round,phase:room.phase,turnPlayerId:room.players[room.turnIndex]?.id||'',turnName:room.players[room.turnIndex]?.name||'',ownCardLocked:Boolean(room.cards[p.id]),selectedCount:Object.keys(room.cards).length}));}
function safeCard(card){
  const canonical=CARD_BY_ID.get(String(card?.id||''));
  return canonical ? {...canonical} : null;
}

io.on('connection',socket=>{
 socket.on('auth:refresh',async({token}={})=>{try{await refreshSocketAuth(socket,token);const activeRoom=rooms.get(socket.data.room);if(activeRoom){const player=activeRoom.players.find(p=>p.id===socket.id);if(player)player.uid=socket.data.uid||null;}socket.emit('auth:ready',{authenticated:Boolean(socket.data.uid)});}catch{socket.emit('room:error',{message:'Could not verify your account. Please sign in again.'});}});
 socket.on('room:create',({name})=>{const code=makeCode(),room={code,players:[{id:socket.id,uid:socket.data.uid||null,name:String(name||'PLAYER').slice(0,16)}],round:1,cards:{},phase:'waiting',turnIndex:0,nextVotes:new Set()};rooms.set(code,room);socket.join(code);socket.data.room=code;socket.emit('room:created',{code});});
 socket.on('room:join',({code,name})=>{const room=rooms.get(String(code||'').toUpperCase());if(!room)return socket.emit('room:error',{message:'Room not found. Check the code.'});if(room.players.length>=2)return socket.emit('room:error',{message:'This arena already has two players.'});room.players.push({id:socket.id,uid:socket.data.uid||null,name:String(name||'PLAYER').slice(0,16)});socket.join(room.code);socket.data.room=room.code;socket.emit('room:joined',{code:room.code,opponent:room.players[0].name});io.to(room.players[0].id).emit('room:player-joined',{opponent:room.players[1].name});room.phase='card';room.turnIndex=(room.round-1)%2;sendState(room);});
 socket.on('battle:card',({code,card})=>{const room=rooms.get(String(code||'').toUpperCase());if(!room||room.phase!=='card'||room.players[room.turnIndex]?.id!==socket.id||room.cards[socket.id])return;const canonicalCard=safeCard(card);if(!canonicalCard)return socket.emit('room:error',{message:'Invalid fighter card. Refresh and choose a card from your hand.'});room.cards[socket.id]=canonicalCard;if(Object.keys(room.cards).length===1){room.turnIndex=room.turnIndex===0?1:0;}else{room.phase='stat';room.turnIndex=(room.round-1)%2;}sendState(room);});
 socket.on('battle:stat',({code,stat})=>{const room=rooms.get(String(code||'').toUpperCase());if(!room||room.phase!=='stat'||room.players[room.turnIndex]?.id!==socket.id||!validStats.includes(stat))return;const [a,b]=room.players,ca=room.cards[a.id],cb=room.cards[b.id],av=ca[stat],bv=cb[stat],winner=av===bv?'tie':av>bv?a.id:b.id;room.phase='result';io.to(room.code).emit('battle:result',{round:room.round,stat,winner,cards:room.cards,values:{[a.id]:av,[b.id]:bv},names:{[a.id]:a.name,[b.id]:b.name}});void recordOnlineResult(room,winner);sendState(room);});
 socket.on('battle:next',({code})=>{const room=rooms.get(String(code||'').toUpperCase());if(!room||room.phase!=='result'||!room.players.some(p=>p.id===socket.id))return;room.nextVotes.add(socket.id);if(room.nextVotes.size===2){room.round++;room.cards={};room.phase='card';room.turnIndex=(room.round-1)%2;room.nextVotes.clear();sendState(room);io.to(room.code).emit('room:next',{round:room.round});}});
 socket.on('disconnect',()=>{const code=socket.data.room;if(!code)return;const room=rooms.get(code);if(!room)return;io.to(code).emit('room:error',{message:'A player disconnected. Create a new arena to play again.'});rooms.delete(code);});
});
app.use(express.static(path.resolve(__dirname,'../dist')));
app.get('*',(_req,res)=>res.sendFile(path.resolve(__dirname,'../dist/index.html')));
httpServer.listen(PORT,'0.0.0.0',()=>console.log(`Retro Card Arena listening on ${PORT}`));
