import { useEffect, useMemo, useState } from 'react';
import { io, Socket } from 'socket.io-client';

type Stat = 'power' | 'speed' | 'defence' | 'skill' | 'energy';
type Card = { id: string; name: string; title: string; rarity: string; power: number; speed: number; defence: number; skill: number; energy: number; symbol: string; color: string; quote: string };
const CARDS: Card[] = [
 {id:'c1',name:'VOLT RANGER',title:'Storm Vanguard',rarity:'LEGENDARY',power:94,speed:88,defence:78,skill:91,energy:96,symbol:'ϟ',color:'cyan',quote:'Strike before the thunder.'},
 {id:'c2',name:'IRON TITAN',title:'The Unbreakable',rarity:'EPIC',power:98,speed:54,defence:99,skill:72,energy:80,symbol:'⬟',color:'red',quote:'Stand your ground.'},
 {id:'c3',name:'PHANTOM X',title:'Shadow Runner',rarity:'LEGENDARY',power:78,speed:99,defence:65,skill:95,energy:88,symbol:'影',color:'violet',quote:'You never saw me coming.'},
 {id:'c4',name:'NOVA STRIKE',title:'Cosmic Brawler',rarity:'EPIC',power:91,speed:82,defence:83,skill:87,energy:92,symbol:'✦',color:'gold',quote:'Born beyond the stars.'},
 {id:'c5',name:'FROST BITE',title:'Glacier Guardian',rarity:'RARE',power:82,speed:76,defence:94,skill:79,energy:85,symbol:'❄',color:'ice',quote:'Cold hands. Clear focus.'},
 {id:'c6',name:'WILD FANG',title:'Savage Instinct',rarity:'RARE',power:89,speed:93,defence:70,skill:77,energy:81,symbol:'牙',color:'green',quote:'Trust your instincts.'},
 {id:'c7',name:'SOLARIS',title:'Dawn Champion',rarity:'EPIC',power:86,speed:84,defence:86,skill:90,energy:98,symbol:'☼',color:'orange',quote:'The light always returns.'},
 {id:'c8',name:'ZERO GRAV',title:'Gravity Breaker',rarity:'RARE',power:84,speed:90,defence:80,skill:84,energy:89,symbol:'◎',color:'blue',quote:'Defy every limit.'}
];
const STAT_LABELS: {key:Stat;label:string;icon:string}[] = [{key:'power',label:'POWER',icon:'✹'},{key:'speed',label:'SPEED',icon:'➤'},{key:'defence',label:'DEFENCE',icon:'⬡'},{key:'skill',label:'SKILL',icon:'✧'},{key:'energy',label:'ENERGY',icon:'ϟ'}];
const choose = (arr: Card[]) => [...arr].sort(()=>Math.random()-.5);
const makeDeck = () => choose(CARDS).slice(0,5);
const total = (c:Card) => c.power+c.speed+c.defence+c.skill+c.energy;
const getSocket = () => io(window.location.origin, { autoConnect: true, transports:['websocket','polling'] });
function CardView({card,selected,onClick,compact=false}:{card:Card;selected?:boolean;onClick?:()=>void;compact?:boolean}) {
 return <button className={`playing-card ${card.color} ${selected?'selected':''} ${compact?'compact':''}`} onClick={onClick} type="button">
  <div className="card-top"><span>{card.rarity}</span><span>#{card.id.slice(1).padStart(3,'0')}</span></div>
  <div className="art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><span className="hero-symbol">{card.symbol}</span><span className="art-glow"/></div>
  <div className="card-name">{card.name}</div><div className="card-title">{card.title}</div>
  <div className="stat-grid">{STAT_LABELS.map(s=><div key={s.key}><span>{s.icon} {s.label}</span><b>{card[s.key]}</b><i><em style={{width:`${card[s.key]}%`}}/></i></div>)}</div>
  {!compact && <div className="card-quote">“{card.quote}”</div>}
 </button>;
}
export default function App() {
 const [deck,setDeck]=useState<Card[]>(()=>makeDeck());
 const [screen,setScreen]=useState<'home'|'battle'|'room'|'collection'>('home');
 const [mode,setMode]=useState<'bot'|'friend'>('bot');
 const [selected,setSelected]=useState<Card|null>(null);
 const [enemy,setEnemy]=useState<Card|null>(null);
 const [round,setRound]=useState(1);
 const [wins,setWins]=useState(0);
 const [losses,setLosses]=useState(0);
 const [message,setMessage]=useState('Choose a card to begin your battle.');
 const [roomCode,setRoomCode]=useState('');
 const [joinCode,setJoinCode]=useState('');
 const [playerName,setPlayerName]=useState(()=>localStorage.getItem('rca-name')||'PLAYER ONE');
 const [socket,setSocket]=useState<Socket|null>(null);
 const [online,setOnline]=useState(false);
 const [roomStatus,setRoomStatus]=useState('Create a room or join a friend.');
 const [roomOpponent,setRoomOpponent]=useState('');
 const [roomRound,setRoomRound]=useState<{you:Card;them:Card;winner:string}|null>(null);
 const [busy,setBusy]=useState(false);
 const [lastStat,setLastStat]=useState<Stat>('power');
 const [copied,setCopied]=useState(false);
 useEffect(()=>{const s=getSocket();setSocket(s);s.on('connect',()=>setOnline(true));s.on('disconnect',()=>setOnline(false));
  s.on('room:created',(d:{code:string})=>{setRoomCode(d.code);setRoomStatus('Waiting for your rival to join…');});
  s.on('room:joined',(d:{code:string;opponent:string})=>{setRoomCode(d.code);setRoomOpponent(d.opponent);setRoomStatus(`${d.opponent} joined the arena!`);});
  s.on('room:player-joined',(d:{opponent:string})=>{setRoomOpponent(d.opponent);setRoomStatus(`${d.opponent} joined the arena!`);});
  s.on('room:error',(d:{message:string})=>setRoomStatus(d.message));
  s.on('battle:played',(d:{round:number;playerName:string;card:Card})=>setRoomStatus(`${d.playerName} has locked in a card for round ${d.round}.`));
  s.on('battle:result',(d:{round:number;stat:Stat;winner:string;cards:{[key:string]:Card};names:{[key:string]:string}})=>{const playerId=s.id;const myCard=playerId?d.cards[playerId]:undefined;const rivalEntry=Object.entries(d.cards).find(([id])=>id!==playerId);const rivalCard=rivalEntry?.[1];if(myCard&&rivalCard)setRoomRound({you:myCard,them:rivalCard,winner:d.winner});setRoomStatus(`Round ${d.round} complete · ${d.stat.toUpperCase()} comparison`);setBusy(false);});
  s.on('room:next',(d:{round:number})=>{setRoomRound(null);setRoomStatus(`Round ${d.round} — choose your card.`);setBusy(false);});
  return()=>{s.disconnect();};},[]);
 const startBot=()=>{setMode('bot');setDeck(makeDeck());setSelected(null);setEnemy(null);setRound(1);setMessage('Pick a card. Your rival is waiting.');setScreen('battle');};
 const playBot=(card:Card)=>{if(selected)return;const rival=choose(CARDS.filter(c=>c.id!==card.id))[0];const stat=STAT_LABELS[Math.floor(Math.random()*STAT_LABELS.length)].key;setLastStat(stat);setSelected(card);setEnemy(rival);const won=card[stat]>=rival[stat];setMessage(`${card[stat]} vs ${rival[stat]} · ${won?'YOU WIN THIS ROUND!':'RIVAL TAKES THIS ROUND'}`);if(won)setWins(v=>v+1);else setLosses(v=>v+1);};
 const nextRound=()=>{setDeck(makeDeck());setSelected(null);setEnemy(null);setRound(r=>r+1);setMessage('New round. Choose your next champion.');};
 const createRoom=()=>{if(!socket)return;socket.emit('room:create',{name:playerName});setScreen('room');setMode('friend');setRoomRound(null);};
 const joinRoom=()=>{if(!socket||joinCode.trim().length!==5)return;socket.emit('room:join',{code:joinCode.trim().toUpperCase(),name:playerName});setScreen('room');setMode('friend');};
 const playOnline=(card:Card)=>{if(!socket||busy||!roomCode)return;setBusy(true);socket.emit('battle:play',{code:roomCode,card,stat:lastStat});setRoomStatus('Card locked. Waiting for your rival…');};
 const nextOnline=()=>{socket?.emit('battle:next',{code:roomCode});setRoomRound(null);};
 const copyCode=async()=>{await navigator.clipboard?.writeText(roomCode);setCopied(true);setTimeout(()=>setCopied(false),1500);};
 const currentScore=useMemo(()=>wins+losses,[wins,losses]);
 return <div className="app-shell">
  <header className="topbar"><button className="brand" onClick={()=>setScreen('home')}><span className="brand-mark">R<span>✦</span></span><span>RETRO <b>CARD ARENA</b><small>THE CLASSIC NEVER DIES</small></span></button><div className="top-right"><span className="online"><i className={online?'live':''}/>{online?'SERVER ONLINE':'OFFLINE MODE'}</span><div className="avatar">P1</div></div></header>
  <main>
  {screen==='home'&&<section className="home">
   <div className="hero-copy"><div className="eyebrow"><span/> THE NEXT GENERATION OF PLAY</div><h1>YOUR CHILDHOOD.<br/><em>RELOADED.</em></h1><p>Collect legendary fighters. Compare their powers. Challenge your friends. The arena is yours.</p><div className="hero-actions"><button className="primary-btn" onClick={startBot}>⚔ START BATTLE <span>→</span></button><button className="secondary-btn" onClick={()=>setScreen('room')}>＋ PLAY WITH FRIENDS</button></div><div className="hero-foot"><span>✦ 8 ORIGINAL CHAMPIONS</span><span>✦ 5 BATTLE STATS</span><span>✦ REAL-TIME DUELS</span></div></div>
   <div className="hero-display"><div className="display-ring"/><div className="floating-tag tag-one">POWER <b>98</b></div><div className="floating-tag tag-two">LEGENDARY <b>✦</b></div><div className="hero-card-stack"><CardView card={CARDS[0]} compact/><CardView card={CARDS[2]} compact/></div><div className="display-caption">CHOOSE YOUR LEGEND <span>EST. 1999 · REIMAGINED</span></div></div>
   <div className="feature-strip"><div><b>01</b><span><strong>COLLECT</strong><small>Build your dream deck</small></span></div><div><b>02</b><span><strong>COMPARE</strong><small>Five stats. One winner.</small></span></div><div><b>03</b><span><strong>CONQUER</strong><small>Beat bots or your friends</small></span></div></div>
  </section>}
  {screen==='battle'&&<section className="battle-screen"><div className="section-head"><div><div className="eyebrow">QUICK MATCH · VS CPU</div><h2>THE <em>ARENA</em></h2></div><button className="text-btn" onClick={()=>setScreen('home')}>← EXIT BATTLE</button></div><div className="battle-score"><span>ROUND <b>{round}</b></span><span>W <b>{wins}</b> &nbsp; L <b>{losses}</b></span></div><div className="versus"><div className="fighter"><div className="fighter-label">YOUR CHAMPION</div>{selected?<CardView card={selected}/>:<div className="card-placeholder"><span>?</span><b>SELECT A CARD</b></div>}</div><div className="vs-mark">VS<span>✦</span></div><div className="fighter"><div className="fighter-label">CPU RIVAL</div>{enemy?<CardView card={enemy}/>:<div className="card-placeholder enemy"><span>?</span><b>AWAITING OPPONENT</b></div>}</div></div><div className="battle-message">{message}</div>{selected?<button className="primary-btn center-btn" onClick={nextRound}>NEXT ROUND →</button>:<div className="hand-area"><div className="hand-title">YOUR HAND <span>CHOOSE ONE CARD TO PLAY</span></div><div className="hand">{deck.map(c=><CardView key={c.id} card={c} compact onClick={()=>playBot(c)}/>)}</div></div>}</section>}
  {screen==='room'&&<section className="room-screen"><div className="section-head"><div><div className="eyebrow">FRIEND MATCH · LIVE MULTIPLAYER</div><h2>PRIVATE <em>ARENA</em></h2></div><button className="text-btn" onClick={()=>setScreen('home')}>← BACK HOME</button></div><div className="room-panel"><div className="room-icon">⌘</div><h3>BRING YOUR <em>RIVAL.</em></h3><p>Create a private room and share the code, or enter a friend's code to join their battle.</p><label className="field-label">YOUR PLAYER NAME</label><input className="field" value={playerName} maxLength={16} onChange={e=>{setPlayerName(e.target.value.toUpperCase());localStorage.setItem('rca-name',e.target.value.toUpperCase());}}/><div className="room-actions"><button className="primary-btn" onClick={createRoom}>＋ CREATE ROOM</button><div className="join-box"><input className="field code-input" placeholder="ROOM CODE" maxLength={5} value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())}/><button className="secondary-btn" onClick={joinRoom} disabled={joinCode.trim().length!==5}>JOIN ROOM →</button></div></div>{roomCode&&<div className="room-code"><span>YOUR ROOM CODE</span><strong>{roomCode}</strong><button onClick={copyCode}>{copied?'COPIED ✓':'COPY CODE'}</button></div>}<div className="room-status"><i className={online?'live':''}/>{roomStatus}</div>{roomOpponent&&<div className="opponent-chip">⚔ RIVAL CONNECTED: <b>{roomOpponent}</b></div>}</div>
 {roomCode&&roomOpponent&&<div className="online-battle"><div className="stat-select"><span>CHOOSE THE STAT TO COMPARE</span>{STAT_LABELS.map(s=><button className={lastStat===s.key?'active':''} onClick={()=>setLastStat(s.key)} key={s.key}>{s.label}</button>)}</div>{roomRound?<div className="round-result"><h3>ROUND RESULT</h3><div className="round-cards"><CardView card={roomRound.you} compact/><b>{roomRound.winner==='tie'?'TIE':roomRound.winner===socket?.id?'YOU WIN':'RIVAL WINS'}</b><CardView card={roomRound.them} compact/></div><button className="primary-btn" onClick={nextOnline}>NEXT ROUND →</button></div>:<><div className="hand-title">PICK YOUR BATTLE CARD</div><div className="hand">{deck.map(c=><CardView key={c.id} card={c} compact onClick={()=>playOnline(c)}/>)}</div>{busy&&<p className="waiting">CARD LOCKED · WAITING FOR RIVAL…</p>}</>}</div>}</section>}
  {screen==='collection'&&<section><div className="section-head"><div><div className="eyebrow">YOUR CURRENT ROSTER</div><h2>THE <em>COLLECTION</em></h2></div></div><div className="collection-grid">{CARDS.map(c=><CardView key={c.id} card={c}/>)}</div></section>}
  </main>
  <footer><span>RETRO CARD ARENA © 2026</span><span>BUILT FOR THE LOVE OF THE GAME <b>✦</b></span><button onClick={()=>setScreen('collection')}>VIEW COLLECTION →</button></footer>
 </div>;
}