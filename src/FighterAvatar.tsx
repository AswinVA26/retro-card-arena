import type { CSSProperties } from 'react';

type Props = { id: string; color: string; rarity: string };
const palette: Record<string, [string,string,string]> = {
  cyan:['#092c42','#20c9e8','#a7f6ff'], red:['#381421','#e34b5d','#ffb08b'],
  violet:['#25163e','#9c67e8','#e0c0ff'], gold:['#38280d','#d79a32','#ffe7a0'],
  ice:['#142b43','#72bce8','#e0f7ff'], green:['#143526','#58a86b','#c5f59a'],
  orange:['#3b2015','#e27a35','#ffd19a'], blue:['#15264a','#5387ed','#b6d2ff']
};
export default function FighterAvatar({id,color,rarity}:Props) {
  const n = Math.max(1, Number(id.replace(/\D/g,'')) || 1);
  const [bg,main,glow] = palette[color] || palette.blue;
  const helmet = n % 5;
  const eyeY = helmet===2 ? 91 : 95;
  const legendary = rarity==='LEGEND';
  const epic = rarity==='EPIC';
  const trim = legendary ? '#ffe18b' : epic ? '#d8bdff' : '#d4e2ed';
  const horn = n%3===0;
  const shape = n%4;
  const style:CSSProperties = {width:'100%',height:'100%',display:'block'};
  return <svg className="fighter-avatar" viewBox="0 0 240 190" role="img" aria-label={`Portrait of fighter ${id}`} style={style}>
    <defs>
      <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={bg}/><stop offset="1" stopColor="#080b15"/></linearGradient>
      <linearGradient id={`armor-${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={glow}/><stop offset=".45" stopColor={main}/><stop offset="1" stopColor={bg}/></linearGradient>
      <radialGradient id={`halo-${id}`}><stop stopColor={main} stopOpacity=".52"/><stop offset="1" stopColor={main} stopOpacity="0"/></radialGradient>
      <filter id={`soft-${id}`}><feGaussianBlur stdDeviation="8"/></filter>
    </defs>
    <rect width="240" height="190" rx="12" fill={`url(#bg-${id})`}/>
    <circle cx="120" cy="83" r="94" fill={`url(#halo-${id})`}/>
    <circle cx="120" cy="83" r="68" fill="none" stroke={main} strokeOpacity=".32" strokeWidth="1.4"/>
    <circle cx="120" cy="83" r="79" fill="none" stroke={trim} strokeOpacity=".22" strokeDasharray="3 8"/>
    <path d="M17 173L45 145M223 173L195 145" stroke={trim} strokeOpacity=".35" strokeWidth="2"/>
    <path d="M43 190Q48 139 89 132L120 126 151 132Q192 139 197 190Z" fill={`url(#armor-${id})`} stroke={trim} strokeOpacity=".8" strokeWidth="3"/>
    <path d="M82 146L120 163 158 146 169 190H71Z" fill={bg} stroke={main} strokeWidth="2"/>
    <path d="M96 133L120 151 144 133 139 119H101Z" fill="#a96f59" stroke={trim} strokeWidth="2"/>
    <path d={shape===0?"M75 82Q74 27 120 24Q166 27 165 82L154 116Q143 139 120 139Q97 139 86 116Z":shape===1?"M73 81Q71 26 120 22Q169 26 167 81L158 112Q145 137 120 137Q95 137 82 112Z":"M78 78Q79 30 120 26Q161 30 162 78L151 117Q139 137 120 137Q101 137 89 117Z"} fill="#b97f62" stroke={trim} strokeWidth="2"/>
    {helmet===0 && <path d="M73 81L69 48Q74 15 120 14Q166 15 171 48L167 81 151 64 142 39 120 52 98 39 89 64Z" fill={`url(#armor-${id})`} stroke={trim} strokeWidth="3"/>}
    {helmet===1 && <><path d="M70 81L76 38 120 12 164 38 170 81 151 66 140 49 120 57 100 49 89 66Z" fill={`url(#armor-${id})`} stroke={trim} strokeWidth="3"/><path d="M78 52L42 26 85 38M162 52L198 26 155 38" fill={main} stroke={trim} strokeWidth="3"/></>}
    {helmet===2 && <><path d="M70 79L76 34 164 34 170 79 151 64 89 64Z" fill={`url(#armor-${id})`} stroke={trim} strokeWidth="3"/><path d="M77 71H163L155 104H85Z" fill={bg} stroke={main} strokeWidth="2"/></>}
    {helmet===3 && <><path d="M72 80L76 35Q120 -2 164 35L168 80 150 64 90 64Z" fill={`url(#armor-${id})`} stroke={trim} strokeWidth="3"/><path d="M120 17V48" stroke={glow} strokeWidth="5"/></>}
    {helmet===4 && <><path d="M72 82L77 37 120 16 163 37 168 82 150 65 90 65Z" fill={`url(#armor-${id})`} stroke={trim} strokeWidth="3"/><path d="M82 40L55 17 88 29M158 40L185 17 152 29" fill="none" stroke={main} strokeWidth="8" strokeLinecap="round"/></>}
    <path d={horn?"M82 45L56 8 101 30M158 45L184 8 139 30":"M91 49L105 31 120 43 135 31 149 49"} fill="none" stroke={trim} strokeWidth="5" strokeLinejoin="round"/>
    <path d={`M83 ${eyeY}L107 89 112 99 91 102Z M157 ${eyeY}L133 89 128 99 149 102Z`} fill={glow}/>
    <path d="M105 119L120 124 135 119" fill="none" stroke="#301b22" strokeWidth="3" strokeLinecap="round"/>
    <path d="M91 130L78 155 105 169 120 151 135 169 162 155 149 130" fill="none" stroke={trim} strokeWidth="3"/>
    {legendary&&<path d="M120 3L126 16 140 18 130 28 132 42 120 35 108 42 110 28 100 18 114 16Z" fill="#ffe18b"/>}
    <path d="M25 18L31 31 44 37 31 43 25 56 19 43 6 37 19 31Z" fill={glow} opacity=".8"/>
    <path d="M211 133L216 144 227 149 216 154 211 165 206 154 195 149 206 144Z" fill={trim} opacity=".8"/>
    <path d="M22 178H218" stroke={main} strokeOpacity=".45"/>
  </svg>;
}
