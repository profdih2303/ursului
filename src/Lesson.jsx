import React, { useEffect, useMemo, useRef, useState } from 'react';
import Bear from './Bear.jsx';
import { Btn, Confetti, Icon, Speaker, Wave, Windows } from './ui.jsx';
import { clean, exercise, finish, grade, isSpeak, passMark, placementUnit, trackAnswer } from './engine.js';
import { UNITS } from './content.js';
import { useStore, update } from './store.js';
import { canPlay, decode, playBuffer, record, say, sfx, stop } from './audio.js';

const TITLES = { gap: 'Ergänze das Wort', err: 'Tippe auf das falsche Wort', listen: 'Was hörst du?', build: 'Sag es auf Rumänisch', dict: 'Bau nach, was du hörst', speak: 'Hör zu und sprich nach' };
const CHEERS = ['Bravo', 'Super', 'Exact', 'Foarte bine', 'Așa da', 'Perfect'];

const Gapped = ({ ro, fill }) => { const [a, b] = ro.split('___'); return b === undefined ? <>{ro}</> : <>{a}<span className="hole">{fill || ' '}</span>{b}</>; };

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
    {!ex.vocab && <p className="ro" lang="ro"><Gapped ro={ex.ro} fill={value} /></p>}
    <input ref={ref} className="input" lang="ro" value={value || ''} disabled={locked} onChange={(e) => set(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && value?.trim() && submit()}
      placeholder={ex.hint} aria-label={`Antwort, Hinweis: ${ex.hint}`} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck="false" />
    <div className="chars">{['ă', 'â', 'î', 'ș', 'ț'].map((c) => <button type="button" key={c} disabled={locked} onPointerDown={(e) => e.preventDefault()} onClick={() => add(c)}>{c}</button>)}</div>
    <p className="muted small">Hinweis: {ex.hint}</p>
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
  const [show, setShow] = useState(!settings.audioOnly || !canPlay(ex.ro, ex.dialect));
  const recRef = useRef(null); const busy = useRef(false); const gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; recRef.current?.stop(); }; }, []);
  const toggle = async () => {
    if (busy.current) return;
    busy.current = true; setErr('');
    try {
      if (rec) { const c = await rec.stop(); recRef.current = null; setRec(null); setClip(c); playBuffer(await decode(c.buf)).catch(() => {}); }
      else { const r = await record(); if (gone.current) { r.stop(); return; } recRef.current = r; setRec(r); }
    } catch { setRec(null); setErr('Kein Mikrofon-Zugriff. Auf dem iPhone braucht es HTTPS und deine Erlaubnis.'); } finally { busy.current = false; }
  };
  return <>
    <Speaker text={ex.ro} dialect={ex.dialect} big auto />
    {show ? <p className="ro" lang="ro">{ex.ro}</p> : <Btn kind="ghost" onClick={() => setShow(true)}>Text zeigen</Btn>}
    <p className="second">{ex.de}</p>
    {ex.tip && <p className="tip"><Icon n="bulb" /><span>{ex.tip}</span></p>}
    <button type="button" className={`mic ${rec ? 'on' : ''}`} onClick={toggle} aria-label={rec ? 'Aufnahme stoppen' : 'Aufnehmen'}><Icon n={rec ? 'stop' : 'mic'} /></button>
    <p className="muted small center" role="status">{rec ? 'Aufnahme läuft, tippe zum Stoppen' : clip ? 'Klingst du wie das Original?' : 'Antippen und sprechen'}</p>
    {clip && <div className="compare">
      <Btn kind="soft" disabled={!canPlay(ex.ro, ex.dialect)} onClick={() => say(ex.ro, { dialect: ex.dialect })}>Original</Btn>
      <Btn kind="soft" onClick={async () => playBuffer(await decode(clip.buf))}>Ich</Btn>
      <Wave clip={clip} />
    </div>}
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
  const [end, setEnd] = useState(null); const [ask, setAsk] = useState(false);
  const closed = useRef(false);
  const key = queue[pos];
  const ex = useMemo(() => {
    const e = key && exercise(key);
    if (e && (e.type === 'listen' || e.type === 'dict') && !canPlay(e.ro)) return e.type === 'dict' ? { ...e, type: 'build' } : { ...e, silent: true };
    return e;
  }, [key, pos]);

  const close = (rs, b) => {
    if (closed.current) return; closed.current = true; stop();
    const right = rs.filter((r) => r.ok).length;
    const out = update((s) => {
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

  const next = (q, rs, b) => { stop(); setRes(null); setValue(null); if (pos + 1 >= q.length) close(rs, b); else setPos(pos + 1); };
  const settle = (r) => {
    const first = !results.some((x) => x.key === key);
    const rs = first ? [...results, { key, ok: r.ok }] : results;
    const c = r.ok ? combo + 1 : 0; const b = Math.max(best, c);
    const q = !r.ok && !blitz && !placement && !exam ? [...queue, key] : queue;
    if (first && !placement) update((s) => trackAnswer(s, { ...ex, key }, r.ok));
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
      {end.badges.map((x) => <p key={x[0]} className="tip"><Icon n="star" /><span>Neues Abzeichen: {x[1]}, +20 Honig</span></p>)}
      <Btn className="wide" onClick={onClose}>Weiter</Btn>
    </div>;
  }
  if (!ex) return <div className="full end"><Bear mood="sleep" /><h1>Nichts zu üben</h1><p className="second">Schau morgen wieder vorbei</p><Btn onClick={onClose}>Zurück</Btn></div>;

  const props = { ex, value, set: setValue, locked: !!res };
  const done = new Set(results.filter((r) => r.ok).map((r) => r.key)).size;
  return <div className="full lesson">
    <header className="lesson-top">
      <button type="button" className="icon-btn" aria-label="Beenden" onClick={() => (results.length ? setAsk(true) : onClose())}><Icon n="x" /></button>
      <Windows v={blitz ? left / 60 : pos / queue.length} n={blitz ? 20 : Math.min(24, queue.length)} label={blitz ? `${left} Sekunden` : `Aufgabe ${pos + 1} von ${queue.length}`} />
      <span className="combo">{blitz ? `${left}s` : combo >= 3 ? `${combo} ×` : ''}</span>
    </header>
    <main className="task" key={`${key}-${pos}`}>
      <h2>{ex.title ? ex.title : ex.silent ? 'Was bedeutet das?' : TITLES[ex.type] || (ex.ro.includes('___') ? 'Was klingt richtig?' : ex.de)}</h2>
      {ex.type === 'speak' ? <SpeakBox ex={ex} onSkip={skipSpeak} onDone={() => { const { rs, q, b } = settle({ ok: true }); next(q, rs, b); }} /> : <>
        {['pick', 'gap', 'err', 'build'].includes(ex.type) && <div className="ask"><Bear size={78} mood={res ? (res.ok ? 'cheer' : 'sad') : 'think'} outfit={st.outfit} /><p>{ex.type === 'pick' && !ex.ro.includes('___') ? <span lang="ro">{ex.ro}</span> : ex.de}</p></div>}
        {ex.type === 'pick' && <>{ex.ro.includes('___') && <p className="ro" lang="ro"><Gapped ro={ex.ro} fill={value} /></p>}<Options list={ex.options} value={value} answer={ex.answer} locked={!!res} ro={ex.ro.includes('___')} onPick={(o) => { setValue(o); if (blitz) submit(o); }} /></>}
        {ex.type === 'listen' && <>{ex.silent ? <p className="ro" lang="ro">{ex.ro}</p> : <Speaker text={ex.ro} big auto />}<Options list={ex.options} value={value} answer={ex.de} locked={!!res} onPick={setValue} /></>}
        {ex.type === 'gap' && <Gap {...props} submit={submit} />}
        {ex.type === 'dict' && <Speaker text={ex.ro} big auto />}
        {(ex.type === 'build' || ex.type === 'dict') && <Build {...props} />}
        {ex.type === 'err' && <p className="ro words" lang="ro">{ex.ro.split(' ').map((w, i) => { const c = clean(w); return <button type="button" key={i} disabled={!!res} className={`chip ${value === c ? 'sel' : ''} ${res && c === clean(ex.wrong) ? 'good' : ''}`} onClick={() => { setValue(c); if (blitz) submit(c); }}>{w}</button>; })}</p>}
      </>}
    </main>
    {ex.type !== 'speak' && <footer className={`check ${res ? (res.ok ? 'ok' : 'no') : ''}`}>
      <div aria-live="polite">{res && !(blitz && res.ok) && <>
        <h3>{res.ok ? res.cheer : 'Nicht ganz'}</h3>
        {(!res.ok || ex.type !== 'pick') && <p><b lang="ro">{res.solution}</b></p>}
        {res.note && <p>{res.note}</p>}{ex.why && <p>{ex.why}</p>}
        {!['err', 'pick'].includes(ex.type) && canPlay(ex.type === 'gap' ? res.solution : ex.ro) && <Speaker text={ex.type === 'gap' ? res.solution : ex.ro} />}
      </>}</div>
      {res ? !(blitz && res.ok) && <Btn className="wide" onClick={() => next(queue, results, best)}>Weiter</Btn> : !blitz && <Btn className="wide" disabled={value == null || value === '' || !String(value).trim()} onClick={() => submit()}>Prüfen</Btn>}
    </footer>}
    {ask && <div className="sheet-bg"><div className="sheet" role="dialog" aria-modal="true" aria-label="Runde beenden"><Bear mood="sad" size={104} outfit={st.outfit} /><h2>Schon aussteigen?</h2><p className="second">{done} Aufgaben geschafft, XP gibt es erst am Schluss</p><Btn className="wide" onClick={() => setAsk(false)}>Weiterlernen</Btn><Btn kind="ghost" className="wide" onClick={() => { stop(); onClose(); }}>Runde beenden</Btn></div></div>}
  </div>;
}
