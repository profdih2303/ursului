import React from 'react';
import Bear from './Bear.jsx';

// Der Kulturpalast von Iași. 24 Fenster = 18 Lektionen + 6 Kontrollen, jedes brennt nach dem Bestehen.
const WING = [33, 71, 95, 119, 143];
const WINDOWS = [
  ...WING.flatMap((x) => [[x, 152], [x, 124]]),
  [182, 138], [182, 110], [211, 138], [211, 110],
  ...WING.map((x) => 393 - x).reverse().flatMap((x) => [[x, 152], [x, 124]]),
];
const arch = ([x, y]) => `M${x - 5} ${y + 18}v-12q0-5 5-8 5 3 5 8v12z`;
const WALL = '#2a2b30'; const ROOF = '#383a41'; const EDGE = '#1c1d20';

export default function Scene({ lit, outfit, now = new Date() }) {
  const min = now.getMinutes(); const hour = (now.getHours() % 12) + min / 60;
  return (
    <div className="scene">
      <svg viewBox="0 0 393 280" role="img" aria-label={`Kulturpalast in Iași, ${lit} von ${WINDOWS.length} Fenstern leuchten`}>
        <path d="M52 122l8-20h102l8 20zM341 122l-8-20H231l-8 20z" fill={ROOF} />
        <path d="M12 106L33 72l21 34zM381 106l-21-34-21 34z" fill={ROOF} />
        <path d="M14 106h38v12h114V98h12V48h37v50h12v20h114v-12h38v78H14z" fill={WALL} />
        <path d="M176 48L196.5 4 217 48zM172 50l5-16 5 16zM211 50l5-16 5 16z" fill={ROOF} />
        <path d="M14 118h38M166 98h61M341 118h38" stroke={EDGE} strokeWidth="2" />
        <path d="M188 184v-16q0-6 8.5-11 8.5 5 8.5 11v16z" fill={EDGE} />
        <circle cx="196.5" cy="68" r="11" fill="#efe9de" />
        <g stroke="#17181a" strokeWidth="2" strokeLinecap="round">
          <path d="M196.5 68v-5" transform={`rotate(${hour * 30} 196.5 68)`} /><path d="M196.5 68v-8" transform={`rotate(${min * 6} 196.5 68)`} />
        </g>
        {WINDOWS.map((w, i) => <path key={i} d={arch(w)} fill={i < lit ? '#f3c05f' : EDGE} />)}
        <path d="M0 184h393" stroke={ROOF} strokeWidth="2" />
        <path d="M0 192h393" stroke={ROOF} />
        <path d="M248 192l16 18 16-18" fill="none" stroke="#6c6d73" strokeWidth="2" />
        <rect x="112" y="210" width="300" height="60" rx="10" fill="#efe9de" />
        <path d="M112 248h300v12q0 10-10 10H122q-10 0-10-10z" fill="#3763a8" />
        <rect x="122" y="218" width="48" height="24" rx="4" fill="#26282d" />
        {[182, 226, 270, 314, 358].map((x) => <rect key={x} x={x} y="218" width="36" height="24" rx="4" fill="#f3c05f" />)}
        <path d="M0 278h393" stroke="#4a4b50" strokeWidth="2" />
        <g fill="#37383d"><circle cx="156" cy="271" r="6" /><circle cx="180" cy="271" r="6" /><circle cx="330" cy="271" r="6" /><circle cx="354" cy="271" r="6" /></g>
      </svg>
      <div className="scene-bear"><Bear size={92} outfit={outfit} /></div>
    </div>
  );
}
