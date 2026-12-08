import React, { useEffect, useRef, useState } from 'react';
import { Btn, Icon, Speaker } from './ui.jsx';
import { TEXTS, WIKI } from './content.js';
import * as E from './engine.js';
import { update, useStore } from './store.js';
import { sfx, stop } from './audio.js';
import { WordText, closeWord } from './Word.jsx';
import { sentences, translate } from './translate.js';
import { Back, Item } from './Practice.jsx';

const api = async (p, signal) => {
  const r = await fetch(`https://ro.wikipedia.org/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', ...p })}`, { signal });
  if (!r.ok) throw new Error('http');
  return (await r.json()).query?.pages || [];
};
const LOOK = { prop: 'description|pageimages', piprop: 'thumbnail', pithumbsize: 120 };
// Erst Titel, die so anfangen, dann Artikel, in denen das Wort vorkommt
async function suggest(q, signal) {
  const sort = (l) => l.sort((a, b) => a.index - b.index);
  const a = sort(await api({ ...LOOK, generator: 'prefixsearch', gpssearch: q, gpslimit: 8, pilimit: 8 }, signal));
  const b = a.length < 8 && q.length > 2 ? sort(await api({ ...LOOK, generator: 'search', gsrsearch: q, gsrlimit: 6, pilimit: 6 }, signal)) : [];
  return [...a, ...b.filter((x) => !a.some((y) => y.pageid === x.pageid))].filter((x) => !/dezambiguizare/i.test(x.title + (x.description || ''))).slice(0, 10);
}
async function article(id, have) {
  const fresh = E.shuffle(WIKI.filter((x) => !have.includes(x)));
  const tries = id ? [{ pageids: id }] : (fresh.length ? fresh : E.shuffle(WIKI)).slice(0, 5).map((titles) => ({ titles, redirects: 1 }));
  for (const base of tries) {
    const p = (await api({ prop: 'extracts', explaintext: 1, exintro: 1, exlimit: 1, ...base }))[0];
    const body = (p?.extract || '').replace(/⁠?\(d\)/g, '').replace(/\s+/g, ' ').replace(/\s*\(\s*[;,]?\s*\)/g, '').trim();
    if (body.length > (id ? 40 : 120)) {
      const cut = body.length > 1100 ? body.slice(0, body.lastIndexOf('. ', 1100) + 1 || 1100) : body;
      return { id: `wiki-${p.pageid}`, title: p.title, de: 'CC BY-SA 4.0', kind: 'Wikipedia', url: `https://ro.wikipedia.org/?curid=${p.pageid}`, body: cut, g: {} };
    }
  }
  throw new Error('leer');
}

export function Read() {
  const st = useStore();
  const [t, setT] = useState(null); const [q, setQ] = useState(''); const [hits, setHits] = useState(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  useEffect(() => {
    const term = q.trim(); setErr(''); if (!term) { setHits(null); return undefined; }
    const c = new AbortController();
    const timer = setTimeout(() => suggest(term, c.signal).then((h) => !c.signal.aborted && setHits(h)).catch((e) => { if (e.name !== 'AbortError') { setHits(null); setErr('Keine Verbindung zu Wikipedia. Gespeicherte Texte gehen auch offline.'); } }), 220);
    return () => { clearTimeout(timer); c.abort(); };
  }, [q]);
  const load = async (id) => {
    setBusy(true); setErr('');
    try {
      const x = await article(id, st.texts.map((y) => y.title));
      update((s) => { s.texts = [x, ...s.texts.filter((y) => y.id !== x.id)].slice(0, 30); });
      setT(x);
    } catch (e) { setErr(e.message === 'leer' ? 'Dieser Artikel hat keinen lesbaren Anfang. Nimm einen anderen.' : 'Keine Verbindung zu Wikipedia. Gespeicherte Texte gehen auch offline.'); } finally { setBusy(false); }
  };
  if (t) return <Reader key={t.id} t={t} onClose={() => setT(null)} />;
  const item = (x) => <Item key={x.id} title={x.title} sub={`${x.kind} · ${x.de}`} onClick={() => setT(x)} />;
  return (
    <div className="screen pad">
      <h1>Lesen</h1>
      <div className="find"><Icon n="search" /><input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Wikipedia auf Rumänisch" aria-label="Wikipedia durchsuchen" autoCapitalize="none" autoCorrect="off" spellCheck="false" /></div>
      {err && <p className="error" role="alert">{err}</p>}
      {q.trim() ? <ul className="list hits" aria-busy={busy}>{hits?.map((p) => <li key={p.pageid}><button type="button" className="item slim" disabled={busy} onClick={() => load(p.pageid)}>{p.thumbnail ? <img src={p.thumbnail.source} alt="" loading="lazy" /> : <i className="thumb"><Icon n="book" /></i>}<span><b lang="ro">{p.title}</b>{p.description && <small lang="ro">{p.description}</small>}</span></button></li>)}
        {hits && !hits.length && <li className="second" style={{ padding: '16px 0' }}>Kein Artikel gefunden</li>}</ul>
        : <>
          <Btn kind="soft" className="wide" disabled={busy} onClick={() => load()}>{busy ? 'Lädt' : 'Überrasch mich'}</Btn>
          {st.texts.length > 0 && <><h2 className="sec">Deine Artikel</h2>{st.texts.map(item)}</>}
          <h2 className="sec">Kurze Texte</h2>{TEXTS.map(item)}
        </>}
    </div>
  );
}

function Reader({ t, onClose }) {
  const [quiz, setQuiz] = useState(null); const [fill, setFill] = useState([]); const [done, setDone] = useState(null);
  const began = useRef(Date.now()); const [first] = useState(() => E.cloze(t.body));
  useEffect(() => { window.scrollTo(0, 0); const t0 = began.current; return () => { stop(); closeWord(); const min = Math.min(15, (Date.now() - t0) / 6e4); if (min > 0.3) update((s) => E.act(s, 'in', min)); }; }, []);
  // Satz für Satz auf Deutsch, bei Wikipedia-Artikeln danach auch offline da
  const [list] = useState(() => sentences(t.body)); const [de, setDe] = useState(t.tr || []); const [show, setShow] = useState(false); const [busy, setBusy] = useState(false); const [fail, setFail] = useState(false); const on = useRef(true);
  useEffect(() => { on.current = true; return () => { on.current = false; }; }, []);
  const german = async () => {
    if (show) { setShow(false); return; }
    setShow(true); setFail(false); const out = [...de]; const open = list.map((_, i) => i).filter((i) => !out[i]); if (!open.length) return;
    setBusy(true); let bad = false;
    await Promise.all([0, 1, 2].map(async () => { while (open.length && on.current && !bad) { const i = open.shift(); try { out[i] = await translate(list[i]); if (on.current) setDe([...out]); } catch { bad = true; } } }));
    if (!bad && list.every((_, i) => out[i])) update((s) => { const x = s.texts.find((y) => y.id === t.id); if (x) x.tr = out; });
    if (on.current) { setBusy(false); setFail(bad); }
  };
  const g = Object.fromEntries(Object.entries(t.g).map(([k, v]) => [E.clean(k), v]));
  const check = () => {
    const right = quiz.blanks.filter((b, i) => quiz.parts[b] === quiz.bank[fill[i]]).length;
    const xp = update((s) => { E.bump(s, 'read', 1); const n = E.addXp(s, right * 2); E.newBadges(s); return n; });
    sfx(right === quiz.blanks.length ? 'win' : 'ok'); setDone({ right, xp });
  };
  const hole = (p, i) => {
    const b = quiz.blanks.indexOf(i);
    if (b < 0) return p;
    const v = quiz.bank[fill[b]];
    return <button type="button" key={i} disabled={!!done || b !== fill.length - 1} onClick={() => setFill(fill.slice(0, -1))} aria-label={v || 'Lücke'} className={`hole ${b === fill.length ? 'now' : ''} ${done ? (v === p ? 'good' : 'bad') : ''}`}>{done && v !== p ? `${v} → ${p}` : v || ' '}</button>;
  };
  return (
    <div className="screen pad reader">
      <Back to="Lesen" onClick={onClose} />
      <h1 lang="ro"><WordText text={t.title} net="auto" /></h1>
      <p className="muted">{t.kind} · {t.de}{t.url && <> · <a href={t.url} target="_blank" rel="noreferrer">Original</a></>}</p>
      {!quiz && <>
        <Speaker text={t.body} big label="Vorlesen" />
        <Btn kind="soft" className="wide" aria-pressed={show} disabled={busy} onClick={german}>{busy ? 'Übersetzt' : show ? 'Deutsch ausblenden' : 'Sätze auf Deutsch zeigen'}</Btn>
        {show ? list.map((s, i) => <div className="pair" key={i}><p className="text" lang="ro"><WordText text={s} gloss={g} de={de[i]} net="auto" /></p><p className="second">{de[i] || (busy ? '…' : '')}</p></div>) : <p className="text" lang="ro"><WordText text={t.body} gloss={g} net="auto" /></p>}
        {show && fail && <p className="error" role="alert">Die Übersetzung braucht Internet. Versuch es gleich nochmal.</p>}
        {show && <p className="muted small">Maschinell übersetzt von Wikimedia, kann ungenau sein</p>}
        {first.blanks.length >= 2 && <Btn className="wide" onClick={() => { stop(); closeWord(); setQuiz(first); setFill([]); }}>Zum Lückenquiz</Btn>}
      </>}
      {quiz && <>
        <p className="text" lang="ro">{quiz.parts.map(hole)}</p>
        {!done && <div className="bank" lang="ro">{quiz.bank.map((x, i) => <button type="button" key={i} className={`chip ${fill.includes(i) ? 'gone' : ''}`} disabled={fill.includes(i)} onClick={() => setFill([...fill, i])}>{x}</button>)}</div>}
        {done
          ? <><p className="tip" role="status"><Icon n="check" /><span>{done.right} von {quiz.blanks.length} richtig, +{done.xp} XP</span></p><Btn className="wide" onClick={onClose}>Fertig</Btn></>
          : <Btn className="wide" disabled={fill.length < quiz.blanks.length} onClick={check}>Prüfen</Btn>}
      </>}
    </div>
  );
}
