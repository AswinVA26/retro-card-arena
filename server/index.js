import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomInt } from 'node:crypto';
const app=express(),httpServer=createServer(app);
const io=new Server(httpServer,{cors:{origin:true},transports:['websocket','polling']});
const rooms=new Map(),PORT=process.env.PORT||3000,__dirname=path.dirname(fileURLToPath(import.meta.url));
app.get('/healthz',(_req,res)=>res.json({status:'ok',service:'retro-card-arena',rooms:rooms.size}));
app.get('/api/status',(_req,res)=>res.json({online:true,activeRooms:rooms.size}));
function makeCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let code='';do{code=Array.from({length:5},()=>chars[randomInt(chars.length)]).join('')}while(rooms.has(code));return code;}
const validStats=['power','speed','defence','skill','energy'];
function sendState(room){room.players.forEach(p=>io.to(p.id).emit('battle:state',{round:room.round,phase:room.phase,turnPlayerId:room.players[room.turnIndex]?.id||'',turnName:room.players[room.turnIndex]?.name||'',ownCardLocked:Boolean(room.cards[p.id]),selectedCount:Object.keys(room.cards).length}));}
function safeCard(card){return{id:String(card.id),name:String(card.name).slice(0,30),title:String(card.title||'').slice(0,40),rarity:String(card.rarity||'').slice(0,20),power:Number(card.power),speed:Number(card.speed),defence:Number(card.defence),skill:Number(card.skill),energy:Number(card.energy),symbol:String(card.symbol||'').slice(0,4),color:String(card.color||'blue'),quote:String(card.quote||'').slice(0,80)};}
io.on('connection',socket=>{
 socket.on('room:create',({name})=>{const code=makeCode(),room={code,players:[{id:socket.id,name:String(name||'PLAYER').slice(0,16)}],round:1,cards:{},phase:'waiting',turnIndex:0,nextVotes:new Set()};rooms.set(code,room);socket.join(code);socket.data.room=code;socket.emit('room:created',{code});});
 socket.on('room:join',({code,name})=>{const room=rooms.get(String(code||'').toUpperCase());if(!room)return socket.emit('room:error',{message:'Room not found. Check the code.'});if(room.players.length>=2)return socket.emit('room:error',{message:'This arena already has two players.'});room.players.push({id:socket.id,name:String(name||'PLAYER').slice(0,16)});socket.join(room.code);socket.data.room=room.code;socket.emit('room:joined',{code:room.code,opponent:room.players[0].name});io.to(room.players[0].id).emit('room:player-joined',{opponent:room.players[1].name});room.phase='card';room.turnIndex=(room.round-1)%2;sendState(room);});
 socket.on('battle:card',({code,card})=>{const room=rooms.get(String(code||'').toUpperCase());if(!room||room.phase!=='card'||room.players[room.turnIndex]?.id!==socket.id||room.cards[socket.id])return;room.cards[socket.id]=safeCard(card);if(Object.keys(room.cards).length===1){room.turnIndex=room.turnIndex===0?1:0;}else{room.phase='stat';room.turnIndex=(room.round-1)%2;}sendState(room);});
 socket.on('battle:stat',({code,stat})=>{const room=rooms.get(String(code||'').toUpperCase());if(!room||room.phase!=='stat'||room.players[room.turnIndex]?.id!==socket.id||!validStats.includes(stat))return;const [a,b]=room.players,ca=room.cards[a.id],cb=room.cards[b.id],av=ca[stat],bv=cb[stat],winner=av===bv?'tie':av>bv?a.id:b.id;room.phase='result';io.to(room.code).emit('battle:result',{round:room.round,stat,winner,cards:room.cards,values:{[a.id]:av,[b.id]:bv},names:{[a.id]:a.name,[b.id]:b.name}});sendState(room);});
 socket.on('battle:next',({code})=>{const room=rooms.get(String(code||'').toUpperCase());if(!room||room.phase!=='result'||!room.players.some(p=>p.id===socket.id))return;room.nextVotes.add(socket.id);if(room.nextVotes.size===2){room.round++;room.cards={};room.phase='card';room.turnIndex=(room.round-1)%2;room.nextVotes.clear();sendState(room);io.to(room.code).emit('room:next',{round:room.round});}});
 socket.on('disconnect',()=>{const code=socket.data.room;if(!code)return;const room=rooms.get(code);if(!room)return;io.to(code).emit('room:error',{message:'A player disconnected. Create a new arena to play again.'});rooms.delete(code);});
});
app.use(express.static(path.resolve(__dirname,'../dist')));
app.get('*',(_req,res)=>res.sendFile(path.resolve(__dirname,'../dist/index.html')));
httpServer.listen(PORT,'0.0.0.0',()=>console.log(`Retro Card Arena listening on ${PORT}`));
