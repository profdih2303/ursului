import React, { useEffect, useRef, useState } from 'react';
import Bear from './Bear.jsx';
import { Btn, Icon, Speaker } from './ui.jsx';
import { ACCENT, WORDS } from './content.js';
import { LINES } from './content/goal.js';
import * as E from './engine.js';
import { clips } from './store.js';
import { canPlay, clipCount, decode, hasClip, record, refreshClips, say, sfx } from './audio.js';
import { Back } from './Practice.jsx';

/* ================= Akzent ================= */
const GROUPS = [['Akzent', [...ACCENT.filter((a) => a.dialect), ...ACCENT.filter((a) => !a.dialect)].flatMap((a) => a.items)], ...LINES.map((_, i) => [`Linie ${i + 1}`, E.lineUnits(i).flatMap((u) => u.lessons.flatMap((l) => l.s))])];
const STUDIO = GROUPS.flatMap((g) => g[1]);

export function Iasi({ start, back, studio }) {
  return (
    <div className="screen pad">
      <Back to="Akzent" onClick={back} /><h1>So klingt Iași</h1>
      <div className="panel feature">
        <div>
          <h2>Stimmen-Studio</h2>
          <p className="second">{clipCount()} von {STUDIO.length} Sätzen haben schon eine echte Stimme aus Iași</p>
          <Btn onClick={() => studio()}>Aufnehmen</Btn>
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

export function Studio({ onClose }) {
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
      <Back to="Iași" onClick={onClose} />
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

