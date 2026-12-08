import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowUp, Award, BookOpen, Check, ChevronLeft, Dumbbell, Ear, Flame, Hexagon, Lightbulb, Lock, MessageCircle, Mic, Shield, Square, Ticket, TramFront, Turtle, Volume2, Warehouse, X, Zap, Network, Phone, PhoneOff, Search, Gift, Trophy, ChartNoAxesColumn, ChevronRight, Keyboard, Download, Target, Drama, Crown, Palette, ArrowUpRight, ArrowDownRight, TreePine } from 'lucide-react';
import { say, stop, playingId, usePlaying, canPlay, voiceName, decode, sfx } from './audio.js';

const ICONS = { path: TramFront, gym: Dumbbell, mic: Mic, book: BookOpen, cave: Warehouse, flame: Flame, honey: Hexagon, bolt: Zap, play: Volume2, slow: Turtle, x: X, check: Check, lock: Lock, star: Award, boss: Ticket, shield: Shield, ear: Ear, chat: MessageCircle, stop: Square, bulb: Lightbulb, back: ChevronLeft, send: ArrowUp, net: Network, phone: Phone, hang: PhoneOff, search: Search, gift: Gift, cup: Trophy, chart: ChartNoAxesColumn, right: ChevronRight, keys: Keyboard, down: Download, aim: Target, drama: Drama, crown: Crown, paint: Palette, up: ArrowUpRight, sink: ArrowDownRight, tree: TreePine };
export const Icon = ({ n }) => { const I = ICONS[n]; return <I size={20} strokeWidth={1.5} aria-hidden="true" />; };

export const Btn = ({ kind = 'main', className = '', onClick, ...p }) => <button type="button" className={`btn btn-${kind} ${className}`} onClick={(e) => { sfx('tap'); onClick?.(e); }} {...p} />;

// Fortschritt wird in beleuchteten Fenstern gezählt.
export const Windows = ({ v, n = 10, label }) => {
  const lit = v >= 1 ? n : Math.floor(Math.max(0, v) * n + 1e-6);
  return <span className="windows" role="img" aria-label={label || `${lit} von ${n}`}>{Array.from({ length: n }, (_, i) => <i key={i} className={i < lit ? 'on' : ''} />)}</span>;
};

// Läuft etwas, wird aus dem Lautsprecher ein Stopp-Knopf.
export function Speaker({ text, dialect, big, auto, mini, voice, label = 'Anhören' }) {
  const ok = canPlay(text, dialect); const play = usePlaying(); const base = useId();
  const go = (rate = 1) => say(text, { dialect, rate, voice, id: base + rate });
  useEffect(() => { if (auto && ok) go(); }, [text]); // eslint-disable-line
  useEffect(() => () => { if (String(playingId()).startsWith(base)) stop(); }, []); // eslint-disable-line
  if (!ok) return mini ? null : <p className="muted small">{dialect ? 'Noch keine Aufnahme aus Iași' : 'Für diesen Text braucht es die Live-Stimme. Du kannst sie im Depot unter Profil laden.'}</p>;
  const on = (r) => play.id === base + r && play.phase !== 'fail';
  const btn = (r, icon, name, cls) => <button type="button" className={`play ${cls} ${on(r) ? 'busy' : ''}`} aria-label={on(r) ? 'Stoppen' : name} onClick={(e) => { e.stopPropagation(); if (on(r)) stop(); else go(r); }}><Icon n={on(r) ? 'stop' : icon} />{cls && (on(r) ? (play.phase === 'wait' ? 'Moment' : 'Stopp') : label)}</button>;
  if (mini) return btn(1, 'play', 'Anhören', '');
  return <div className="speaker">{btn(1, 'play', 'Anhören', big ? 'play-big' : '')}{btn(0.72, 'slow', 'Langsam anhören', '')}
    <span className="muted small" role="status">{play.id?.startsWith?.(base) && play.phase === 'fail' ? 'Ton nicht geladen, dafür braucht es einmal Internet' : big ? voiceName(text) : ''}</span></div>;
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

export function Curve({ a, b }) { // Satzmelodie: a = Original, b = du
  const path = (p) => { let d = ''; let up = true; p.forEach((v, i) => { if (v === null) { up = true; return; } d += `${up ? 'M' : 'L'}${((i / Math.max(1, p.length - 1)) * 300).toFixed(1)} ${(40 - v * 4).toFixed(1)}`; up = false; }); return d; };
  if (!a?.length || !b?.length) return null;
  return <figure className="curve"><svg viewBox="0 0 300 80" role="img" aria-label="Vergleich der Satzmelodie"><path d={path(a)} className="orig" /><path d={path(b)} className="mine" /></svg><figcaption><span>Original</span><span>Du</span></figcaption></figure>;
}
