import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Btn, Icon, Speaker } from './ui.jsx';
import * as D from './dict.js';
import { TOPICS } from './content/net.js';
import { clean, dayKey, noWord } from './engine.js';
import { calling } from './audio.js';
import { getKey, update, useStore } from './store.js';
import { errorText, explain } from './ai.js';
import { around, fitting, inContext, sentences, translate, where } from './translate.js';

/* ---------- Ein Wortfenster für die ganze App ---------- */
let current = null; const subs = new Set();
const set = (w) => { current = w; subs.forEach((f) => f()); };
export const openWord = (word, info = {}) => set({ word: D.normal(word), ...info, n: (current?.n || 0) + 1 });
export const closeWord = () => current && set(null);
const useWord = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => current);

const WORD = /([\p{L}]+(?:[-’'][\p{L}]+)*)/u;
// Rumänischer Text, in dem jedes Wort antippbar ist. Tippen spricht nichts vor.
// net: auto = Satz online mitübersetzen, ask = nur auf Knopfdruck, miss = nur wenn das Wort fehlt, no = nie. de = bekannte Übersetzung des Satzes.
export function WordText({ text, gloss, de, net = 'ask' }) {
  const cur = useWord(); const parts = text.split(WORD);
  const open = (p, i) => openWord(p, { from: text, i, gloss: gloss?.[clean(p)], de, net });
  return parts.map((p, i) => (i % 2 ? <span key={i} role="button" tabIndex={0} className={`w ${gloss?.[clean(p)] ? 'known' : ''} ${cur?.from === text && cur?.i === i ? 'sel' : ''}`} onClick={(e) => { e.stopPropagation(); open(p, i); }} onKeyDown={(e) => e.key === 'Enter' && open(p, i)}>{p}</span> : p));
}

const Chips = ({ list, go }) => <div className="chips">{list.map(([w, de]) => <button type="button" key={w} onClick={() => go(w)}><b lang="ro">{w}</b>{de && <small>{de}</small>}</button>)}</div>;
const Say = ({ text }) => (calling() ? null : <Speaker text={text} mini />); // im Telefonat würde es der Figur ins Wort fallen

function Details({ e, form, go }) {
  const t = e.t || {}; const info = D.formInfo(e, form); const [tense, setTense] = useState(0); const list = e.p === 'v' ? D.tenses(e) : [];
  const [net, setNet] = useState(null);
  useEffect(() => { let on = true; setNet(null); D.web(e.w).then((x) => on && setNet(x)).catch(() => {}); return () => { on = false; }; }, [e.w]);
  return <section className="entry">
    <p className="muted small">{[D.POS[e.p], D.GENDER[e.g], e.ipa && `[${e.ipa}]`].filter(Boolean).join(' · ')}</p>
    <div className="row"><h3 lang="ro">{e.p === 'v' ? `a ${e.w}` : e.w}</h3><Say text={e.w} /></div>
    {info && <p className="second"><b lang="ro">{form}</b>: {info}</p>}
    {e.de?.length > 0 && <p className="means">{e.de.join(', ')}</p>}
    {e.q === 0 && <p className="muted small">Über Englisch übersetzt, kann ungenau sein. Englisch: {e.en?.slice(0, 2).join('; ')}</p>}
    {!e.de?.length && <p className="means">Englisch: {e.en?.join('; ')}</p>}
    {net?.note && <p className="tip"><Icon n="bulb" /><span>{net.note}</span></p>}
    {e.ex?.length > 0 && <><h4>Beispiele</h4><ul className="phrases">{e.ex.map(([ro, de]) => <li key={ro} className="say"><span><b lang="ro">{ro}</b><span className="second">{de}</span></span><Say text={ro} /></li>)}</ul></>}
    {list.length > 0 && <>
      <h4>Zeiten und Personen</h4>
      <div className="scroll">{list.map((x, i) => <button type="button" key={x[0]} aria-pressed={i === tense} onClick={() => setTense(i)}>{x[0]}</button>)}</div>
      <table className="rule forms"><tbody>{(list[tense] || list[0])[2].map((f, i) => <tr key={i}><td className="muted">{D.PERSONS[i]}</td><td lang="ro" className={f.split(' ').includes(form) ? 'hit' : ''}>{f}</td></tr>)}</tbody></table>
      {t.ip?.[0] && <p className="second small">Befehl: <span lang="ro">{t.ip[0]}!</span> zu einer Person, <span lang="ro">{t.ip[1]}!</span> zu mehreren</p>}
    </>}
    {e.p === 'n' && (t.pi || t.pl) && <><h4>Formen</h4><table className="rule forms"><tbody>
      <tr><td /><td className="muted">Einzahl</td><td className="muted">Mehrzahl</td></tr>
      <tr><td className="muted">ohne Artikel</td><td lang="ro">{e.g === 'f' ? 'o' : 'un'} {t.si || e.w}</td><td lang="ro">{e.g === 'm' ? 'doi' : 'două'} {t.pi || t.pl}</td></tr>
      {t.sd && <tr><td className="muted">mit Artikel</td><td lang="ro">{t.sd}</td><td lang="ro">{t.pd}</td></tr>}
      {t.sdg && <tr><td className="muted">Genitiv, Dativ</td><td lang="ro">{t.sdg}</td><td lang="ro">{t.pdg}</td></tr>}
    </tbody></table></>}
    {e.p === 'a' && t.f && <><h4>Formen</h4><p className="second" lang="ro">{[e.w, t.f, t.mp, t.fp].filter(Boolean).join(', ')}</p></>}
    {net?.groups.slice(0, 3).map((g) => <React.Fragment key={g.name}><h4>{g.name}</h4><Chips list={g.words} go={go} /></React.Fragment>)}
  </section>;
}

export function WordSheet({ onNet }) {
  const w = useWord(); const st = useStore();
  const [res, setRes] = useState(null); const [big, setBig] = useState(false); const [ai, setAi] = useState(''); const [busy, setBusy] = useState(false);
  const [ctx, setCtx] = useState(null);
  const box = useRef(null); const y0 = useRef(null); const live = useRef(0);
  const online = async () => {
    const my = live.current; setCtx({ wait: true }); let out;
    try {
      const r = await D.lookup(w.word).catch(() => null); const name = isName(w, r);
      if (name && r.name) { if (my === live.current) setCtx(null); return; } // Namen braucht man nicht zu übersetzen
      const x = w.from ? spot(w) : null; out = x && w.net !== 'miss' && x.s.includes(' ') ? await inContext(x.s, x.at, x.word) : {};
      if (!out.word && !r?.parts && (name || !r?.entries.some((y) => y.de?.length))) {
        const t = await translate(x && name ? x.word : r?.entries[0]?.w || w.word);
        out = { ...out, word: !name ? t : out.de && fitting([t], out.de) && D.normal(t) !== w.word ? t : 'Eigenname' };
      }
      if (out.de) { // kurz: nur die Wörter rundherum, aus dem ganzen Satz geschnitten, damit der Sinn stimmt
        const sense = fitting(r?.entries.flatMap((y) => y.de || []) || [], out.de) || out.word; const at = sense ? where(sense, out.de) : -1;
        out.near = at >= 0 ? around(out.de, at, 4) : around(x.s, x.at) === x.s ? out.de : await translate(around(x.s, x.at)).catch(() => out.de);
      }
    } catch { out = { err: true }; }
    if (my === live.current) setCtx(out);
  };
  useEffect(() => {
    if (!w) { setBig(false); return undefined; }
    let on = true; live.current++; setRes(null); setCtx(null); setAi(''); setBusy(false); if (w.net === 'auto') online(); box.current?.scrollTo(0, 0);
    D.lookup(w.word).then((r) => {
      if (!on) return; setRes(r); const e = r.entries[0]; if (!r.entries.some((x) => x.de?.length) && !r.parts && !r.name && !w.gloss && (w.net || 'miss') === 'miss') online(); if (!e || isName(w, r) || noWord(e.w)) return;
      update((s) => { const l = s.looked[e.w] || { n: 0, b: 0, due: dayKey(), de: D.short(e) }; s.looked[e.w] = { ...l, n: l.n + 1 }; const k = Object.keys(s.looked); if (k.length > 600) delete s.looked[k.find((x) => !s.looked[x].keep) || k[0]]; });
    }).catch(() => on && setRes({ word: w.word, entries: [], off: true }));
    return () => { on = false; };
  }, [w?.n]); // eslint-disable-line
  if (!w) return null;
  // Bedeutung passend zum Satz zuerst
  const name = res && isName(w, res); const spotted = w.from?.includes(' ') ? spot(w) : null;
  const known = w.de || ctx?.de; const here = !name && fitting(res?.entries.flatMap((x) => x.de || []) || [], known);
  const entries = name ? [] : here ? [...res.entries].sort((a, b) => !!b.de?.includes(here) - !!a.de?.includes(here)) : res?.entries || [];
  const e = entries[0]; const kept = e && st.looked[e.w]?.keep;
  const close = closeWord;
  const ask = async () => { const my = live.current; setBusy(true); let out; try { out = await explain(w.word, spot(w).s); } catch (x) { out = errorText(x); } if (my === live.current) { setAi(out); setBusy(false); } };
  const plainText = res?.parts ? res.parts.map(([a, b]) => `${a}: ${b}`).join(' · ') : e ? D.short(e) : '';
  const top = (name && res.name?.text) || w.gloss || here || ctx?.word; const rest = top && plainText && plainText !== top && !plainText.startsWith('englisch') ? plainText.split(', ').filter((x) => x !== top).join(', ') : '';
  const text = top || plainText || (ctx?.wait ? 'Übersetzt' : res ? (res.off ? 'Wörterbuch noch nicht geladen, dafür braucht es einmal Internet' : ctx?.err ? 'Steht nicht im Wörterbuch, und online klappt es gerade nicht' : name ? 'Eigenname' : 'Steht nicht im Wörterbuch, vielleicht ein Name') : '');
  return <>
    {big && <div className="sheet-bg word-bg" onClick={close} />}
    <div ref={box} className={`word ${big ? 'big' : ''}`} role="dialog" aria-label={`Wort ${w.word}`}
      onTouchStart={(x) => { y0.current = x.touches[0].clientY; }} onTouchEnd={(x) => { const d = x.changedTouches[0].clientY - y0.current; if (d < -30 && !big) setBig(true); else if (d > 50 && box.current.scrollTop <= 0) { if (big) setBig(false); else close(); } }}>
      <div className="word-head">
        <button type="button" className="word-main" aria-expanded={big} onClick={() => setBig(!big)}>
          <i className="grip" /><h3 lang="ro">{w.word}</h3><p className={top && known ? 'here' : ''}>{text}</p>{rest && <small className="muted">Sonst auch: {rest}</small>}{!big && res && e && <small className="muted">Antippen für Beispiele und Formen</small>}
        </button>
        <Say text={w.word} />
        <button type="button" className="icon-btn" aria-label="Schliessen" onClick={close}><Icon n="x" /></button>
      </div>
      {w.from && (ctx?.de ? <div className="ctx say"><span><p>{big || ctx.near === ctx.de ? ctx.de : `… ${ctx.near} …`}</p>{spotted && <small className="second" lang="ro">{big ? spotted.s : around(spotted.s, spotted.at)}</small>}<small className="muted">Maschinell übersetzt von Wikimedia</small></span>{spotted && <Say text={big ? spotted.s : around(spotted.s, spotted.at)} />}</div>
        : ctx?.wait ? <div className="ctx"><p className="muted" role="status">Wird übersetzt</p></div>
          : ctx?.err ? <div className="ctx"><p className="muted">Übersetzen geht gerade nicht, vielleicht fehlt Internet</p></div>
            : w.net === 'ask' && !w.de && !(name && res.name) && w.from.includes(' ') ? <button type="button" className="ctx hint" onClick={online}><Icon n="book" />Im Satz übersetzen</button> : null)}
      {big && <div className="word-body">
        {e && <div className="row two"><Btn kind="soft" onClick={() => update((s) => { const l = s.looked[e.w]; if (l) { l.keep = !l.keep; l.due = dayKey(); } })}>{kept ? 'Gemerkt' : 'Wort merken'}</Btn>{onNet && <Btn kind="soft" onClick={() => { closeWord(); onNet(e.w); }}>Im Wortnetz zeigen</Btn>}</div>}
        {entries.slice(0, 3).map((x) => <Details key={x.w + x.p} e={x} form={res.word} go={(n) => openWord(n)} />)}
        {getKey() && w.from && (ai ? <p className="tip"><Icon n="bulb" /><span>{ai}</span></p> : <Btn kind="soft" className="wide" disabled={busy} onClick={ask}>{busy ? 'Moment' : 'KI fragen: Was heisst es in diesem Satz?'}</Btn>)}
      </div>}
    </div>
  </>;
}
// Gross geschriebene bekannte Vornamen und Orte sind immer Namen, Nachnamen und Dörfer nur, wenn das Wörterbuch nichts hat.
// Sonst: mitten im Satz gross geschrieben und im Wörterbuch höchstens unter den seltenen
const isName = (w, r) => {
  if (r?.name && !r.entries.some((e) => !e.rare) && !w.from) return true;
  if (!w.from) return false; const { s, at, word } = spot(w); const big = /^\p{Lu}/u.test(word);
  if (r?.name && (big ? r.name.strong || !r.entries.length : !r.entries.length)) return true;
  return at > 0 && /^\p{Lu}/u.test(word) && !/^[„"«(–-]*$/.test(s.slice(0, at)) && !r?.entries.some((e) => !e.rare);
};
// Der Satz um das angetippte Wort und die Stelle darin
function spot(w) {
  const parts = w.from.split(WORD); const at = parts.slice(0, w.i).join('').length; let from = 0;
  for (const s of sentences(w.from)) { const a = w.from.indexOf(s, from); from = a + s.length; if (at < from) return { s, at: at - a, word: parts[w.i] }; }
  return { s: w.from, at, word: parts[w.i] };
}

/* ---------- Lexikon mit Wortnetz ---------- */
// Erster Blick: reihum aus jedem Zweig ein Wort, damit das Netz bunt beginnt
const overview = (x) => { if (x.groups.length < 2) return x; const words = []; for (let i = 0; i < 7 && words.length < 6; i++) for (const g of x.groups) if (g.words[i] && words.length < 6) words.push(g.words[i]); return { ...x, groups: [{ name: 'Überblick', words }, ...x.groups] }; };
const SPOTS = [[50, 14], [83, 30], [83, 70], [50, 86], [17, 70], [17, 30]];
function Web({ word, go }) {
  const [net, setNet] = useState(null); const [de, setDe] = useState(''); const [g, setG] = useState(0);
  useEffect(() => { let on = true; setG(0); D.web(word).then((x) => on && setNet(overview(x))).catch(() => on && setNet({ groups: [] })); D.entry(word).then((e) => on && setDe(e ? D.short(e) : '')).catch(() => {}); return () => { on = false; }; }, [word]);
  const group = net?.groups[g]; const list = group?.words.slice(0, 6) || [];
  return <>
    <div className="web" key={word + g}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{list.map((x, i) => <path key={x[0]} d={`M50 50L${SPOTS[i][0]} ${SPOTS[i][1]}`} vectorEffect="non-scaling-stroke" />)}</svg>
      <button type="button" className="web-mid" onClick={() => openWord(word)}><b lang="ro">{word}</b><small>{de.split(', ').slice(0, 2).join(', ')}</small></button>
      {list.map(([w, d], i) => <button type="button" key={w} className="web-node" style={{ left: `${SPOTS[i][0]}%`, top: `${SPOTS[i][1]}%`, animationDelay: `${i * 40}ms` }} onClick={() => go(w)}><b lang="ro">{w}</b>{d && <small>{d}</small>}</button>)}
    </div>
    {net && !net.groups.length && <p className="second center">Zu diesem Wort kenne ich noch keine Verwandten</p>}
    {net?.groups.length > 0 && <div className="scroll">{net.groups.map((x, i) => <button type="button" key={x.name} aria-pressed={i === g} onClick={() => setG(i)}>{x.name}</button>)}</div>}
    {net?.note && <p className="tip"><Icon n="bulb" /><span>{net.note}</span></p>}
    <Btn kind="soft" className="wide" onClick={() => openWord(word)}>Bedeutung, Beispiele und Formen</Btn>
  </>;
}

export function Lexicon({ word, setWord, start }) {
  const st = useStore();
  const [q, setQ] = useState(''); const [net, setNet] = useState(null); const [hits, setHits] = useState([]); const [trail, setTrail] = useState([]);
  useEffect(() => { let on = true; if (!q.trim()) { setHits([]); return undefined; } setNet(null); D.search(q).then(async (x) => { if (on) setHits(x); if (x.length < 6) { const m = (await D.searchMore(q)).filter((y) => !x.some((z) => z[0] === y[0])); if (on) setHits([...x, ...m]); } }).catch(() => {}); return () => { on = false; }; }, [q]);
  const online = async () => { const t = q.trim(); setNet({ wait: true }); try { const [de, ro] = await Promise.all([translate(t), translate(t, 'de', 'ro')]); setNet({ t, de, ro }); } catch { setNet({ err: true }); } };
  const go = (w) => { const b = w.replace(/^a (se )?/, ''); if (word && word !== b) setTrail([...trail, word].slice(-12)); setWord(b); setQ(''); window.scrollTo(0, 0); };
  const back = () => { setWord(trail.at(-1) || null); setTrail(trail.slice(0, -1)); };
  const mine = Object.entries(st.looked).filter(([x, l]) => !noWord(x) && (l.keep || l.n > 1)).sort((a, b) => (b[1].keep ? 99 : b[1].n) - (a[1].keep ? 99 : a[1].n));
  return (
    <div className="screen pad">
      <h1>Lexikon</h1>
      <div className="find"><Icon n="search" /><input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rumänisch oder Deutsch" aria-label="Wort suchen" autoCapitalize="none" autoCorrect="off" spellCheck="false" /></div>
      {q.trim() ? <ul className="list">{hits.map(([w, p, de]) => <li key={w + p}><button type="button" className="item slim" onClick={() => go(w)}><span><b lang="ro">{p === 'v' ? `a ${w}` : w}</b><small>{de}</small></span><Icon n="right" /></button></li>)}{!hits.length && <li className="second" style={{ padding: '16px 0' }}>Nichts im Wörterbuch gefunden</li>}
        <li>{net?.t === q.trim() ? <ul className="phrases"><li><b>{net.de}</b><span className="second">Rumänisch → Deutsch</span></li><li><b lang="ro">{net.ro}</b><span className="second">Deutsch → Rumänisch</span></li><li className="muted small">Maschinell übersetzt von Wikimedia, kann ungenau sein</li></ul>
          : <Btn kind="soft" className="wide" disabled={net?.wait} onClick={online}>{net?.wait ? 'Übersetzt' : net?.err ? 'Kein Internet, nochmal versuchen' : 'Online übersetzen'}</Btn>}</li></ul>
        : word ? <>{trail.length > 0 || word ? <button type="button" className="back" style={{ marginTop: 8 }} onClick={back}><Icon n="back" /> {trail.at(-1) || 'Übersicht'}</button> : null}<Web word={word} go={go} /></>
          : <>
            <h2 className="sec">Wortnetze</h2><p className="second">Tipp ein Wort an und hangel dich weiter</p>
            <div className="chips" style={{ marginTop: 12 }}>{TOPICS.map((t) => <button type="button" key={t} onClick={() => go(t)}><b lang="ro">{t}</b></button>)}<button type="button" onClick={async () => go(await D.randomWord())}><b>Zufallswort</b></button></div>
            <h2 className="sec">Meine Wörter</h2>
            {mine.length ? <>
              <p className="second">Gemerkt oder mehrmals nachgeschlagen</p>
              <ul className="list" style={{ marginTop: 8 }}>{mine.slice(0, 40).map(([w, l]) => <li key={w}><button type="button" className="item slim" onClick={() => openWord(w)}><span><b lang="ro">{w}</b><small>{l.de}</small></span><small className="muted">{l.b >= 4 ? 'Sitzt' : l.n > 1 ? `${l.n} × gesucht` : ''}</small></button></li>)}</ul>
              {mine.length > 3 && <Btn className="wide" onClick={() => start({ kind: 'words', title: 'Meine Wörter', mine: true })}>Meine Wörter üben</Btn>}
            </> : <p className="second">Merk dir Wörter im Wortfenster, dann sammeln sie sich hier</p>}
            <p className="muted small sec">Daten: Wiktionary (CC BY-SA 4.0) und Tatoeba (CC BY 2.0)</p>
          </>}
    </div>
  );
}
