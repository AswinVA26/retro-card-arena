import { useState } from 'react';

type Props = { id: string; color: string; rarity: string };

const palettes: Record<string, [string, string]> = {
  cyan: ['#092c42', '#20c9e8'], red: ['#381421', '#e34b5d'],
  violet: ['#25163e', '#9c67e8'], gold: ['#38280d', '#d79a32'],
  ice: ['#142b43', '#72bce8'], green: ['#143526', '#58a86b'],
  orange: ['#3b2015', '#e27a35'], blue: ['#15264a', '#5387ed']
};

export default function FighterAvatar({ id, color, rarity }: Props) {
  const [failed, setFailed] = useState(false);
  const number = Math.max(1, Number(id.replace(/\\D/g, '')) || 1);
  // Ten distinct portraits are distributed consistently across the 100-card roster.
  const portrait = String(((number - 1) % 10) + 1).padStart(2, '0');
  const [background, accent] = palettes[color] || palettes.blue;

  if (failed) {
    return (
      <div
        className="fighter-avatar avatar-fallback"
        role="img"
        aria-label={`Portrait unavailable for fighter ${id}`}
        style={{ background: `radial-gradient(circle at 50% 35%, ${accent}55, transparent 58%), linear-gradient(145deg, ${background}, #080b15)` }}
      >
        <span>{rarity === 'LEGEND' ? '✦' : rarity === 'EPIC' ? '◆' : '✧'}</span>
      </div>
    );
  }

  return (
    <img
      className="fighter-avatar"
      src={`/characters/fighter-${portrait}.webp`}
      alt={`Anime-style fighter portrait ${id}`}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}
