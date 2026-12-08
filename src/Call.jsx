import React, { useEffect, useRef, useState } from 'react';
import { Btn, Icon } from './ui.jsx';
import { SCENARIOS } from './content.js';
import { script } from './talk.js';
import { talkOf } from './content/talk.js';
import { GROUPS } from './content/more-calls.js';
import { FIGHTS, HARD_ROLES, MORE_ROLES } from './content/calls.js';
import * as E from './engine.js';
import { getKey, update, useStore } from './store.js';
import { callMode, canPlay, pcm16, record, say, sfx, stop } from './audio.js';
import { canListen, canSpeak, hasLine, listen, prepare, wake } from './voice.js';
import { errorText, mood, roleplay } from './ai.js';
import { WordText, closeWord } from './Word.jsx';
import { Kit, useVoice } from './Kit.jsx';
import { Back, Item } from './Practice.jsx';

// Nur sachliche Alltagsrollen, keine Familie und keine Freunde: das Telefon ist zum Üben da, nicht für Gefühle
const PRIVATE = ['bunica', 'prieteni', 'cearta', 'nunta', 'strain', 'politica'];
const ROLES = [...SCENARIOS.filter((s) => !PRIVATE.includes(s.id)), ...MORE_ROLES];
const any = (l) => l[Math.floor(Math.random() * l.length)];

export function Calls({ onClose }) {
  const st = useStore(); useVoice();
  const [room, setRoom] = useState(null); const [ai, setAi] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [room, ai]);
  if (room) return <Room key={room.id} sc={room} st={st} onClose={() => setRoom(null)} />;
  const role = (more) => (s) => <Item key={s.id} icon={more?.fight ? 'drama' : 'phone'} title={s.title} sub={s.open} onClick={() => getKey() && setRoom({ ...s, ...more, ai: true, v: /^(o|doamna)\s/.test(s.role) ? 'F5' : 'M1' })} />;
  const tabs = <div className="tabs" role="tablist"><button type="button" role="tab" aria-selected={!ai} onClick={() => setAi(false)}>Offline</button><button type="button" role="tab" aria-selected={ai} onClick={() => setAi(true)}>Mit KI</button></div>;
  return <div className="full calls"><Back to="Üben" onClick={onClose} /><h1>Telefonieren</h1>{tabs}
    {!ai ? <>
      <p className="second">Feste Situationen mit wechselnden Sätzen. Nichts verlässt dein Handy, ausser du lässt einen Satz der Figur online übersetzen.</p>
      {!canListen() && <><Kit kit="ear" /><p className="muted small">Ohne das Ohr kannst du tippen</p></>}
      {GROUPS.map(([title, list]) => <section key={title}><h2 className="sec">{title}</h2>{list.map((c) => <Item key={c.id} icon={c.fight ? 'drama' : 'phone'} title={c.title} sub={c.de} onClick={() => setRoom(c)} end={st.calls[c.id] ? <small className="muted">{st.calls[c.id]} ×</small> : null} />)}</section>)}
    </> : !st.settings.aiCall ? <div className="panel">
      <h2>Was die KI bekommt</h2>
      <ul className="phrases">
        <li><b>Deine Stimme bleibt hier</b><span className="second">Das Handy macht selber Text daraus</span></li>
        <li><b>Der Text geht an Anthropic</b><span className="second">Alles, was du im Gespräch sagst oder tippst, damit die KI antworten kann. Anthropic kann ihn eine Zeit lang speichern, sag also keine echten Namen oder Adressen.</span></li>
        <li><b>Nicht zum Trainieren</b><span className="second">Laut den Geschäftsbedingungen für die API trainiert Anthropic nicht mit diesen Texten. Dein Lernprofil wird nicht mitgeschickt.</span></li>
      </ul>
      <Btn className="wide" onClick={() => update((s) => { s.settings.aiCall = true; })}>Einverstanden, einschalten</Btn>
    </div> : <>
      <p className="second">Freies Gespräch, nur der Text geht an Anthropic</p>
      {!getKey() && <p className="tip"><Icon n="bulb" /><span>Dafür braucht es deinen API-Key, trag ihn im Depot unter Profil ein</span></p>}
      {!canListen() && <Kit kit="ear" />}{!canSpeak() && <Kit kit="voice" />}
      <h2 className="sec">Alltag</h2>{ROLES.map(role())}
      <h2 className="sec">Streiten und fluchen</h2><p className="second">Hier darfst du alles aus dem Fluchkurs benutzen. Die Figur teilt auch aus.</p>{FIGHTS.map(role({ fight: true }))}
      <h2 className="sec">C1 und C2</h2>{HARD_ROLES.map(role({ hard: true }))}
      <Btn kind="ghost" className="wide" onClick={() => update((s) => { s.settings.aiCall = false; })}>KI-Gespräche ausschalten</Btn>
    </>}
  </div>;
}

/* ---------- Wer am anderen Ende spricht ---------- */
const split = (t) => { const [ro, ...de] = t.split(/\n\s*---\s*(?:\n|$)/); return { who: 'bot', ro: ro.trim(), de: de.join(' ').trim() }; };
function live(sc) {
  let msgs = []; const how = mood();
  return { first: () => [sc.open], help: () => [], reply: async (text, onText) => {
    const next = [...msgs, { role: 'user', content: text }];
    const r = await roleplay(sc, how, next, (all) => onText(split(all)));
    msgs = [...next, { role: 'assistant', content: r.content }]; const b = split(r.text);
    return { lines: [b.ro], de: b.de };
  } };
}

const SAY = { ring: 'Es klingelt', talk: 'Spricht', idle: 'Du bist dran', rec: 'Ich höre', think: 'Moment', end: 'Aufgelegt' };
function Room({ sc, st, onClose }) {
  const [brain] = useState(() => (sc.ai ? live(sc) : script(sc)));
  const [log, setLog] = useState([]); const [phase, setPhase] = useState('ring'); const [text, setText] = useState(''); const [help, setHelp] = useState(null);
  const [err, setErr] = useState(''); const [typing, setTyping] = useState(!canListen()); const [hide, setHide] = useState(false); const [sec, setSec] = useState(0); const [xp, setXp] = useState(0); const [lost, setLost] = useState(false);
  const hum = useRef(null); const on = useRef(true); const rec = useRef(null); const type = useRef(typing); const turns = useRef(0); const began = useRef(Date.now()); const bottom = useRef(null);
  type.current = typing;
  useEffect(() => { bottom.current?.scrollIntoView({ block: 'end' }); }, [log, phase, help]);
  useEffect(() => { if (phase === 'end') return undefined; const t = setInterval(() => setSec(Math.floor((Date.now() - began.current) / 1000)), 1000); return () => clearInterval(t); }, [phase === 'end']); // eslint-disable-line

  const speak = async (lines, shown, rate = 1) => {
    setPhase('talk');
    for (const ro of lines) {
      if (!on.current) return false;
      if (!shown) setLog((l) => [...l, { who: 'bot', ro }]);
      if (canPlay(ro)) await say(ro, { voice: sc.v, rate }); else await new Promise((r) => setTimeout(r, 400));
    }
    return on.current;
  };
  // App im Hintergrund: nicht weiter zuhören, danach geht es mit «Reden» weiter
  useEffect(() => { const f = () => document.hidden && rec.current?.drop?.(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  const turn = () => { setPhase('idle'); if (!type.current) hear(); };
  useEffect(() => {
    on.current = true; callMode(true); sfx('ring'); if (!sc.ai) { prepare(`call-${sc.id}`); prepare('talk'); }
    if (canListen()) wake('ear').catch(() => {});
    const t = setTimeout(async () => { if (await speak(brain.first())) turn(); }, 1300);
    return () => { on.current = false; clearTimeout(t); rec.current?.stop(); stop(); callMode(false); closeWord(); const n = turns.current; if (n) update((s) => E.act(s, 'out', Math.min(20, (Date.now() - began.current) / 6e4))); };
  }, []); // eslint-disable-line

  // Hört zu, bis man fertig geredet hat. Die Aufnahme wird auf dem Gerät zu Text und dann verworfen.
  async function hear() {
    if (rec.current || !on.current) return;
    setErr(''); setHelp(null);
    let floor = 0.02; let spoke = false; let quiet = Date.now(); const t0 = Date.now(); let r;
    const level = (v) => {
      const now = Date.now(); if (now - t0 < 250) return; if (!spoke) floor = Math.min(floor, Math.max(0.003, v));
      if (v > Math.max(0.012, floor * 3)) { spoke = true; quiet = now; }
      if ((spoke && now - quiet > 1400) || (!spoke && now - t0 > 9000) || now - t0 > 25000) finish();
    };
    let closing = false;
    const finish = async (drop) => {
      if (closing || !r) return; closing = true; const c = await r.stop(); rec.current = null; if (!on.current) return;
      if (drop || !spoke) { setPhase('idle'); return; }
      setPhase('think');
      const hums = sc.ai ? null : talkOf(sc).hum; // kurzes «Aha», während das Handy noch rechnet
      const h = hums && Math.random() < 0.5 && any(hums); hum.current = h && hasLine(h) ? say(h, { voice: sc.v }) : null;
      try { const { text: said } = await listen(await pcm16(c.buf)); if (!on.current) return; await hum.current; if (!on.current) return; if (said.trim()) send(said.trim(), true); else { setPhase('idle'); setErr('Nicht verstanden. Sag es nochmal.'); } } catch { if (on.current) { setPhase('idle'); setTyping(true); setErr('Die Spracherkennung läuft gerade nicht. Du kannst tippen.'); } }
    };
    try { rec.current = { stop: () => {} }; r = await record({ onLevel: level }); rec.current = { stop: () => r.stop(), finish: () => { spoke = true; finish(); }, drop: () => finish(true) }; if (!on.current) { r.stop(); return; } if (type.current) { finish(true); return; } setPhase('rec'); } catch { rec.current = null; if (on.current) { setPhase('idle'); setTyping(true); setErr('Kein Mikrofon-Zugriff. Du kannst tippen.'); } }
  }
  async function send(said, heard) {
    setText(''); setErr(''); setHelp(null); setPhase('think'); let before; setLog((l) => { before = l; return [...l, { who: 'me', ro: said }]; });
    try {
      const out = await brain.reply(said, sc.ai ? (b) => on.current && setLog([...before, { who: 'me', ro: said }, b]) : heard); if (!on.current) return;
      if (out.meant) setLog((l) => [...l.slice(0, -1), { ...l.at(-1), meant: out.meant }]);
      turns.current++; if (!out.miss && !out.side && !out.lost) { setXp((x) => x + 3); update((s) => { E.addXp(s, 3); E.newBadges(s); }); }
      if (sc.ai) setLog([...before, { who: 'me', ro: said }, { who: 'bot', ro: out.lines[0], de: out.de }]);
      if (!await speak(out.lines, sc.ai, out.slow ? 0.8 : 1)) return;
      if (out.lost) { setLost(true); setPhase('end'); return; }
      if (out.end) { setPhase('end'); sfx('win'); setXp((x) => x + 10); update((s) => { s.calls[sc.id] = (s.calls[sc.id] || 0) + 1; E.bump(s, 'calls', 1); E.addXp(s, 10); E.newBadges(s); }); return; }
      if (out.miss > 1) setHelp(brain.help());
      turn(); if (out.miss > 1) setHelp(brain.help());
    } catch (e) { if (!on.current) return; setLog(before); setText(said); setTyping(true); setPhase('idle'); setErr(errorText(e)); }
  }
  const hang = () => {
    if (sc.ai && turns.current >= 4) update((s) => { s.calls[sc.id] = (s.calls[sc.id] || 0) + 1; E.bump(s, 'calls', 1); E.newBadges(s); });
    onClose();
  };
  const mic = () => { if (phase === 'rec') rec.current?.finish?.(); else if (phase === 'talk') { stop(); } else if (phase === 'idle') hear(); };
  return (
    <div className="full chat call">
      <header className="call-top"><h2>{sc.title}</h2><p className="second" role="status">{SAY[phase]} · {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</p></header>
      <main className="chat-log">
        {log.map((m, i) => <div key={i} className={`msg ${m.who}`}>
          <p lang="ro">{hide && m.who === 'bot' && phase !== 'end' ? <button type="button" onClick={() => setHide(false)}>Text zeigen</button> : <WordText text={m.ro} net={m.who === 'me' ? 'no' : 'ask'} />}</p>
          {m.who === 'bot' && canPlay(m.ro) && phase !== 'talk' && phase !== 'rec' && <button type="button" className="icon-btn" aria-label="Nochmal anhören" onClick={() => say(m.ro, { voice: sc.v })}><Icon n="play" /></button>}
          {m.meant && <p className="coach"><Icon n="ear" /><span>Verstanden als <b lang="ro">{m.meant}</b></span></p>}
          {m.de && <p className="coach"><Icon n="bulb" /><span>{m.de}</span></p>}
        </div>)}
        {help?.length > 0 && <div className="tip"><Icon n="bulb" /><span>Zum Beispiel:{help.map(([ro, de]) => <span key={ro} className="ex"><b lang="ro">{ro}</b><small>{de}</small></span>)}</span></div>}
        {err && <p className="error" role="alert">{err}</p>}
        <div ref={bottom} />
      </main>
      {phase === 'end' ? <div className="call-end"><p className="second">{lost ? `${sc.who} hat aufgelegt, du warst zu frech` : `Gespräch geschafft, +${xp} XP`}</p><Btn className="wide" onClick={onClose}>Fertig</Btn></div> : <>
        {typing && <form className="chat-in" onSubmit={(e) => { e.preventDefault(); if (text.trim() && phase === 'idle') send(text.trim()); }}>
          <input className="input" lang="ro" value={text} onChange={(e) => setText(e.target.value)} placeholder="Scrie pe română" aria-label="Antwort" autoCapitalize="none" autoCorrect="off" spellCheck="false" />
          <button type="submit" className="play" aria-label="Senden" disabled={phase !== 'idle' || !text.trim()}><Icon n="send" /></button>
        </form>}
        <div className="call-bar">
          <button type="button" aria-pressed={hide} onClick={() => setHide(!hide)}><i><Icon n="ear" /></i>Nur hören</button>
          {!sc.ai && <button type="button" disabled={phase === 'ring'} onClick={() => setHelp(help ? null : brain.help())}><i><Icon n="bulb" /></i>Hinweis</button>}
          {!typing && <button type="button" className={`call-mic ${phase === 'rec' ? 'on' : ''}`} disabled={phase === 'think' || phase === 'ring'} onClick={mic}><i><Icon n={phase === 'rec' ? 'check' : phase === 'talk' ? 'stop' : 'mic'} /></i>{phase === 'rec' ? 'Fertig' : phase === 'talk' ? 'Stopp' : 'Reden'}</button>}
          <button type="button" aria-pressed={typing} disabled={!canListen()} onClick={() => { if (!typing) rec.current?.drop?.(); setTyping(!typing); }}><i><Icon n={typing ? 'mic' : 'keys'} /></i>{typing ? 'Sprechen' : 'Tippen'}</button>
          <button type="button" className="call-off" onClick={hang}><i><Icon n="hang" /></i>Auflegen</button>
        </div>
      </>}
    </div>
  );
}
