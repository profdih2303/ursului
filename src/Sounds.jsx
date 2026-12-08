import React, { useEffect, useRef, useState } from 'react';
import Bear from './Bear.jsx';
import { Btn, Icon, Speaker, Windows } from './ui.jsx';
import { NATIVE } from './content/native.js';
import * as E from './engine.js';
import { update, useStore } from './store.js';
import { canPlay, say, sfx, stop } from './audio.js';
import { voicesOf } from './voice.js';
import { useVoice } from './Kit.jsx';
import { Back, Item } from './Practice.jsx';
import { Iasi, Studio } from './Accent.jsx';

const share = (p) => (p ? (p.ok / p.n) * Math.min(1, p.n / 20) : 0);

export function Accent({ start }) {
  const st = useStore(); useVoice();
  const [view, setView] = useState(null);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  const back = () => setView(null);
  if (view === 'iasi') return <Iasi start={start} back={back} studio={() => setView('studio')} />;
  if (view === 'studio') return <Studio onClose={() => setView('iasi')} />;
  if (view === 'shadow') return <Shadow st={st} back={back} />;
  if (view?.quiz) return <EarTest list={view.quiz} back={() => setView(view.from || null)} />;
  if (view) return <Sound n={view} start={start} back={back} quiz={() => setView({ quiz: [view], from: view })} />;
  const withPairs = NATIVE.filter((n) => n.pairs.length);
  const next = withPairs.reduce((a, b) => (share(st.pairs[b.id]) < share(st.pairs[a.id]) ? b : a));
  return (
    <div className="screen pad">
      <h1>Akzent</h1>
      <div className="panel feature">
        <div><h2>{next.title}</h2><p className="second">{next.de}</p><Btn onClick={() => setView(next)}>Üben</Btn></div>
        <Bear size={104} outfit={st.outfit} />
      </div>
      <p className="second">Was einen Schweizer Akzent verrät, ein Laut nach dem anderen. Erst hören, dann sprechen.</p>
      <ul className="list" style={{ marginTop: 12 }}>{NATIVE.map((n) => <li key={n.id}><button type="button" className="item slim" onClick={() => setView(n)}><span><b>{n.title}</b><small>{n.de}</small></span>{n.pairs.length > 0 ? <Windows v={share(st.pairs[n.id])} n={5} /> : <Icon n="right" />}</button></li>)}</ul>
      <h2 className="sec">Alles zusammen</h2>
      <Item icon="ear" title="Hörtest gemischt" sub="Wortpaare mit verschiedenen Stimmen" onClick={() => setView({ quiz: withPairs })} end={<Icon n="right" />} />
      <Item icon="mic" title="Mitsprechen" sub="Gleichzeitig mit der Stimme reden" onClick={() => setView('shadow')} end={<Icon n="right" />} />
      <Item icon="cave" title="So klingt Iași" sub="Dialekt, Moldau-Wörter, echte Stimmen" onClick={() => setView('iasi')} end={<Icon n="right" />} />
    </div>
  );
}

function Sound({ n, start, back, quiz }) {
  return <div className="screen pad">
    <Back to="Akzent" onClick={back} /><h1>{n.title}</h1>
    <p>{n.hear}</p>
    <p className="tip"><Icon n="bulb" /><span>{n.how}</span></p>
    {n.pairs.length > 0 && <>
      <h2 className="sec">Hör den Unterschied</h2>
      <ul className="pairs">{n.pairs.map((p) => <li key={p[0] + p[2]}>{[[p[0], p[1]], [p[2], p[3]]].map(([w, de]) => <button type="button" key={w} disabled={!canPlay(w)} onClick={() => say(w)}><b lang="ro">{w}</b><small>{de}</small></button>)}</li>)}</ul>
      <Btn className="wide" onClick={quiz}>Hörtest</Btn>
    </>}
    <h2 className="sec">Jetzt du</h2>
    <ul className="phrases">{n.say.map(([ro, de, tip]) => <li key={ro}><div className="row"><div><b lang="ro">{ro}</b><span className="second">{de}</span></div><Speaker text={ro} mini /></div><small>{tip}</small></li>)}</ul>
    <Btn className="wide" onClick={() => start({ kind: 'accent', title: n.title, keys: n.say.map((_, i) => `${n.id}:s:${i}:speak`) })}>Nachsprechen und vergleichen</Btn>
  </div>;
}

// Hörtraining mit wechselnden Stimmen: welches der beiden Wörter war es?
const ROUNDS = 12;
const draw = (list) => {
  const pool = list.flatMap((n) => n.pairs.filter((p) => voicesOf(p[0]).length && voicesOf(p[2]).length).map((p) => ({ id: n.id, p })));
  const out = []; while (pool.length && out.length < ROUNDS) out.push(...E.shuffle(pool));
  return out.slice(0, ROUNDS).map((x) => { const w = x.p[Math.random() < 0.5 ? 0 : 2]; const v = voicesOf(w); return { ...x, w, v: v[Math.floor(Math.random() * v.length)] }; });
};
const NoClips = ({ name, back }) => <div className="screen pad"><Back to="Zurück" onClick={back} /><h1>{name}</h1><p className="second">Dafür fehlen noch Aufnahmen. Öffne die App einmal mit Internet.</p></div>;

function EarTest({ list, back }) {
  const [play] = useState(() => draw(list));
  const [i, setI] = useState(0); const [got, setGot] = useState(null); const [right, setRight] = useState(0);
  const cur = play[i]; const began = useRef(Date.now());
  useEffect(() => { window.scrollTo(0, 0); if (cur) say(cur.w, { voice: cur.v }); return stop; }, [i]); // eslint-disable-line
  const pick = (w) => {
    if (got) return; const ok = w === cur.w; setGot(w); if (ok) setRight(right + 1); sfx(ok ? 'ok' : 'bad');
    update((s) => {
      const x = s.pairs[cur.id] || { n: 0, ok: 0 }; const k = x.n >= 40 ? 0.95 : 1; // Altes verblasst
      s.pairs[cur.id] = { n: x.n * k + 1, ok: x.ok * k + (ok ? 1 : 0) };
      if (ok) { E.bump(s, 'pairs', 1); E.addXp(s, 1); }
      if (i + 1 === play.length) { E.act(s, 'form', Math.min(15, (Date.now() - began.current) / 6e4)); E.newBadges(s); }
    });
  };
  if (!play.length) return <NoClips name="Hörtest" back={back} />;
  if (!cur) return <div className="screen pad"><h1>{right} von {play.length} gehört</h1><p className="second">{right / play.length > 0.85 ? 'Dein Ohr ist bereit. Sprich die Sätze jetzt nach.' : 'Mit Raten trifft man etwa die Hälfte. Mach das jeden Tag kurz.'}</p><div style={{ marginTop: 16 }}><Windows v={right / play.length} n={ROUNDS} /></div><Btn className="wide" onClick={back}>Fertig</Btn></div>;
  return <div className="screen pad">
    <div className="row"><Back to="Beenden" onClick={back} /><span className="second">{i + 1} von {play.length}</span></div>
    <h1>Welches Wort hörst du?</h1>
    <Btn kind="soft" className="wide" onClick={() => say(cur.w, { voice: cur.v })}>Nochmal hören</Btn>
    <div className="options two-up">{[[cur.p[0], cur.p[1]], [cur.p[2], cur.p[3]]].map(([w, de]) => <button type="button" key={w} disabled={!!got} className={`opt ${got && w === cur.w ? 'good' : ''} ${got === w && w !== cur.w ? 'bad' : ''}`} onClick={() => pick(w)}><b lang="ro">{w}</b><small>{de}</small></button>)}</div>
    {got && <>
      <p className="second" role="status" style={{ marginTop: 16 }}>{got === cur.w ? 'Richtig. Hier nochmal beide:' : `Es war «${cur.w}». Vergleich beide:`}</p>
      <div className="compare">{[cur.p[0], cur.p[2]].map((w) => <Btn key={w} kind="soft" onClick={() => say(w, { voice: voicesOf(w).includes(cur.v) ? cur.v : undefined })}>{w}</Btn>)}</div>
      <Btn className="wide" onClick={() => { setGot(null); setI(i + 1); }}>Weiter</Btn></>}
  </div>;
}

const STEPS = [['Nur hören', 1], ['Langsam mitreden', 0.8], ['Im Tempo mitreden', 1], ['Nochmal, Melodie kopieren', 1]];
function Shadow({ st, back }) {
  const [list] = useState(() => { const done = E.LESSONS.filter((l) => st.stars[l.id]).flatMap((l) => l.s); return E.shuffle([...NATIVE.flatMap((n) => n.say), ...E.shuffle(done).slice(0, 30)]).filter((x) => canPlay(x[0])).slice(0, 8); });
  const [i, setI] = useState(0); const [step, setStep] = useState(-1); const live = useRef(0); const began = useRef(Date.now());
  useEffect(() => () => { live.current = -1; stop(); }, []);
  const cur = list[i];
  const run = async () => {
    const my = ++live.current; const voice = Math.random() < 0.5 ? 'M1' : 'F5';
    for (let k = 0; k < STEPS.length; k++) {
      setStep(k); const ok = await say(cur[0], { rate: STEPS[k][1], voice });
      if (my !== live.current) return; if (!ok) { setStep(-1); return; }
      await new Promise((r) => setTimeout(r, 700)); if (my !== live.current) return;
    }
    setStep(STEPS.length);
  };
  const next = () => {
    live.current++; stop(); setStep(-1); window.scrollTo(0, 0);
    if (i + 1 >= list.length) update((s) => { E.addXp(s, 10); E.act(s, 'out', Math.min(15, (Date.now() - began.current) / 6e4)); E.bump(s, 'speak', list.length); E.newBadges(s); });
    setI(i + 1);
  };
  if (!list.length) return <NoClips name="Mitsprechen" back={back} />;
  if (!cur) return <div className="screen pad"><h1>Geschafft</h1><p className="second">{list.length} Sätze mitgesprochen, +10 XP</p><Btn className="wide" onClick={back}>Fertig</Btn></div>;
  const busy = step >= 0 && step < STEPS.length;
  return <div className="screen pad">
    <div className="row"><Back to="Akzent" onClick={back} /><span className="second">{i + 1} von {list.length}</span></div>
    <h1>Mitsprechen</h1><p className="second">Kopfhörer rein und gleichzeitig reden, nicht danach</p>
    <p className="ro" lang="ro" style={{ margin: '24px 0 4px' }}>{cur[0]}</p><p className="second">{cur[1]}</p>
    <ol className="steps">{STEPS.map(([n], k) => <li key={n} className={k === step ? 'now' : k < step ? 'done' : ''}>{n}</li>)}</ol>
    {busy ? <Btn kind="soft" className="wide" onClick={() => { live.current++; stop(); setStep(-1); }}>Stopp</Btn> : <Btn className="wide" kind={step < 0 ? 'main' : 'soft'} onClick={run}>{step < 0 ? 'Start' : 'Nochmal'}</Btn>}
    <Btn className="wide" kind={step >= STEPS.length ? 'main' : 'ghost'} onClick={next}>{i + 1 < list.length ? 'Nächster Satz' : 'Fertig'}</Btn>
  </div>;
}
