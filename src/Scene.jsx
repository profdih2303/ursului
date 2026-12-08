import React, { useEffect, useRef, useState } from 'react';
import Bear from './Bear.jsx';
import { Speaker } from './ui.jsx';
import { WordText } from './Word.jsx';
import { EGGS, MIHAI } from './content/mihai.js';
import { update, get } from './store.js';
import { sfx } from './audio.js';
import { PAINTS } from './shop.js';
import { mix, sky, sunAt } from './sky.js';

// Der Kulturpalast von Iași. 24 Fenster = eines pro Billettkontrolle, jedes brennt nach dem Bestehen.
const WING = [33, 71, 95, 119, 143];
const WINDOWS = [
  ...WING.flatMap((x) => [[x, 152], [x, 124]]),
  [182, 138], [182, 110], [211, 138], [211, 110],
  ...WING.map((x) => 393 - x).reverse().flatMap((x) => [[x, 152], [x, 124]]),
];
const arch = ([x, y]) => `M${x - 5} ${y + 18}v-12q0-5 5-8 5 3 5 8v12z`;
const STARS = [[24, -30, 1.4], [62, 8, 1], [96, -42, 1], [128, 30, 1.2], [158, -18, 1], [236, -44, 1.3], [262, 18, 1], [300, -20, 1.5], [334, 26, 1], [366, -38, 1.1], [20, 44, 1], [280, 58, 1], [140, 66, .9], [372, 52, 1]];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const any = (l) => l[Math.floor(Math.random() * l.length)];

// Was Mihai gerade in der Tatze hat, Koordinaten im Bären-SVG
const THINGS = {
  covrig: <g fill="none" stroke="#c8813a" strokeWidth="9"><circle cx="152" cy="150" r="14" /><path d="M140 144l4 3M152 136v5M164 146l-5 2" stroke="#f6e3bd" strokeWidth="3" /></g>,
  cafea: <g><path d="M138 138h30l-4 36h-22z" fill="#efe9de" /><path d="M140 150h26l-1.5 12h-23z" fill="#3763a8" /><path d="M136 132h34v8h-34z" fill="#6d442c" /><path className="steam" d="M148 126q-6-8 0-14t0-14M160 126q-6-8 0-14" fill="none" stroke="#efe9de" strokeWidth="3" strokeLinecap="round" /></g>,
  matura: <g className="broom"><path d="M150 70l14 116" stroke="#a9793f" strokeWidth="6" strokeLinecap="round" /><path d="M150 180h30l10 34h-46z" fill="#e0b25a" /><path d="M150 190h32" stroke="#a9793f" strokeWidth="4" /></g>,
  ziar: <g><path d="M58 140h84v54H58z" fill="#efe9de" /><path d="M66 150h30M66 158h30M66 166h30M66 174h24M104 150h30v22h-30zM104 182h30" stroke="#6c6d73" strokeWidth="3" fill="none" /></g>,
  zzz: <g fill="#efe9de" className="zzz" fontSize="30" fontWeight="600"><text x="150" y="40">z</text><text x="168" y="18" fontSize="22">z</text></g>,
  note: <g fill="#f3c05f" className="zzz" fontSize="32"><text x="152" y="40">♪</text><text x="172" y="14" fontSize="24">♫</text></g>,
};
const DOES = [['covrig', 'cheer', 7], ['cafea', 'happy', 8], ['matura', 'happy', 9], ['ziar', 'think', 10], ['zzz', 'sleep', 9], ['note', 'cheer', 7], [null, 'think', 4], [null, 'happy', 4]];

function line(now) { // keine Wiederholung, bis alle dran waren
  const h = now.getHours(); const m = now.getMonth();
  const when = { n: h >= 22 || h < 5, m: h >= 5 && h < 11, d: h >= 11 && h < 18, e: h >= 18 && h < 22, w: m > 10 || m < 2, s: m > 4 && m < 8 };
  const fit = MIHAI.filter((x) => !x[2] || when[x[2]]); let left = fit.filter((x) => !get().said.includes(x[0]));
  if (!left.length) { left = fit; update((s) => { s.said = []; }); }
  const timed = left.filter((x) => x[2]); const pick = any(timed.length && Math.random() < 0.4 ? timed : left);
  update((s) => { s.said = [...s.said, pick[0]]; }); return pick;
}

function Bubble({ text, x }) {
  const [n, setN] = useState(calm() ? text[0].length : 0);
  useEffect(() => { if (n >= text[0].length) return undefined; const t = setTimeout(() => setN(n + 1), 28); return () => clearTimeout(t); }, [n]); // eslint-disable-line
  const done = n >= text[0].length;
  return <div className="bubble" style={{ left: `${Math.min(34, Math.max(2, x - 14))}%`, '--tail': `${x - Math.min(34, Math.max(2, x - 14)) + 11}cqw` }} onClick={() => setN(text[0].length)}>
    <div><p lang="ro">{done ? <WordText text={text[0]} /> : <><span aria-hidden="true">{text[0].slice(0, n)}</span><span className="ghost" aria-hidden="true">{text[0].slice(n)}</span></>}</p><small className={done ? '' : 'ghost'}>{text[1]}</small></div>
    <Speaker text={text[0]} mini voice="M3" />
  </div>;
}

export default function Scene({ lit, outfit, decor = [], paint }) {
  const [now, setNow] = useState(() => new Date());
  const [me, setMe] = useState({ x: 4, dir: 1, ms: 0, act: null, mood: 'happy' });
  const [say, setSay] = useState(null); const [tram, setTram] = useState(''); const [egg, setEgg] = useState('');
  const timers = useRef(new Set()); const free = useRef(true); const pos = useRef(4);
  const later = (f, ms) => { const t = setTimeout(() => { timers.current.delete(t); f(); }, ms); timers.current.add(t); return t; };
  const talk = (t) => { const id = Math.random(); setSay({ t, id }); later(() => setSay((s) => (s?.id === id ? null : s)), 9000 + t[0].length * 40); };
  const walk = (to, then, fast) => {
    const ms = calm() ? 0 : Math.abs(to - pos.current) * (fast ? 24 : 75);
    setMe({ x: to, dir: to < pos.current ? -1 : 1, ms, act: 'walk', mood: 'happy' }); pos.current = to; later(then, ms + 60);
  };
  // Der Tag eines Tramführers: gehen, etwas tun, manchmal selber eine Runde fahren
  const live = () => {
    if (!free.current) return; if (document.hidden) { later(live, 3000); return; }
    if (Math.random() < 0.12 && !calm()) { drive(true); return; }
    walk(rnd(0, 74), () => { if (!free.current) return; const [act, mood, s] = any(DOES); setMe((m) => ({ ...m, ms: 0, act, mood })); later(live, s * 1000); });
  };
  const drive = (aboard) => {
    if (tram || (!aboard && !free.current)) return; free.current = false;
    const go = () => { sfx('bell'); setTram(aboard ? 'go aboard' : 'go'); later(() => { setTram(''); free.current = true; live(); }, calm() ? 600 : 7200); };
    if (aboard) walk(26, go); else { talk(any(EGGS.tram)); go(); if (!calm()) walk(0, () => setMe((m) => ({ ...m, ms: 0, act: null, mood: 'sad' })), true); }
  };
  const fun = (name, ms) => { if (egg) return; setEgg(name); talk(any(EGGS[name])); sfx(name === 'clock' ? 'ring' : 'tap'); later(() => setEgg(''), ms); };
  useEffect(() => {
    const all = timers.current; free.current = true;
    later(() => talk(line(new Date())), 900); later(live, 3500);
    const clock = setInterval(() => setNow(new Date()), 20000);
    const chat = setInterval(() => { if (!document.hidden && free.current) talk(line(new Date())); }, 28000);
    return () => { clearInterval(clock); clearInterval(chat); all.forEach(clearTimeout); all.clear(); };
  }, []); // eslint-disable-line

  const sun = sunAt(now); const c = sky(sun.alt); const min = now.getMinutes(); const hour = (now.getHours() % 12) + min / 60;
  const has = (k) => decor.includes(k); const color = PAINTS[paint]?.[2] || '#3763a8';
  const press = (f, label) => ({ role: 'button', 'aria-label': label, tabIndex: 0, onClick: f, onKeyDown: (e) => e.key === 'Enter' && f(), style: { cursor: 'pointer' } });
  const night = 1 - c.light; const moonX = 60 + (((now.getHours() + 8) % 24) + min / 60) * 18;
  return (
    <div className={`scene ${egg ? `egg-${egg}` : ''}`}>
      <svg viewBox="0 -56 393 336" aria-label={`Kulturpalast in Iași, ${lit} von ${WINDOWS.length} Fenstern leuchten`}>
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.top} /><stop offset="1" stopColor={c.low} /></linearGradient></defs>
        <rect y="-56" width="393" height="246" fill="url(#sky)" />
        {c.stars > 0 && <g fill="#efe9de" opacity={c.stars}>{STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} className={i % 3 ? '' : 'twinkle'} />)}</g>}
        {sun.alt > -5 && <g {...press(() => fun('sun', 2400), 'Sonne')}><circle cx={sun.x} cy={sun.y} r="30" fill="transparent" /><circle className="sun" cx={sun.x} cy={sun.y} r="17" fill={mix('#f08a4b', '#ffd766', Math.min(1, Math.max(0, sun.alt / 14)))} /></g>}
        {sun.alt < -3 && <g {...press(() => fun('moon', 2400), 'Mond')} className="moon"><circle cx={Math.min(350, moonX)} cy="-18" r="26" fill="transparent" /><path transform={`translate(${Math.min(350, moonX)} -18)`} d="M4-14A14 14 0 1 0 14 5 11 11 0 0 1 4-14z" fill="#f1ead8" /></g>}
        <g fill={c.cloud} opacity={0.35 + c.light * 0.55}><path className="cloud" d="M40-14q4-14 18-10 8-12 20-2 14-2 14 12z" /><path className="cloud slow" d="M250 22q4-12 16-8 8-11 19-2 12-1 12 10z" /></g>
        {has('balon') && <g className="float"><path d="M318-30c16 0 26 12 24 26-2 12-14 20-19 28h-10c-5-8-17-16-19-28-2-14 8-26 24-26z" fill="#b5413c" /><path d="M318-30c7 0 11 12 10 26-1 12-5 20-7 28h-6c-2-8-6-16-7-28-1-14 3-26 10-26z" fill="#f3c05f" /><path d="M313 26h10v8h-10z" fill="#6d442c" /></g>}
        <g {...press(() => fun('palace', 2600), 'Kulturpalast')}>
          <path d="M52 122l8-20h102l8 20zM341 122l-8-20H231l-8 20z" fill={c.roof} />
          <path d="M12 106L33 72l21 34zM381 106l-21-34-21 34z" fill={c.roof} />
          <path d="M14 106h38v12h114V98h12V48h37v50h12v20h114v-12h38v78H14z" fill={c.wall} />
          <path d="M176 48L196.5 4 217 48zM172 50l5-16 5 16zM211 50l5-16 5 16z" fill={c.roof} />
          <path d="M14 118h38M166 98h61M341 118h38" stroke={c.edge} strokeWidth="2" />
          <path d="M188 184v-16q0-6 8.5-11 8.5 5 8.5 11v16z" fill={c.edge} />
          {WINDOWS.map((w, i) => <path key={i} d={arch(w)} className="win" fill={i < lit ? '#f9cb6b' : c.edge} />)}
        </g>
        {has('lumini') && <g className="lights">{Array.from({ length: 22 }, (_, i) => <circle key={i} cx={18 + i * 17} cy={i > 8 && i < 13 ? 100 : 119 + Math.sin(i * 1.6) * 3} r="2.6" fill={['#f3c05f', '#e0605a', '#6fb3e0'][i % 3]} style={{ animationDelay: `${(i % 4) * 300}ms` }} />)}</g>}
        {has('steag') && <g className="flag"><path d="M196.5 6v-34" stroke={c.edge} strokeWidth="2" /><path d="M197.5-28h8v15h-8z" fill="#2b4f9e" /><path d="M205.5-28h8v15h-8z" fill="#f3c05f" /><path d="M213.5-28h8v15h-8z" fill="#b8323a" /></g>}
        {has('barza') && <g><path d="M96 102q12-9 26 0z" fill="#6d5238" /><path d="M108 96V84M112 96V84" stroke="#c8533a" strokeWidth="2" /><path d="M98 78q10-10 22 0-6 10-16 8z" fill="#efe9de" /><path d="M98 78l-5 6 9 2z" fill="#23252a" /><path d="M118 78q2-10 4-14" stroke="#efe9de" strokeWidth="4" strokeLinecap="round" /><path d="M123 61l11 4-11 1z" fill="#c8533a" /></g>}
        <g {...press(() => fun('clock', 3600), 'Turmuhr')}>
          <circle cx="196.5" cy="68" r="22" fill="transparent" /><circle cx="196.5" cy="68" r="11" fill="#efe9de" />
          <g stroke="#17181a" strokeWidth="2" strokeLinecap="round">
            <g className="hand h"><path d="M196.5 68v-5" transform={`rotate(${hour * 30} 196.5 68)`} /></g><g className="hand m"><path d="M196.5 68v-8" transform={`rotate(${min * 6} 196.5 68)`} /></g>
          </g>
        </g>
        <path d="M0 184h393v96H0z" fill={c.ground} /><path d="M0 184h393" stroke={c.roof} strokeWidth="2" /><path d="M0 192h393" stroke={c.wire} />
        {has('brad') && <g><path d="M30 130l16 26h-9l14 24H9l14-24h-9z" fill="#2f6b4a" /><path d="M27 180h6v8h-6z" fill="#6d442c" /><path d="M30 122l2.5 5 5.5.5-4 4 1 5.5-5-3-5 3 1-5.5-4-4 5.5-.5z" fill="#f3c05f" /><g fill="#e0605a"><circle cx="24" cy="162" r="2.5" /><circle cx="36" cy="170" r="2.5" /><circle cx="31" cy="148" r="2.5" /></g></g>}
        {has('felinar') && <g><path d="M100 272V196" stroke="#26282d" strokeWidth="4" /><path d="M92 180h16l-3 18H95z" fill={mix('#d9d3c4', '#ffd98a', night)} /><path d="M90 180l10-8 10 8z" fill="#26282d" />{night > 0.5 && <circle cx="100" cy="190" r="22" fill="#f3c05f" opacity=".14" />}</g>}
        {has('banca') && <g stroke="#7a5233" strokeWidth="5" strokeLinecap="round"><path d="M40 238h48M40 247h48M38 257h52" /><path d="M46 258v14M82 258v14" stroke="#26282d" strokeWidth="3" /></g>}
        <g className={`tram ${tram}`} {...press(() => drive(false), 'Tram')}>
          <path d="M248 192l16 18 16-18" fill="none" stroke={c.wire} strokeWidth="2" />
          <rect x="112" y="210" width="300" height="60" rx="10" fill="#efe9de" />
          <path d="M112 248h300v12q0 10-10 10H122q-10 0-10-10z" fill={color} />
          <rect x="122" y="218" width="48" height="24" rx="4" fill="#26282d" />
          {tram.includes('aboard') && <g transform="translate(130 216) scale(.17)"><circle cx="40" cy="50" r="19" fill="#94603f" /><circle cx="160" cy="50" r="19" fill="#b27a54" /><path d="M100 22c42 0 67 30 69 64 2 35-29 66-69 66s-71-31-69-66c2-34 27-64 69-64z" fill="#94603f" /><ellipse cx="100" cy="107" rx="31" ry="22" fill="#dcb88f" /><circle cx="68" cy="86" r="9" /><circle cx="132" cy="86" r="9" /><path d="M50 46C48 18 74 6 100 6s52 12 50 40c-30-9-70-9-100 0z" fill="#4a5568" /></g>}
          {[182, 226, 270, 314, 358].map((x) => <rect key={x} x={x} y="218" width="36" height="24" rx="4" fill={mix('#8fb0c4', '#f3c05f', night)} />)}
          <g fill="#37383d"><circle cx="156" cy="271" r="6" /><circle cx="180" cy="271" r="6" /><circle cx="330" cy="271" r="6" /><circle cx="354" cy="271" r="6" /></g>
        </g>
        <path d="M0 278h393" stroke="#4a4b50" strokeWidth="3" />
        {has('flori') && <g>{[[8, '#e0605a'], [18, '#f3c05f'], [27, '#efe9de'], [36, '#c77fb8']].map(([x, f], i) => <g key={x}><path d={`M${x} 276v-${12 + (i % 2) * 4}`} stroke="#3f7d5a" strokeWidth="2" /><circle cx={x} cy={262 - (i % 2) * 4} r="4.5" fill={f} /></g>)}</g>}
        {has('pisica') && <g className="cat"><path d="M352 276q-2-18 8-22l-1-8 6 5h6l6-5-1 9q8 6 5 21z" fill="#2c2b2e" /><circle cx="365" cy="256" r="1.5" fill="#f3c05f" /><circle cx="371" cy="256" r="1.5" fill="#f3c05f" /><path className="tail" d="M380 272q12-2 8-14" fill="none" stroke="#2c2b2e" strokeWidth="4" strokeLinecap="round" /></g>}
      </svg>
      {!tram.includes('aboard') && <button type="button" className={`scene-bear ${me.act === 'walk' ? 'walking' : ''}`} style={{ left: `${me.x}%`, transitionDuration: `${me.ms}ms` }} aria-label="Mihai antippen" onClick={() => talk(line(new Date()))}>
        <span style={{ transform: `scaleX(${me.act === 'walk' ? me.dir : 1})` }}><Bear size={88} outfit={outfit} mood={me.mood}>{THINGS[me.act]}</Bear></span>
      </button>}
      {say && <Bubble key={say.id} text={say.t} x={pos.current} />}
    </div>
  );
}
