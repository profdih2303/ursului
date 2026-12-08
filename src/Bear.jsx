import React from 'react';

// Mihai, Tramführer in Iași. Das Licht kommt von rechts, wie von einer Strassenlaterne.
const FUR = '#94603f'; const LIT = '#b27a54'; const DEEP = '#6d442c'; const SNOUT = '#dcb88f'; const INK = '#21150e';

const HATS = {
  sapca: <g>
    <path d="M50 46C48 18 74 6 100 6s52 12 50 40c-30-9-70-9-100 0z" fill="#4a5568" />
    <path d="M128 12c14 6 23 17 22 34l-12-3c2-12-1-22-10-31z" fill="#64718a" />
    <path d="M48 45c32-11 72-11 104 0l-1 11c-32-10-70-10-102 0z" fill="#2b323e" />
    <path d="M60 55c24-8 56-8 80 0-6 10-22 12-40 12s-34-2-40-12z" fill="#171b22" />
    <circle cx="100" cy="26" r="7" fill="#f3c05f" />
  </g>,
  caciula: <g>
    <path d="M50 54C46 12 72-6 104-6c30 2 50 22 46 60-30-11-70-11-100 0z" fill="#3b3836" />
    <path d="M124-1c20 8 29 28 26 55l-14-4c2-22-2-38-12-51z" fill="#55504d" />
  </g>,
  pai: <g>
    <path d="M62 44C60 14 78 2 100 2s40 12 38 42z" fill="#e0b25a" /><path d="M61 36c24-7 54-7 78 0v10c-24-7-54-7-78 0z" fill="#b5413c" />
    <path d="M22 54c40-20 116-20 156 0-40 12-116 12-156 0z" fill="#cf9d43" />
  </g>,
  bucatar: <g>
    <path d="M60 44C34 40 36 6 64 10 72-10 128-10 136 10c28-4 30 30 4 34z" fill="#efe9de" /><path d="M58 42c26-8 58-8 84 0v14c-26-8-58-8-84 0z" fill="#d9d1c0" />
  </g>,
  casti: <g>
    <path d="M36 78C30 4 170 4 164 78" fill="none" stroke="#23252a" strokeWidth="11" /><rect x="20" y="62" width="24" height="42" rx="11" fill="#b5413c" /><rect x="156" y="62" width="24" height="42" rx="11" fill="#b5413c" />
  </g>,
  coroana: <g>
    <path d="M62 48L54 8l24 16 22-28 22 28 24-16-8 40c-24-8-52-8-76 0z" fill="#f3c05f" />
    <path d="M62 48c24-8 52-8 76 0l2-10c-26-8-54-8-80 0z" fill="#c8923a" />
  </g>,
};

export default function Bear({ mood = 'happy', size = 120, outfit, head, children }) {
  const up = mood === 'cheer';
  const closed = up || mood === 'sleep';
  const hat = HATS[outfit] || HATS.sapca;
  const face = (
    <g className="bear-head">
      <circle cx="40" cy="50" r="19" fill={FUR} /><circle cx="40" cy="51" r="9" fill={DEEP} />
      <circle cx="160" cy="50" r="19" fill={LIT} /><circle cx="160" cy="51" r="9" fill={DEEP} />
      <path d="M100 22c42 0 67 30 69 64 2 35-29 50-69 50s-71-15-69-50c2-34 27-64 69-64z" fill={FUR} />
      <path d="M136 31c21 12 32 33 33 55 1 23-12 38-33 45 17-22 19-69 0-100z" fill={LIT} />
      <ellipse cx="100" cy="107" rx="31" ry="22" fill={SNOUT} />
      {closed
        ? <path d={up ? 'M60 88q8-10 16 0M124 88q8-10 16 0' : 'M60 84q8 7 16 0M124 84q8 7 16 0'} fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        : <g fill={INK}><circle cx="68" cy="86" r="6.5" /><circle cx="132" cy="86" r="6.5" /></g>}
      {mood === 'sad' && <path d="M56 76l14-6M144 76l-14-6" stroke={DEEP} strokeWidth="5" strokeLinecap="round" />}
      {mood === 'think' && <path d="M58 73l16 1M126 70l15-4" stroke={DEEP} strokeWidth="5" strokeLinecap="round" />}
      <path d="M88 97c0-5 6-7 12-7s12 2 12 7-7 10-12 10-12-5-12-10z" fill={INK} />
      {up
        ? <path d="M86 112c9 4 19 4 28 0-1 10-7 14-14 14s-13-4-14-14z" fill="#7d2f2a" />
        : <path d={mood === 'sad' ? 'M91 120q9-7 18 0' : 'M100 107v5M89 112q5 7 11 1 6 6 11-1'} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />}
      {outfit === 'ochelari' && <path d="M50 76h42v8a14 14 0 0 1-14 14H66a16 16 0 0 1-16-16zM108 76h42v6a16 16 0 0 1-16 16h-12a14 14 0 0 1-14-14zM90 76h20v5H90z" fill="#14161a" />}
      {outfit === 'mustata' && <path d="M100 110c-8-6-28-6-38 6 12 4 28 6 38-2 10 8 26 6 38 2-10-12-30-12-38-6z" fill="#3b2416" />}
      {hat}
    </g>
  );
  if (head) return <svg className="bear" width={size} height={size * 0.75} viewBox="16 -8 168 150" aria-hidden="true">{face}</svg>;
  return (
    <svg className={`bear bear-${mood}`} width={size} height={size * 1.15} viewBox="0 -10 200 230" role="img" aria-label="Mihai, der Bär">
      <g className="bear-all">
        {outfit === 'dracula' && <path d="M58 116L22 206q20-8 34 4 22-10 44 0 22-10 44 0 14-12 34-4l-36-90z" fill="#5d1620" />}
        <path d="M100 116c44 0 56 42 54 74-1 18-24 20-54 20s-53-2-54-20c-2-32 10-74 54-74z" fill={FUR} />
        <path d="M128 124c20 12 28 42 26 66-1 14-14 18-32 19 18-18 22-58 6-85z" fill={LIT} />
        {outfit === 'ie' && <g><path d="M56 138c28 14 60 14 88 0 10 18 12 40 9 60-30 14-76 14-106 0-3-20-1-42 9-60z" fill="#efe9de" /><path d="M78 148v54M122 148v54M66 150v44M134 150v44" stroke="#b5413c" strokeWidth="5" strokeDasharray="5 4" /><path d="M86 146q14 8 28 0" stroke="#23252a" strokeWidth="4" fill="none" /></g>}
        <path d="M70 136c18 12 42 12 60 0-2 18-14 27-30 27s-28-9-30-27z" fill={SNOUT} />
        <path d={up ? 'M54 150C34 142 20 120 22 102c1-9 14-10 18-2 5 14 14 24 26 30z' : 'M60 134c-17 10-26 32-23 50 2 10 17 10 20 0 2-14 7-24 15-32z'} fill={DEEP} />
        <path d={up ? 'M146 150c20-8 34-30 32-48-1-9-14-10-18-2-5 14-14 24-26 30z' : 'M140 134c17 10 26 32 23 50-2 10-17 10-20 0-2-14-7-24-15-32z'} fill={DEEP} />
        <g className="foot"><ellipse cx="70" cy="203" rx="21" ry="13" fill={DEEP} /><ellipse cx="70" cy="205" rx="10" ry="6" fill={SNOUT} /></g>
        <g className="foot r"><ellipse cx="130" cy="203" rx="21" ry="13" fill={DEEP} /><ellipse cx="130" cy="205" rx="10" ry="6" fill={SNOUT} /></g>
        {face}
        {outfit === 'fular' && <g><path d="M54 126c28 15 64 15 92 0l3 15c-32 17-66 17-98 0z" fill="#3763a8" /><path d="M116 142h20l3 38h-20z" fill="#3763a8" /><path d="M118 164h20l1 8h-20z" fill="#efe9de" /></g>}
        {outfit === 'papion' && <path d="M100 142l-28-13v27zM100 142l28-13v27z" fill="#b5413c" />}
        {children}
      </g>
    </svg>
  );
}
