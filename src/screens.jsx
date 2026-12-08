import React, { useEffect, useRef, useState } from 'react';
import Bear from './Bear.jsx';
import { Btn, Icon, Speaker } from './ui.jsx';
import { ACCENT, SCENARIOS, TEXTS, WIKI, WORDS } from './content.js';
import { LINES } from './content/goal.js';
import * as E from './engine.js';
import { clips, getKey, update, useStore } from './store.js';
import { canPlay, clipCount, decode, hasClip, record, refreshClips, say, sfx } from './audio.js';
import { errorText, explain, roleplay } from './ai.js';

/* ================= Üben ================= */
const Item = ({ icon, title, sub, onClick }) => (
  <button type="button" className="item" onClick={onClick}>{icon && <Icon n={icon} />}<span><b>{title}</b><small>{sub}</small></span></button>
);

export function Practice({ start, chat }) {
  const st = useStore();
  const due = E.dueMistakes(st); const dim = E.dimLessons(st).length; const words = E.dueWords(st).length;
  const seen = E.LESSONS.filter((l) => st.stars[l.id]);
  const pool = seen.length ? seen : E.LESSONS.filter((l) => E.unlocked(st, l));
  const go = (kind, title, extra) => start({ kind: kind === 'blitz' ? 'blitz' : 'practice', title, keys: E.practiceKeys(kind, pool), ...extra });
  return (
    <div className="screen pad">
      <h1>Üben</h1>
      <div className="panel feature">
        <div>
          <h2>Fehlertraining</h2>
          <p className="second">{due.length ? `${due.length} ${due.length === 1 ? 'Fehler wartet' : 'Fehler warten'} auf dich` : 'Alles sauber, Mihai macht Pause'}</p>
          {due.length > 0 && <Btn onClick={() => start({ kind: 'practice', title: 'Fehlertraining', keys: E.shuffle(due).slice(0, 12) })}>Trainieren</Btn>}
        </div>
        <Bear size={104} mood={due.length ? 'think' : 'sleep'} outfit={st.outfit} />
      </div>
      {dim > 0 && <Item icon="bulb" title="Lektionen auffrischen" sub={dim === 1 ? '1 Lektion ist dunkel geworden' : `${dim} Lektionen sind dunkel geworden`} onClick={() => start({ kind: 'review', title: 'Auffrischen', keys: E.reviewKeys(st) })} />}
      {words > 0 && <Item icon="book" title="Wörter auffrischen" sub={words === 1 ? '1 Wort ist fällig' : `${words} Wörter sind fällig`} onClick={() => start({ kind: 'words', title: 'Wörter auffrischen', keys: E.wordKeys(st) })} />}
      <Item icon="bolt" title="Blitzrunde" sub="60 Sekunden, so viele wie möglich" onClick={() => go('blitz', 'Blitzrunde')} />
      <Item icon="ear" title="Hören" sub="Verstehen und Diktat" onClick={() => go('listen', 'Hören')} />
      <Item icon="mic" title="Sprechen" sub="Nachsprechen und vergleichen" onClick={() => go('speak', 'Sprechen', { speakOnly: true })} />
      <Item icon="gym" title="Grammatik-Mix" sub="Quer durch deine Lektionen" onClick={() => go('mix', 'Grammatik-Mix')} />
      <h2 className="sec">Gespräche mit KI</h2>
      <p className="second small" style={{ marginBottom: 12 }}>Braucht Internet und deinen API-Key</p>
      {SCENARIOS.map((s) => <Item key={s.id} title={s.title} sub={s.open} onClick={() => chat(s)} />)}
    </div>
  );
}

/* ================= Chat ================= */
const NoKey = () => <p className="tip"><Icon n="bulb" /><span>Dafür braucht es deinen API-Key, trag ihn im Depot unter Profil ein</span></p>;
const splitReply = (t) => { const [ro, ...de] = t.split(/\n\s*---\s*(?:\n|$)/); return { who: 'bot', ro: ro.trim(), de: de.join(' ').trim() }; };

export function Chat({ sc, onClose }) {
  const st = useStore();
  const [log, setLog] = useState([{ who: 'bot', ro: sc.open }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const history = useRef([]);
  const end = useRef(null);
  const gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; }; }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [log, busy]);
  const send = async () => {
    const msg = text.trim();
    if (!msg || busy) return;
    const before = log;
    const mine = { who: 'me', ro: msg };
    const msgs = [...history.current, { role: 'user', content: msg }];
    setBusy(true); setErr(''); setText(''); setLog([...before, mine]);
    try {
      const r = await roleplay(sc, msgs, (all) => setLog([...before, mine, splitReply(all)]));
      history.current = [...msgs, { role: 'assistant', content: r.content }];
      const bot = splitReply(r.text);
      setLog([...before, mine, bot]);
      if (!gone.current) say(bot.ro);
      update((s) => { E.addXp(s, 3); E.newBadges(s); });
    } catch (e) { setLog(before); setText(msg); setErr(errorText(e)); } finally { setBusy(false); }
  };
  return (
    <div className="full chat">
      <header className="lesson-top"><button type="button" className="icon-btn" aria-label="Zurück" onClick={onClose}><Icon n="back" /></button><b>{sc.title}</b></header>
      <main className="chat-log">
        {log.map((m, i) => (
          <div key={i} className={`msg ${m.who}`}>
            <p lang="ro">{m.ro}</p>
            {m.who === 'bot' && m.ro && canPlay(m.ro) && <button type="button" className="icon-btn" aria-label="Anhören" onClick={() => say(m.ro)}><Icon n="play" /></button>}
            {m.de && <p className="coach"><Bear head size={32} outfit={st.outfit} /><span>{m.de}</span></p>}
          </div>
        ))}
        {busy && log.at(-1).who === 'me' && <p className="muted" role="status">Schreibt</p>}
        {err && <p className="error" role="alert">{err}</p>}
        {!getKey() && <NoKey />}
        <div ref={end} />
      </main>
      <form className="chat-in" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input className="input" lang="ro" value={text} onChange={(e) => setText(e.target.value)} placeholder="Scrie pe română" aria-label="Nachricht" disabled={!getKey()} />
        <button type="submit" className="play" aria-label="Senden" disabled={busy || !text.trim() || !getKey()}><Icon n="send" /></button>
      </form>
    </div>
  );
}

/* ================= Akzent ================= */
const GROUPS = [['Akzent', [...ACCENT.filter((a) => a.dialect), ...ACCENT.filter((a) => !a.dialect)].flatMap((a) => a.items)], ...LINES.map((_, i) => [`Linie ${i + 1}`, E.lineUnits(i).flatMap((u) => u.lessons.flatMap((l) => l.s))])];
const STUDIO = GROUPS.flatMap((g) => g[1]);

export function Accent({ start }) {
  const [studio, setStudio] = useState(false);
  if (studio) return <Studio onClose={() => setStudio(false)} />;
  return (
    <div className="screen pad">
      <h1>Accent de Iași</h1>
      <div className="panel feature">
        <div>
          <h2>Stimmen-Studio</h2>
          <p className="second">{clipCount()} von {STUDIO.length} Sätzen haben schon eine echte Stimme aus Iași</p>
          <Btn onClick={() => setStudio(true)}>Aufnehmen</Btn>
        </div>
        <Bear size={104} outfit="caciula" />
      </div>
      {ACCENT.map((a) => (
        <section key={a.id} className="group">
          <div className="row"><h2>{a.title}</h2><small className="muted">{a.level}</small></div>
          <p className="second">{a.info}</p>
          <ul className="phrases">{a.items.map(([ro, de, tip]) => (
            <li key={ro}><b lang="ro">{ro}</b><span className="second">{de}</span><small>{tip}</small>{canPlay(ro, a.dialect) && <Speaker text={ro} dialect={a.dialect} />}</li>
          ))}</ul>
          <Btn kind="soft" className="wide" onClick={() => start({ kind: 'accent', title: a.title, keys: a.items.map((_, i) => `${a.id}:s:${i}:speak`) })}>Nachsprechen</Btn>
        </section>
      ))}
      <section className="group">
        <h2>Moldau-Wörter</h2><p className="second">Links Moldau, in der Mitte Standard</p>
        <table className="rule"><tbody>{WORDS.map((w) => <tr key={w[0]}><td lang="ro"><b>{w[0]}</b></td><td lang="ro">{w[1]}</td><td>{w[2]}</td></tr>)}</tbody></table>
        <Btn kind="soft" className="wide" onClick={() => start({ kind: 'practice', title: 'Moldau-Wörter', keys: E.shuffle(WORDS.map((_, i) => `w:${i}`)).slice(0, 8) })}>Quiz</Btn>
      </section>
      <p className="muted small sec">Die Dialekt-Schreibweise ist eine Annäherung. Lass sie von jemandem aus Iași gegenhören.</p>
    </div>
  );
}

function Studio({ onClose }) {
  const [group, setGroup] = useState(0);
  const [on, setOn] = useState(null);
  const [err, setErr] = useState('');
  const [, tick] = useState(0);
  const rec = useRef(null);
  const busy = useRef(false);
  const gone = useRef(false);
  useEffect(() => { window.scrollTo(0, 0); gone.current = false; return () => { gone.current = true; rec.current?.stop(); }; }, []);
  const refresh = async () => { await refreshClips(); tick((n) => n + 1); };
  const save = async (ro, buf, type) => { await clips.put(ro, buf, type); sfx('ok'); await refresh(); };
  const toggle = async (ro) => {
    if (busy.current) return;
    busy.current = true; setErr('');
    try {
      if (on === ro) { const c = await rec.current.stop(); rec.current = null; setOn(null); await save(ro, c.buf, c.type); }
      else { const r = await record(); if (gone.current) r.stop(); else { rec.current = r; setOn(ro); } }
    } catch { setOn(null); rec.current = null; setErr('Aufnahme ging nicht. Ist das Mikrofon erlaubt?'); } finally { busy.current = false; }
  };
  const pickFile = async (ro, e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    setErr('');
    const buf = await f.arrayBuffer();
    try { await decode(buf); } catch { setErr(`«${f.name}» kann dieses Gerät nicht abspielen. Sicher klappt .m4a, zum Beispiel aus der App Sprachmemos.`); window.scrollTo(0, 0); return; }
    try { await save(ro, buf, f.type); } catch { setErr('Datei konnte nicht gespeichert werden.'); }
  };
  return (
    <div className="screen pad">
      <button type="button" className="back" onClick={onClose}><Icon n="back" /> Akzent</button>
      <h1>Stimmen-Studio</h1>
      <p className="second">Gib jemandem aus Iași dein Handy. Mikro antippen, Satz sprechen lassen, nochmal antippen. Oder eine Audiodatei wählen.</p>
      {err && <p className="error" role="alert">{err}</p>}
      <div className="tabs sec" role="tablist">{GROUPS.map(([n], i) => <button type="button" role="tab" key={n} aria-selected={i === group} disabled={!!on} onClick={() => setGroup(i)}>{n}</button>)}</div>
      <p className="second small">{GROUPS[group][1].filter(([ro]) => hasClip(ro)).length} von {GROUPS[group][1].length} aufgenommen</p>
      <ul className="studio">{GROUPS[group][1].map(([ro, de]) => (
        <li key={ro}>
          <b lang="ro">{ro}</b><span className="second">{de}</span>
          <div className="row">
            <button type="button" className={`play ${on === ro ? 'rec' : ''}`} disabled={!!on && on !== ro} aria-label={on === ro ? 'Stoppen' : `Aufnehmen: ${ro}`} onClick={() => toggle(ro)}><Icon n={on === ro ? 'stop' : 'mic'} /></button>
            <label className="file">Datei<input type="file" accept="audio/*" onChange={(e) => pickFile(ro, e)} /></label>
            {hasClip(ro) && <>
              <button type="button" className="play" aria-label="Anhören" onClick={() => say(ro, { dialect: true })}><Icon n="play" /></button>
              <button type="button" className="icon-btn" aria-label="Löschen" onClick={async () => { if (window.confirm('Diese Aufnahme löschen?')) { await clips.del(ro); await refresh(); } }}><Icon n="x" /></button>
            </>}
          </div>
        </li>
      ))}</ul>
    </div>
  );
}

/* ================= Lesen ================= */
const WORD = /([\p{L}]+(?:[-’'][\p{L}]+)*)/u;

async function wiki(q, have) {
  const fresh = E.shuffle(WIKI.filter((x) => !have.includes(x)));
  const tries = q ? [{ generator: 'search', gsrsearch: q, gsrlimit: 1 }] : (fresh.length ? fresh : E.shuffle(WIKI)).slice(0, 5).map((titles) => ({ titles, redirects: 1 }));
  for (const base of tries) {
    const r = await fetch(`https://ro.wikipedia.org/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', prop: 'extracts', explaintext: 1, exintro: 1, exlimit: 1, ...base })}`);
    if (!r.ok) throw new Error('http');
    const p = (await r.json()).query?.pages?.[0];
    const body = (p?.extract || '').replace(/⁠?\(d\)/g, '').replace(/\s+/g, ' ').replace(/\s*\(\s*[;,]?\s*\)/g, '').trim();
    if (body.length > 120) {
      const cut = body.length > 1100 ? body.slice(0, body.lastIndexOf('. ', 1100) + 1 || 1100) : body;
      return { id: `wiki-${p.pageid}`, title: p.title, de: 'CC BY-SA 4.0', kind: 'Wikipedia', url: `https://ro.wikipedia.org/?curid=${p.pageid}`, body: cut, g: {} };
    }
  }
  throw new Error('leer');
}

export function Read() {
  const st = useStore();
  const [t, setT] = useState(null);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const load = async (term) => {
    setBusy(true); setErr('');
    try {
      const x = await wiki(term, st.texts.map((y) => y.title));
      update((s) => { s.texts = [x, ...s.texts.filter((y) => y.id !== x.id)].slice(0, 30); });
      setT(x);
    } catch (e) {
      setErr(e.message === 'leer' ? 'Dazu habe ich keinen passenden Artikel gefunden.' : 'Keine Verbindung zu Wikipedia. Gespeicherte Texte gehen auch offline.');
    } finally { setBusy(false); }
  };
  if (t) return <Reader key={t.id} t={t} onClose={() => setT(null)} />;
  const item = (x) => <Item key={x.id} title={x.title} sub={`${x.kind} · ${x.de}`} onClick={() => setT(x)} />;
  return (
    <div className="screen pad">
      <h1>Lesen</h1>{TEXTS.map(item)}
      <h2 className="sec">Echte Wikipedia-Artikel</h2>
      <form className="search" onSubmit={(e) => { e.preventDefault(); if (q.trim() && !busy) load(q.trim()); }}>
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Thema" aria-label="Wikipedia-Thema" />
        <Btn type="submit" disabled={busy || !q.trim()}>Holen</Btn>
      </form>
      <Btn kind="soft" className="wide" disabled={busy} onClick={() => load('')}>{busy ? 'Lädt' : 'Überrasch mich'}</Btn>
      {err && <p className="error" role="alert">{err}</p>}
      {st.texts.length > 0 && <><p className="muted small sec">Gespeichert, auch offline</p>{st.texts.map(item)}</>}
    </div>
  );
}

function Reader({ t, onClose }) {
  const [w, setW] = useState(null);
  const [ai, setAi] = useState('');
  const [busy, setBusy] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [fill, setFill] = useState([]);
  const [done, setDone] = useState(null);
  const token = useRef(0);
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const g = Object.fromEntries(Object.entries(t.g).map(([k, v]) => [E.clean(k), v]));
  const parts = t.body.split(WORD);
  const sentence = (i) => {
    const pos = parts.slice(0, i).join('').length;
    const a = t.body.lastIndexOf('. ', pos) + 1; const b = t.body.indexOf('. ', pos);
    return t.body.slice(a, b < 0 ? undefined : b + 1).trim();
  };
  const tap = (i) => { token.current++; setW({ i, word: parts[i], de: g[E.clean(parts[i])] }); setAi(''); setBusy(false); say(parts[i]); };
  const askAi = async () => {
    const my = ++token.current; setBusy(true);
    let out;
    try { out = await explain(w.word, sentence(w.i)); } catch (e) { out = errorText(e); }
    if (my === token.current) { setAi(out); setBusy(false); }
  };
  const check = () => {
    const right = quiz.blanks.filter((b, i) => quiz.parts[b] === quiz.bank[fill[i]]).length;
    const xp = update((s) => { E.bump(s, 'read', 1); const n = E.addXp(s, right * 2); E.newBadges(s); return n; });
    sfx(right === quiz.blanks.length ? 'win' : 'ok'); setDone({ right, xp });
  };
  const hole = (p, i) => {
    const b = quiz.blanks.indexOf(i);
    if (b < 0) return p;
    const v = quiz.bank[fill[b]];
    return <button type="button" key={i} disabled={!!done || b !== fill.length - 1} onClick={() => setFill(fill.slice(0, -1))} aria-label={v || 'Lücke'} className={`hole ${b === fill.length ? 'now' : ''} ${done ? (v === p ? 'good' : 'bad') : ''}`}>{done && v !== p ? `${v} → ${p}` : v || ' '}</button>;
  };
  const canQuiz = E.cloze(t.body).blanks.length >= 2;
  return (
    <div className="screen pad reader">
      <button type="button" className="back" onClick={onClose}><Icon n="back" /> Lesen</button>
      <h1 lang="ro">{t.title}</h1>
      <p className="muted">{t.kind} · {t.de}{t.url && <> · <a href={t.url} target="_blank" rel="noreferrer">Original</a></>}</p>
      {!quiz && <>
        <Speaker text={t.body} />
        <p className="text" lang="ro">{parts.map((p, i) => (i % 2 ? <span key={i} role="button" tabIndex={0} className={`w ${g[E.clean(p)] ? 'known' : ''} ${w?.i === i ? 'sel' : ''}`} onClick={() => tap(i)} onKeyDown={(e) => e.key === 'Enter' && tap(i)}>{p}</span> : p))}</p>
        <p className="muted small">{Object.keys(g).length ? 'Unterstrichene Wörter erklärt Mihai auch offline' : 'Tippe ein Wort an und lass es dir von der KI erklären'}</p>
        {canQuiz && <Btn className="wide" onClick={() => { setW(null); setQuiz(E.cloze(t.body)); setFill([]); }}>Zum Lückenquiz</Btn>}
      </>}
      {quiz && <>
        <p className="text" lang="ro">{quiz.parts.map(hole)}</p>
        {!done && <div className="bank" lang="ro">{quiz.bank.map((x, i) => <button type="button" key={i} className={`chip ${fill.includes(i) ? 'gone' : ''}`} disabled={fill.includes(i)} onClick={() => setFill([...fill, i])}>{x}</button>)}</div>}
        {done
          ? <><p className="tip" role="status"><Icon n="check" /><span>{done.right} von {quiz.blanks.length} richtig, +{done.xp} XP</span></p><Btn className="wide" onClick={onClose}>Fertig</Btn></>
          : <Btn className="wide" disabled={fill.length < quiz.blanks.length} onClick={check}>Prüfen</Btn>}
      </>}
      {w && (
        <div className="pop" role="status">
          <button type="button" className="icon-btn" aria-label="Schliessen" onClick={() => setW(null)}><Icon n="x" /></button>
          <h3 lang="ro">{w.word}</h3><p>{ai || w.de || 'Nicht im Offline-Wörterbuch'}</p>
          {!ai && (getKey() ? <Btn kind="soft" disabled={busy} onClick={askAi}>{busy ? 'Moment' : 'Genauer erklären'}</Btn> : !w.de && <NoKey />)}
        </div>
      )}
    </div>
  );
}
