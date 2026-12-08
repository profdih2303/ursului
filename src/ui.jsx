import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Award, BookOpen, Check, ChevronLeft, Dumbbell, Ear, Flame, Hexagon, Lightbulb, Lock, MessageCircle, Mic, Shield, Square, Ticket, TramFront, Turtle, Volume2, Warehouse, X, Zap } from 'lucide-react';
import { say, canPlay, hasClip, decode, sfx } from './audio.js';

const ICONS = { path: TramFront, gym: Dumbbell, mic: Mic, book: BookOpen, cave: Warehouse, flame: Flame, honey: Hexagon, bolt: Zap, play: Volume2, slow: Turtle, x: X, check: Check, lock: Lock, star: Award, boss: Ticket, shield: Shield, ear: Ear, chat: MessageCircle, stop: Square, bulb: Lightbulb, back: ChevronLeft, send: ArrowUp };
export const Icon = ({ n }) => { const I = ICONS[n]; return <I size={20} strokeWidth={1.5} aria-hidden="true" />; };

export const Btn = ({ kind = 'main', className = '', onClick, ...p }) => <button type="button" className={`btn btn-${kind} ${className}`} onClick={(e) => { sfx('tap'); onClick?.(e); }} {...p} />;

// Fortschritt wird in beleuchteten Fenstern gezählt.
export const Windows = ({ v, n = 10, label }) => {
  const lit = v >= 1 ? n : Math.floor(Math.max(0, v) * n + 1e-6);
  return <span className="windows" role="img" aria-label={label || `${lit} von ${n}`}>{Array.from({ length: n }, (_, i) => <i key={i} className={i < lit ? 'on' : ''} />)}</span>;
};

export function Speaker({ text, dialect, big, auto }) {
  const ok = canPlay(text, dialect);
  useEffect(() => { if (auto && ok) say(text, { dialect }); }, [text]); // eslint-disable-line
  if (!ok) return <p className="muted small">{dialect ? 'Noch keine Aufnahme aus Iași' : 'Keine rumänische Stimme auf diesem Gerät'}</p>;
  return (
    <div className="speaker">
      <button type="button" className={`play ${big ? 'play-big' : ''}`} onClick={() => say(text, { dialect })}><Icon n="play" />{big ? 'Anhören' : <span className="sr">Anhören</span>}</button>
      <button type="button" className="play" onClick={() => say(text, { dialect, rate: 0.7 })}><Icon n="slow" /><span className="sr">Langsam anhören</span></button>
      {big && <span className="muted small">{hasClip(text) ? 'Stimme aus Iași' : 'Computerstimme'}</span>}
    </div>
  );
}

export function Wave({ clip }) {
  const ref = useRef(null);
  useEffect(() => {
    let live = true;
    if (clip) decode(clip.buf).then((b) => {
      const c = ref.current; if (!live || !c) return;
      const g = c.getContext('2d'); const d = b.getChannelData(0); const n = 60; const step = Math.floor(d.length / n) || 1;
      const peaks = Array.from({ length: n }, (_, i) => { let m = 0; for (let j = i * step; j < (i + 1) * step; j += 8) m = Math.max(m, Math.abs(d[j] || 0)); return m; });
      const max = Math.max(...peaks, 0.02);
      g.clearRect(0, 0, c.width, c.height); g.fillStyle = getComputedStyle(c).color;
      peaks.forEach((p, i) => { const h = Math.max(4, (p / max) * 60); g.fillRect(i * 10 + 3, 32 - h / 2, 4, h); });
    }).catch(() => {});
    return () => { live = false; };
  }, [clip]);
  return <canvas ref={ref} width="600" height="64" className="wave" aria-hidden="true" />;
}

// Konfetti aus dem Billettlocher
export function Confetti() {
  const [bits] = useState(() => Array.from({ length: 32 }, (_, i) => ({ left: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 500}ms`, background: ['#f3c05f', '#efe9de', '#3763a8'][i % 3] })));
  return <div className="confetti" aria-hidden="true">{bits.map((b, i) => <i key={i} style={b} />)}</div>;
}
