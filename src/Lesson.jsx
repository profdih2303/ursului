import React, { useEffect, useMemo, useRef, useState } from 'react';
import Bear from './Bear.jsx';
import { Btn, Confetti, Curve, Icon, Speaker, Windows } from './ui.jsx';
import { WordText, closeWord, openWord } from './Word.jsx';
import { act, clean, exercise, finish, grade, isSpeak, passMark, placementUnit, plain, spoken, tokens, trackAnswer } from './engine.js';
import { canMake, freshKeys, skillBy, skillOf } from './skills.js';
import { canListen, listen } from './voice.js';
import { UNITS } from './content.js';
import { useStore, update } from './store.js';
import { canPlay, decode, lineBuffer, pcm16, pitch, playBuffer, record, say, sfx, stop } from './audio.js';

const TITLES = { gap: 'Ergänze das Wort', err: 'Tippe auf das falsche Wort', listen: 'Was hörst du?', build: 'Sag es auf Rumänisch', dict: 'Bau nach, was du hörst', speak: 'Hör zu und sprich nach' };
const CHEERS = ['Bravo', 'Super', 'Exact', 'Foarte bine', 'Așa da', 'Perfect'];

const Gapped = ({ ro, fill, de }) => { const [a, b] = ro.split('___'); const p = { de, net: 'miss' }; return b === undefined ? <WordText text={ro} {...p} /> : <><WordText text={a} {...p} /><span className="hole">{fill || ' '}</span><WordText text={b} {...p} /></>; };

// Hinweise kommen nur auf Knopfdruck und zählen im Lernprofil als halbe Antwort.
function hintFor(ex) {
  if (ex.type === 'gap') return ex.hint;
  if (ex.type === 'pick') { const w = ex.options.find((o) => o !== ex.answer); return ex.options.length > 2 ? `Sicher falsch: ${w}` : null; }
  if (ex.type === 'dict') return `Auf Deutsch: ${ex.de}`;
  if (ex.type === 'listen') return `Wichtiges Wort: ${[...tokens(ex.ro)].sort((a, b) => b.length - a.length)[0]}`;
  if (ex.type === 'build') return `So fängt es an: ${tokens(ex.ro).slice(0, tokens(ex.ro).length > 4 ? 2 : 1).join(' ')}`;
  if (ex.type === 'err') { const w = ex.ro.split(' '); return `Der Fehler steckt in der ${w.findIndex((x) => clean(x) === clean(ex.wrong)) < w.length / 2 ? 'vorderen' : 'hinteren'} Hälfte`; }
  return null;
}
function Hint({ ex, used, use }) {
  const text = hintFor(ex); if (!text) return null;
  return used ? <p className="tip"><Icon n="bulb" /><span>{text}</span></p> : <button type="button" className="hint" onClick={use}><Icon n="bulb" />Hinweis</button>;
}

function Options({ list, value, onPick, locked, answer, ro }) {
  return <div className="options">{list.map((o) => (
    <button type="button" key={o} lang={ro ? 'ro' : 'de'} disabled={locked} onClick={() => onPick(o)} aria-pressed={value === o}
      className={`opt ${value === o ? 'sel' : ''} ${locked && o === answer ? 'good' : ''} ${locked && value === o && o !== answer ? 'bad' : ''}`}>{o}</button>
  ))}</div>;
}

function Gap({ ex, value, set, locked, submit }) {
  const ref = useRef(null);
  const add = (c) => { const el = ref.current; const p = el.selectionStart ?? el.value.length; set(el.value.slice(0, p) + c + el.value.slice(el.selectionEnd ?? p)); requestAnimationFrame(() => { el.focus(); el.setSelectionRange(p + 1, p + 1); }); };
  return <>
    {!ex.vocab && <p className="ro" lang="ro"><Gapped ro={ex.ro} fill={value} de={ex.de} /></p>}
    <input ref={ref} className="input" lang="ro" value={value || ''} disabled={locked} onChange={(e) => set(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && value?.trim() && submit()}
      placeholder="Deine Antwort" aria-label="Antwort" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck="false" />
    <div className="chars">{['ă', 'â', 'î', 'ș', 'ț'].map((c) => <button type="button" key={c} disabled={locked} onPointerDown={(e) => e.preventDefault()} onClick={() => add(c)}>{c}</button>)}</div>
  </>;
}

function Build({ ex, value, set, locked }) {
  const [used, setUsed] = useState([]);
  const change = (u) => { setUsed(u); set(u.length ? u.map((i) => ex.bank[i]) : null); };
  return <>
    <div className="tray" lang="ro">{used.map((i) => <button type="button" key={i} disabled={locked} className="chip" onClick={() => change(used.filter((x) => x !== i))}>{ex.bank[i]}</button>)}</div>
    <div className="bank" lang="ro">{ex.bank.map((w, i) => <button type="button" key={i} disabled={locked || used.includes(i)} className={`chip ${used.includes(i) ? 'gone' : ''}`} onClick={() => change([...used, i])}>{w}</button>)}</div>
  </>;
}

export function SpeakBox({ ex, onDone, onSkip }) {
  const { settings } = useStore();
  const [rec, setRec] = useState(null); const [clip, setClip] = useState(null); const [err, setErr] = useState('');
  const [heard, setHeard] = useState(null); const [tone, setTone] = useState(null);
  const [show, setShow] = useState(!settings.audioOnly || !canPlay(ex.ro, ex.dialect));
  const recRef = useRef(null); const busy = useRef(false); const gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; recRef.current?.stop(); }; }, []);
  // Beides rechnet auf dem Gerät, die Aufnahme wird nirgends hingeschickt
  const check = async (buf) => {
    try { const o = await lineBuffer(ex.ro); if (o) { const [a, b] = await Promise.all([pitch(o), pitch(buf)]); if (!gone.current) setTone({ a, b }); } } catch { /* Melodie ist nur Zugabe */ }
    if (!canListen() || ex.dialect) return;
    setHeard({ wait: true });
    try {
      const { text } = await listen(await pcm16(buf)); if (gone.current) return;
      const got = plain(text).split(/[ -]+/); const words = ex.ro.split(' ').map((w) => { const p = plain(w).split(/[ -]+/); return [w, p.every((x) => got.includes(x))]; });
      setHeard({ text, words, ok: words.every((w) => w[1]) });
    } catch { if (!gone.current) setHeard(null); }
  };
  const toggle = async () => {
    if (busy.current) return;
    busy.current = true; setErr('');
    try {
      if (rec) { const c = await rec.stop(); recRef.current = null; setRec(null); setClip(c); setHeard(null); setTone(null); check(c.buf); playBuffer(await decode(c.buf)).catch(() => {}); }
      else { const r = await record(); if (gone.current) { r.stop(); return; } recRef.current = r; setRec(r); }
    } catch { setRec(null); setErr('Kein Mikrofon-Zugriff. Auf dem iPhone braucht es HTTPS und deine Erlaubnis.'); } finally { busy.current = false; }
  };
  return <>
    <Speaker text={ex.ro} dialect={ex.dialect} big auto />
    {show ? <p className="ro" lang="ro">{heard?.words ? heard.words.map(([w, ok], i) => <span key={i} className={ok ? '' : 'off'}>{w} </span>) : <WordText text={ex.ro} de={ex.de} net="miss" />}</p> : <Btn kind="ghost" onClick={() => setShow(true)}>Text zeigen</Btn>}
    <p className="second">{ex.de}</p>
    {ex.tip && <p className="tip"><Icon n="bulb" /><span>{ex.tip}</span></p>}
    <button type="button" className={`mic ${rec ? 'on' : ''}`} onClick={toggle} aria-label={rec ? 'Aufnahme stoppen' : 'Aufnehmen'}><Icon n={rec ? 'stop' : 'mic'} /></button>
    <p className="muted small center" role="status">{rec ? 'Aufnahme läuft, tippe zum Stoppen' : clip ? 'Klingst du wie das Original?' : 'Antippen und sprechen'}</p>
    {clip && <div className="compare">
      <Btn kind="soft" disabled={!canPlay(ex.ro, ex.dialect)} onClick={() => say(ex.ro, { dialect: ex.dialect })}>Original</Btn>
      <Btn kind="soft" onClick={async () => playBuffer(await decode(clip.buf))}>Ich</Btn>
    </div>}
    {clip && tone && <Curve a={tone.a} b={tone.b} />}
    {heard && <p className="tip" role="status"><Icon n="ear" /><span>{heard.wait ? 'Dein Handy hört nach' : heard.ok ? 'Alles verstanden. Vergleich jetzt noch die Melodie.' : <>Verstanden wurde: <b lang="ro">{heard.text}</b></>}</span></p>}
    {err && <p className="error">{err}</p>}
    <div className="row">{clip ? <><Btn kind="ghost" onClick={() => { stop(); setClip(null); }}>Nochmal</Btn><Btn onClick={() => { stop(); onDone(); }}>Klingt gut</Btn></> : <Btn kind="ghost" onClick={onSkip}>Kann gerade nicht sprechen</Btn>}</div>
  </>;
}

export default function Lesson({ run, onClose }) {
  const st = useStore();
  const { kind, id, title } = run;
  const blitz = kind === 'blitz'; const exam = kind === 'boss' || kind === 'final'; const placement = kind === 'placement';
  const [queue, setQueue] = useState(() => run.keys.filter((k) => st.settings.mic || !isSpeak(k) || kind === 'accent' || run.speakOnly));
  const [pos, setPos] = useState(0);
  const [value, setValue] = useState(null);
  const [res, setRes] = useState(null);
  const [results, setResults] = useState([]);
  const [combo, setCombo] = useState(0); const [best, setBest] = useState(0);
  const [left, setLeft] = useState(60);
  const [end, setEnd] = useState(null); const [ask, setAsk] = useState(false); const [hint, setHint] = useState(false); const [look, setLook] = useState(false); const [peeked, setPeeked] = useState(false);
  const began = useRef(Date.now());
  const closed = useRef(false);
  const key = queue[pos];
  const ex = useMemo(() => {
    const e = key && exercise(key);
    if (e && (e.type === 'listen' || e.type === 'dict') && !canPlay(e.ro)) return e.type === 'dict' ? { ...e, type: 'build' } : { ...e, silent: true };
    return e;
  }, [key, pos]);

  const close = (rs, b) => {
    if (closed.current) return; closed.current = true; stop(); closeWord();
    const right = rs.filter((r) => r.ok).length;
    const out = update((s) => {
      const min = Math.min(30, (Date.now() - began.current) / 6e4); const t = run.strand || (blitz ? 'flow' : kind === 'accent' ? 'form' : null);
      if (t) act(s, t, min); else { act(s, 'form', min * 0.6); act(s, 'in', min * 0.2); act(s, 'out', min * 0.2); }
      if (placement) { s.open = Math.max(s.open, placementUnit(rs)); s.onboarded = true; }
      return finish(s, { kind, id, right, total: rs.length, combo: b, results: rs });
    });
    sfx(out.won ? 'win' : 'bad'); setEnd({ ...out, right, total: rs.length, best: b });
  };
  useEffect(() => {
    if (!blitz || end) return undefined;
    if (left <= 0) { close(results, best); return undefined; }
    const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t);
  }, [left, end]); // eslint-disable-line

  const next = (q, rs, b) => { stop(); closeWord(); setHint(false); setLook(false); setPeeked(false); setRes(null); setValue(null); if (pos + 1 >= q.length) close(rs, b); else setPos(pos + 1); };
  const start = useRef(queue.length);
  const settle = (r) => {
    const first = !results.some((x) => x.key === key);
    const rs = first ? [...results, { key, ok: r.ok }] : results;
    const c = r.ok ? combo + 1 : 0; const b = Math.max(best, c);
    const again = canMake(skillOf({ ...ex, key })) && ['g', 'u'].includes(key[0]) && ['pick', 'gap', 'err'].includes(ex.type) ? freshKeys(st, skillOf({ ...ex, key }), 1)[0] : null; // Falsch: gleiche Regel, neuer Satz
    const extra = queue.length - start.current; const q = !r.ok && !blitz && !placement && !exam && extra < 6 && queue.filter((k) => k === key).length < 2 ? [...queue, again || key] : queue; // höchstens 6 Zusatzaufgaben, jede nur einmal nochmal
    if (first && !placement) update((s) => trackAnswer(s, { ...ex, key }, r.ok, undefined, { hinted: hint || peeked, marks: !!r.note }));
    setResults(rs); setCombo(c); setBest(b); setQueue(q); sfx(r.ok ? 'ok' : 'bad');
    return { rs, q, b };
  };
  const submit = (v = value) => {
    if (res || v == null) return;
    const r = grade(ex, v); const { rs, q, b } = settle(r);
    if (blitz && r.ok) { setRes(r); setTimeout(() => !closed.current && next(q, rs, b), 350); } else setRes({ ...r, cheer: CHEERS[Math.floor(Math.random() * CHEERS.length)] });
  };
  const skipSpeak = () => {
    const q = queue.filter((k, i) => i < pos || !isSpeak(k));
    stop(); setQueue(q); if (pos >= q.length) close(results, best);
  };

  if (end) {
    const pct = Math.round(end.acc * 100);
    const speakless = end.total === 0;
    const head = speakless ? 'Bis später' : !end.won ? (kind === 'final' ? 'Noch nicht ganz' : 'Billett ungültig') : kind === 'final' ? 'Am Ziel' : kind === 'boss' ? 'Billett gültig' : placement ? <>Du steigst ein bei <span lang="ro">{UNITS[st.open].stop}</span></> : pct === 100 ? 'Ohne Fehler' : 'Geschafft';
    const sub = speakless ? 'Sprechen geht auch unterwegs, sobald du Ruhe hast' : !end.won ? `Du brauchst ${Math.round(passMark(kind, id) * 100)} %, deine Fehler warten unter Üben` : kind === 'final' ? 'Alle vier Linien sitzen. Jetzt zählt, was die Leute in Iași sagen.' : placement ? 'Alle Stationen bis hierher sind offen' : blitz ? `${end.right} richtig in 60 Sekunden` : title;
    return <div className="full end">
      {end.won && !speakless && (exam || pct === 100) && <Confetti />}
      <Bear mood={end.won ? 'cheer' : 'sad'} size={168} outfit={st.outfit} />
      <h1>{head}</h1>
      <p className="second">{sub}</p>
      {!speakless && <>
        <p className="xp">+{end.xp}<small>XP</small></p>
        <Windows v={end.right / end.total} n={Math.min(40, end.total)} label={`${end.right} von ${end.total} richtig`} />
        <p className="second">{end.right} von {end.total} richtig, {end.best} am Stück{end.honey > 0 && `, +${end.honey} Honig`}</p>
      </>}
      {run.focus && canMake(run.focus) && <p className="tip"><Icon n="aim" /><span>{skillBy[run.focus].name}: jetzt {Math.round((st.skill[run.focus]?.p || 0) * 100)} %</span></p>}
      {end.badges.map((x) => <p key={x[0]} className="tip"><Icon n="star" /><span>Neues Abzeichen: {x[1]}, +20 Honig</span></p>)}
      <Btn className="wide" onClick={onClose}>Weiter</Btn>
    </div>;
  }
  if (!ex) return <div className="full end"><Bear mood="sleep" /><h1>Nichts zu üben</h1><p className="second">Schau morgen wieder vorbei</p><Btn onClick={onClose}>Zurück</Btn></div>;

  // Nach «Wort übersetzen» schlägt der nächste Tipp nach, statt eine Antwort zu wählen. Zählt wie ein Hinweis.
  const peek = (e) => {
    if (!look) return; const b = e.target.closest('.opt,.chip'); const w = e.target.closest('.w');
    if (b?.closest('[lang=ro]')) { e.preventDefault(); e.stopPropagation(); openWord(b.textContent, { net: 'miss' }); } else if (!w) return;
    setLook(false); setPeeked(true);
  };
  const full = ex.say || (ex.vocab && ex.type === 'gap' ? res?.solution : spoken(ex));
  const mean = ex.fresh || (ex.type === 'pick' && ex.ro && !ex.ro.includes('___')) ? '' : ex.vocab ? ex.de : ex.type === 'listen' && !res?.ok ? '' : ex.de;
  const props = { ex, value, set: setValue, locked: !!res };
  const done = new Set(results.filter((r) => r.ok).map((r) => r.key)).size;
  return <div className="full lesson">
    <header className="lesson-top">
      <button type="button" className="icon-btn" aria-label="Beenden" onClick={() => (results.length ? setAsk(true) : onClose())}><Icon n="x" /></button>
      <Windows v={blitz ? left / 60 : pos / queue.length} n={blitz ? 20 : Math.min(24, queue.length)} label={blitz ? `${left} Sekunden` : `Aufgabe ${pos + 1} von ${queue.length}`} />
      <span className="combo">{blitz ? `${left}s` : combo >= 3 ? `${combo} ×` : ''}</span>
    </header>
    <main className={`task ${look ? 'look' : ''}`} key={`${key}-${pos}`} onClickCapture={peek}>
      <h2>{ex.title ? ex.title : ex.silent ? 'Was bedeutet das?' : TITLES[ex.type] || (ex.ro.includes('___') ? 'Was klingt richtig?' : ex.de)}</h2>
      {ex.fresh && skillBy[ex.skill] && <p className="muted small">Neu für dich gebaut: {skillBy[ex.skill].name}</p>}
      {ex.type === 'speak' ? <SpeakBox ex={ex} onSkip={skipSpeak} onDone={() => { const { rs, q, b } = settle({ ok: true }); next(q, rs, b); }} /> : <>
        {['pick', 'gap', 'err', 'build'].includes(ex.type) && <div className="ask"><Bear size={78} mood={res ? (res.ok ? 'cheer' : 'sad') : 'think'} outfit={st.outfit} /><p>{ex.type === 'pick' && ex.ro && !ex.ro.includes('___') ? <span lang="ro">{res || look ? <WordText text={ex.ro} net="miss" /> : ex.ro}</span> : ex.de}</p></div>}
        {ex.type === 'pick' && <>{ex.ro.includes('___') && <p className="ro" lang="ro"><Gapped ro={ex.ro} fill={value} de={ex.de} /></p>}<Options list={ex.options} value={value} answer={ex.answer} locked={!!res} ro={ex.ro.includes('___') || ex.say && !ex.ro} onPick={(o) => { setValue(o); if (blitz) submit(o); }} /></>}
        {ex.type === 'listen' && <>{ex.silent ? <p className="ro" lang="ro">{look ? <WordText text={ex.ro} net="miss" /> : ex.ro}</p> : <Speaker text={ex.ro} big auto />}<Options list={ex.options} value={value} answer={ex.de} locked={!!res} onPick={setValue} /></>}
        {ex.type === 'gap' && <Gap {...props} submit={submit} />}
        {ex.type === 'dict' && <Speaker text={ex.ro} big auto />}
        {(ex.type === 'build' || ex.type === 'dict') && <Build {...props} />}
        {ex.type === 'err' && <p className="ro words" lang="ro">{ex.ro.split(' ').map((w, i) => { const c = clean(w); return <button type="button" key={i} disabled={!!res} className={`chip ${value === c ? 'sel' : ''} ${res && c === clean(ex.wrong) ? 'good' : ''}`} onClick={() => { setValue(c); if (blitz) submit(c); }}>{w}</button>; })}</p>}
        {!res && !blitz && <div className="helps"><Hint ex={ex} used={hint} use={() => setHint(true)} />
          {(ex.type !== 'listen' || ex.silent) && !(ex.type === 'gap' && ex.vocab) && <button type="button" className="hint" aria-pressed={look} onClick={() => setLook(!look)}><Icon n="book" />{look ? 'Jetzt ein Wort antippen' : 'Wort übersetzen'}</button>}</div>}
      </>}
    </main>
    {ex.type !== 'speak' && <footer className={`check ${res ? (res.ok ? 'ok' : 'no') : ''}`}>
      <div aria-live="polite">{res && !(blitz && res.ok) && <>
        <h3>{res.ok ? res.cheer : 'Nicht ganz'}</h3>
        {['pick', 'listen'].includes(ex.type) && !res.ok && !ex.ro.includes('___') && ![full, mean].includes(ex.type === 'listen' ? ex.de : ex.answer) && <p><b>{ex.type === 'listen' ? ex.de : ex.answer}</b></p>}
        {ex.type === 'err' && <p><b lang="ro">{res.solution}</b></p>}
        {full && <p className="solved" lang="ro"><WordText text={full} de={mean || ex.de} net="miss" /></p>}
        {mean && <p lang="de">{mean}</p>}
        {res.note && <p>{res.note}</p>}{ex.why && <p>{ex.why}</p>}
        {full && canPlay(full) && <Speaker text={full} />}
      </>}</div>
      {res ? !(blitz && res.ok) && <Btn className="wide" onClick={() => next(queue, results, best)}>Weiter</Btn> : !blitz && <Btn className="wide" disabled={value == null || value === '' || !String(value).trim()} onClick={() => submit()}>Prüfen</Btn>}
    </footer>}
    {ask && <div className="sheet-bg"><div className="sheet" role="dialog" aria-modal="true" aria-label="Runde beenden"><Bear mood="sad" size={104} outfit={st.outfit} /><h2>Schon aussteigen?</h2><p className="second">{done === 1 ? '1 Aufgabe' : `${done} Aufgaben`} geschafft, XP gibt es erst am Schluss</p><Btn className="wide" onClick={() => setAsk(false)}>Weiterlernen</Btn><Btn kind="ghost" className="wide" onClick={() => { stop(); onClose(); }}>Runde beenden</Btn></div></div>}
  </div>;
}
