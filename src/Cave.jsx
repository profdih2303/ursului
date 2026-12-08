import React, { useState } from 'react';
import Bear from './Bear.jsx';
import { Btn, Confetti, Icon, Windows } from './ui.jsx';
import Scene from './Scene.jsx';
import { Kit } from './Kit.jsx';
import { DECOR, OUTFITS, PAINTS } from './shop.js';
import { LINES } from './content/goal.js';
import * as E from './engine.js';
import { clips, get, getKey, replace, setKey, update, useStore } from './store.js';
import { refreshClips, sfx } from './audio.js';
import { MAX_TIMES, calendar, resize } from './remind.js';

const TABS = [['quests', 'Quests'], ['liga', 'Liga'], ['shop', 'Shop'], ['profil', 'Profil']];
export default function Cave({ tab, setTab }) {
  const st = useStore();
  return (
    <div className="screen pad">
      <div className="tabs" role="tablist">{TABS.map(([k, n]) => <button type="button" role="tab" aria-selected={tab === k} key={k} onClick={() => setTab(k)}>{n}</button>)}</div>
      {tab === 'quests' && <Quests st={st} />}
      {tab === 'liga' && <League st={st} />}
      {tab === 'shop' && <Shop st={st} />}
      {tab === 'profil' && <Profile st={st} />}
    </div>
  );
}

// Honig, der gerade gutgeschrieben wurde
function Won({ won, close }) {
  return won ? <div className="sheet-bg" onClick={close}><div className="sheet center won" role="dialog" aria-modal="true" aria-label="Belohnung"><Confetti /><Chest open /><h2>+{won.honey} Honig</h2>{won.more && <p className="second">Dazu: {won.more}</p>}<Btn className="wide" onClick={close}>Einstecken</Btn></div></div> : null;
}
const Chest = ({ open, dim }) => <svg className={`chest ${open ? 'open' : ''} ${dim ? 'dim' : ''}`} viewBox="0 0 120 96" aria-hidden="true">
  {open && <path d="M20 46L4 4h112l-16 42z" fill="#f3c05f" opacity=".2" />}
  <path d="M14 44h92v42q0 6-6 6H20q-6 0-6-6z" fill="#7a4d2c" /><path d="M14 58h92M34 44v48M86 44v48" stroke="#54331c" strokeWidth="4" />
  {open && <g fill="#f3c05f"><path d="M30 44l7-12h14l7 12zM52 44l8-16h14l8 16zM72 44l6-10h10l6 10z" /></g>}
  <g className="lid"><path d="M10 44q0-30 30-30h40q30 0 30 30z" fill="#94603f" /><path d="M34 15v29M86 15v29" stroke="#54331c" strokeWidth="4" /></g>
  <rect x="50" y="38" width="20" height="20" rx="4" fill="#f3c05f" /><path d="M60 45v6" stroke="#54331c" strokeWidth="4" strokeLinecap="round" />
</svg>;

function Quests({ st }) {
  const q = E.today(st); const ids = E.questIds(E.dayKey()); const [won, setWon] = useState(null);
  const claim = (id) => { sfx('honey'); update((s) => { s.quests = E.today(s); if (!s.quests.claimed.includes(id)) { s.quests.claimed.push(id); s.honey += 15; } }); };
  const take = (fn) => { const r = update((s) => { const x = fn(s); E.newBadges(s); return x; }); if (r) { sfx('chest'); setWon(typeof r === 'number' ? { honey: r } : r); } };
  const ready = E.chestReady(st); const opened = st.chest === E.dayKey(); const done = ids.filter((id) => (q.n[id] || 0) >= E.QUESTS[id][1]).length;
  const gift = E.levelGift(st); const got = E.weekGot(st); const top = E.WEEK_GOALS.at(-1)[0]; const n = E.BADGES.filter((x) => st.badges[x[0]]).length;
  return <>
    <div className={`panel hero ${ready ? 'ready' : ''}`}>
      <Chest open={opened} dim={!ready && !opened} />
      <div><h1>Tagestruhe</h1><p className="second">{opened ? 'Leer. Morgen steht eine neue da.' : ready ? '30 bis 100 Honig, mit Glück noch mehr' : `${done} von 3 Quests geschafft`}</p>{ready && <Btn onClick={() => take((s) => E.openChest(s))}>Öffnen</Btn>}</div>
    </div>
    {gift > 0 && <div className="panel gift"><Icon n="gift" /><div><b>Level {E.level(st.xp).n} erreicht</b><small>{gift} Honig warten</small></div><Btn onClick={() => take(E.takeLevels)}>Abholen</Btn></div>}
    {ids.map((id) => {
      const [name, goal] = E.QUESTS[id]; const v = Math.min(goal, q.n[id] || 0); const has = q.claimed.includes(id);
      return (
        <div key={id} className="quest">
          <div className="row"><b>{name}</b>{has ? <span className="muted">Abgeholt</span> : v >= goal ? <Btn onClick={() => claim(id)}>15 Honig holen</Btn> : <span className="second">{v} von {goal}</span>}</div>
          <Windows v={v / goal} n={Math.min(10, goal)} label={`${v} von ${goal}`} />
        </div>
      );
    })}
    <div className="row sec"><h2>Wochenfahrt</h2><span className="second">{st.weekXp} XP</span></div>
    <div className="ride"><span className="bar"><i style={{ width: `${Math.min(100, Math.sqrt(st.weekXp / top) * 100)}%` }} /></span>
      {E.WEEK_GOALS.map(([xp, honey], i) => <button type="button" key={xp} className={got.includes(i) ? 'got' : st.weekXp >= xp ? 'can' : ''} style={{ left: `${Math.sqrt(xp / top) * 100}%` }} disabled={got.includes(i) || st.weekXp < xp} onClick={() => take((s) => E.takeWeek(s, i))} aria-label={`${xp} XP, ${honey} Honig`}><Icon n={got.includes(i) ? 'check' : 'gift'} /><small>{xp}</small></button>)}</div>
    <div className="row sec"><h2>Abzeichen</h2><span className="second">{n} von {E.BADGES.length}</span></div>
    <ul className="medals">{E.BADGES.map((x) => <li key={x[0]} className={st.badges[x[0]] ? 'on' : ''}><i><Icon n="star" /></i><b>{x[1]}</b><small>{x[2]}</small></li>)}</ul>
    <Won won={won} close={() => setWon(null)} />
  </>;
}

const LOOKS = ['caciula', 'fular', 'ochelari', 'pai', 'bucatar', 'casti', 'mustata', 'papion'];
const look = (r, st) => (r.me ? st.outfit : LOOKS[r.name.charCodeAt(1) % LOOKS.length]);
function League({ st }) {
  const left = 7 - E.daysBetween(st.week, E.dayKey()); const rows = E.leagueTable(st); const me = rows.findIndex((r) => r.me); const above = rows[me - 1];
  return <>
    <h1>{E.LEAGUES[st.league]}-Liga</h1>
    <p className="second">{left <= 1 ? 'Letzter Tag' : `Noch ${left} Tage`}, deine Rivalen sind simuliert</p>
    <ol className="cups" aria-label="Alle Ligen">{E.LEAGUES.map((l, i) => <li key={l} className={i === st.league ? 'now' : i < st.league ? 'done' : ''} title={l}><Icon n="cup" /></li>)}</ol>
    <div className="podium">{[1, 0, 2].map((i) => <div key={i} className={`p${i + 1} ${rows[i].me ? 'me' : ''}`}><Bear size={i ? 64 : 80} mood={i ? 'happy' : 'cheer'} outfit={look(rows[i], st)} /><span><b>{i + 1}</b><small>{rows[i].name}</small><small>{rows[i].xp} XP</small></span></div>)}</div>
    <p className="tip"><Icon n="bolt" /><span>{!above ? 'Du führst. Platz 1 bringt am Sonntag 150 Honig.' : `Noch ${above.xp - st.weekXp + 1} XP bis Platz ${me}, vorbei an ${above.name}. Die ersten fünf steigen auf und bekommen Honig.`}</span></p>
    <ol className="league">{rows.map((r, i) => <React.Fragment key={r.name}>
      {i === 0 && <li className="zone">Steigt auf</li>}{i === 5 && <li className="zone">Bleibt</li>}{i === 12 && st.league > 0 && <li className="zone">Steigt ab</li>}
      <li className={r.me ? 'me' : ''}><span>{i + 1}</span><Bear head size={28} outfit={look(r, st)} /><b>{r.name}</b><em>{r.xp} XP</em></li>
    </React.Fragment>)}</ol>
  </>;
}

const Price = ({ n, what, ...p }) => <Btn kind="soft" className="price" aria-label={`${what} für ${n} Honig kaufen`} {...p}><Icon n="honey" />{n}</Btn>;
function Shop({ st }) {
  const [kind, setKind] = useState('kleider');
  const buy = (cost, fn) => { if (get().honey < cost) return; sfx('chest'); update((s) => { s.honey -= cost; fn(s); }); };
  const boost = st.boostUntil > Date.now(); const lit = Object.keys(st.bosses).length;
  const card = (id, [name, cost], art, owned, on, use, take) => <div key={id} className={`panel ${on ? 'on' : ''}`}>{art}<b>{name}</b>{owned ? <Btn kind="soft" className="price" onClick={() => update(use)}>{on ? 'Weglegen' : 'Benutzen'}</Btn> : <Price n={cost} what={name} disabled={st.honey < cost} onClick={() => buy(cost, take)} />}</div>;
  return <>
    <div className="shop-top"><Scene lit={lit} outfit={st.outfit} decor={st.decor} paint={st.paint} /></div>
    <div className="row" style={{ margin: '16px 0' }}><h1>{st.honey} Honig</h1></div>
    <div className="tabs" role="tablist">{[['kleider', 'Kleider'], ['tram', 'Tram'], ['platz', 'Platz'], ['hilfe', 'Hilfe']].map(([k, n]) => <button type="button" role="tab" key={k} aria-selected={kind === k} onClick={() => setKind(k)}>{n}</button>)}</div>
    {kind === 'kleider' && <div className="outfits">{Object.entries(OUTFITS).map(([id, x]) => card(id, x, <Bear size={104} outfit={id} />, st.outfits.includes(id), st.outfit === id, (s) => { s.outfit = s.outfit === id ? null : id; }, (s) => { s.outfits.push(id); s.outfit = id; }))}</div>}
    {kind === 'tram' && <div className="outfits">{Object.entries(PAINTS).map(([id, x]) => card(id, x, <svg viewBox="0 0 120 56" width="120" aria-hidden="true"><rect x="4" y="4" width="112" height="42" rx="8" fill="#efe9de" /><path d="M4 30h112v8q0 8-8 8H12q-8 0-8-8z" fill={x[2]} /><path d="M12 10h20v14H12zM38 10h20v14H38zM64 10h20v14H64zM90 10h18v14H90z" fill="#26282d" /><circle cx="28" cy="48" r="5" fill="#37383d" /><circle cx="92" cy="48" r="5" fill="#37383d" /></svg>, st.paints.includes(id), st.paint === id, (s) => { s.paint = s.paint === id ? null : id; }, (s) => { s.paints.push(id); s.paint = id; }))}</div>}
    {kind === 'platz' && <>{Object.entries(DECOR).map(([id, [name, cost]]) => { const own = st.decor.includes(id) || st.decor.includes(`-${id}`); const on = st.decor.includes(id); return <div key={id} className="shop"><Icon n={on ? 'check' : 'tree'} /><div><b>{name}</b><small>{on ? 'Steht auf deiner Startseite' : own ? 'Weggeräumt' : 'Für die Startseite'}</small></div>{own ? <Btn kind="soft" className="price" onClick={() => update((s) => { s.decor = s.decor.map((d) => (d === id ? `-${id}` : d === `-${id}` ? id : d)); })}>{on ? 'Wegräumen' : 'Aufstellen'}</Btn> : <Price n={cost} what={name} disabled={st.honey < cost} onClick={() => buy(cost, (s) => { s.decor.push(id); })} />}</div>; })}</>}
    {kind === 'hilfe' && <>
      <div className="shop"><Icon n="shield" /><div><b>Serienschutz</b><small>Rettet einen verpassten Tag, {st.freezes} von 2</small></div><Price n={50} what="Serienschutz" disabled={st.freezes >= 2 || st.honey < 50} onClick={() => buy(50, (s) => { s.freezes += 1; })} /></div>
      <div className="shop"><Icon n="bolt" /><div><b>Doppelte XP</b><small>{boost ? 'Läuft gerade' : '15 Minuten lang'}</small></div><Price n={30} what="Doppelte XP" disabled={boost || st.honey < 30} onClick={() => buy(30, (s) => { s.boostUntil = Date.now() + 9e5; })} /></div>
    </>}
  </>;
}

const b64 = (buf) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(new Blob([buf])); });
const SETTINGS = [['sound', 'Soundeffekte'], ['mic', 'Sprechaufgaben in Lektionen'], ['audioOnly', 'Text beim Nachsprechen verstecken'], ['phoneVoice', 'Roboterstimme des Handys als Ersatz'], ['loud', 'Ton auch im Stummmodus, stoppt Musik']];

async function saveFile(file) {
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) await navigator.share({ files: [file] });
  else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
}

function Reminders({ st }) {
  const { times, inCalendar } = st.settings;
  const [err, setErr] = useState('');
  const now = [...times].sort().join(' ');
  const set = (fn) => update((s) => { s.settings.times = fn(s.settings.times); });
  const add = async () => {
    setErr('');
    try {
      await saveFile(new File([calendar(times)], 'ursului.ics', { type: 'text/calendar' }));
      update((s) => { s.settings.inCalendar = now; });
    } catch (e) { if (e.name !== 'AbortError') setErr('Die Kalenderdatei liess sich nicht öffnen.'); }
  };
  return (
    <div className="group">
      <h2>Erinnerungen</h2>
      <p className="second">Wie oft willst du am Tag üben?</p>
      <div className="tabs times" role="group" aria-label="Runden pro Tag">{Array.from({ length: MAX_TIMES }, (_, i) => <button type="button" key={i} aria-pressed={times.length === i + 1} onClick={() => set((t) => resize(t, i + 1))}>{i + 1}</button>)}</div>
      {times.map((t, i) => <label key={i} className="switch"><span>{times.length === 1 ? 'Uhrzeit' : `Runde ${i + 1}`}</span><input type="time" className="input" value={t} onChange={(e) => { const v = e.target.value; if (v) set((all) => all.map((x, k) => (k === i ? v : x))); }} /></label>)}
      {inCalendar && inCalendar !== now && <p className="tip"><Icon n="bulb" /><span>Zeiten geändert: Lösch im Kalender zuerst die alten Ursului-Termine, jeweils mit allen zukünftigen. Dann füg die neuen hinzu.</span></p>}
      {inCalendar === now ? <p className="tip"><Icon n="check" /><span>Kalenderdatei erstellt</span></p> : null}
      <Btn kind={inCalendar === now ? 'soft' : 'main'} className="wide" onClick={add}>{inCalendar === now ? 'Nochmal öffnen' : 'In den Kalender'}</Btn>
      <p className="muted small" style={{ marginTop: 12 }}>Dein Kalender meldet sich dann jeden Tag, auch ohne Internet. Zeigt das iPhone nur das Teilen-Menü: «In Dateien sichern», dann die Datei dort antippen und alle hinzufügen.</p>
      {err && <p className="error" role="alert">{err}</p>}
    </div>
  );
}

function Profile({ st }) {
  const lv = E.level(st.xp); const goal = E.goal(st); const sg = E.stage(st);
  const [key, setK] = useState('');
  const [has, setHas] = useState(!!getKey());
  const [msg, setMsg] = useState('');
  const [file, setFile] = useState(null);
  const days = Array.from({ length: 7 }, (_, i) => E.addDays(E.weekKey(), i));
  // Zwei Schritte, weil iOS das Teilen-Menü nur direkt nach einem Tippen öffnet.
  const prepare = async () => {
    setMsg('');
    try {
      const audio = {};
      for (const k of await clips.keys()) { const c = await clips.get(k); audio[k] = { type: c.type, data: await b64(c.buf) }; }
      setFile(new File([JSON.stringify({ app: 'ursului', state: get(), audio })], `ursului-${E.dayKey()}.json`, { type: 'application/json' }));
    } catch { setMsg('Backup hat nicht geklappt.'); }
  };
  const share = async () => {
    try {
      await saveFile(file); setFile(null);
    } catch (e) { if (e.name !== 'AbortError') setMsg('Speichern hat nicht geklappt.'); }
  };
  const restore = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.app !== 'ursului' || !d.state) throw new Error('format');
      if (!window.confirm('Aktuellen Spielstand durch das Backup ersetzen?')) return;
      for (const [k, c] of Object.entries(d.audio || {})) await clips.put(k, Uint8Array.from(atob(c.data), (x) => x.charCodeAt(0)).buffer, c.type);
      replace(d.state); await refreshClips(); setMsg('Backup geladen.');
    } catch { setMsg('Das ist kein gültiges Ursului-Backup.'); }
  };
  return <>
    <div className="me-head"><Bear size={112} outfit={st.outfit} /><div><h1>Level {lv.n}</h1><p className="second">Noch {lv.to - st.xp} XP bis Level {lv.n + 1}</p><Windows v={(st.xp - lv.from) / (lv.to - lv.from)} label={`${st.xp} XP`} /></div></div>
    <h2>Weg zum Ziel</h2>
    <p className="figure"><strong>{goal.pct} %</strong><span className="second">{st.final ? 'Abschlussprüfung bestanden' : goal.ready ? 'bereit für die Abschlussprüfung' : 'bis zur Abschlussprüfung'}</span></p>
    <ul className="skills">{goal.parts.map((p) => <li key={p.name}><span>{p.name}</span><span className="second">{p.n} von {p.of}</span></li>)}</ul>
    <p className="muted small">Ein Wort sitzt, wenn du es über elf Tage verteilt viermal gewusst hast und es nicht überfällig ist. Deinen Akzent kann nur jemand aus Iași beurteilen, dafür sind die Mutproben da.</p>
    <h2 className="sec">Dein Niveau</h2>
    <ol className="stages">{E.STAGES.map(([n, de], i) => <li key={n} className={i < sg.at ? 'done' : i === sg.at ? 'now' : ''}><b>{n}</b><small>{de}</small></li>)}</ol>
    {sg.next && <><p className="second">Bis {sg.next[0]} fehlt noch:</p><ul className="skill-list">{sg.parts.map((p) => <li key={p.name} className="skill"><span className="row"><span>{p.name}</span><em>{p.n} von {p.of}</em></span><span className="bar"><i style={{ width: `${(p.n / p.of) * 100}%` }} /></span></li>)}</ul></>}
    <p className="muted small">Eine grobe Schätzung der App, kein Zertifikat. Für echtes C1 und C2 brauchst du dazu viel Lesen, Hören und Reden mit Menschen.</p>
    <h2 className="sec">Linien</h2>
    <ul className="skills">{LINES.map((l, i) => <li key={l.title}><span>{l.title}</span><Windows v={E.lineUnits(i).filter((u) => st.bosses[u.id]).length / 6} n={6} /></li>)}</ul>
    <div className="group"><div className="row"><h2>Diese Woche</h2><span className="second">{st.weekXp} XP</span></div>
      <ol className="week">{days.map((d, i) => { const xp = st.days[d] || 0; return <li key={d} className={d === E.dayKey() ? 'now' : ''} aria-label={`${xp} XP`}><span className="block">{Array.from({ length: 10 }, (_, k) => <i key={k} className={10 - k <= Math.ceil(xp / 10) ? 'on' : ''} />)}</span>{['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][i]}</li>; })}</ol>
      <p className="muted small">Ein Fenster pro 10 XP</p></div>
    <div className="group"><h2>Stimme und Ohr</h2><p className="second">Einmal im WLAN laden, dann läuft alles auf dem Handy</p><Kit kit="packs" /><Kit kit="voice" /><Kit kit="ear" /><p className="muted small sec">Künstliche Stimme: Supertonic 3, verkleinert (<a href="./supertonic-license.txt">Open RAIL-M</a>). Ohr: whisper-ro von ReaderBench (Apache 2.0)</p></div>
    <Reminders st={st} />
    <div className="group"><h2>Einstellungen</h2>{SETTINGS.map(([k, n]) => <label key={k} className="switch"><span>{n}</span><input type="checkbox" checked={st.settings[k]} onChange={(e) => { const v = e.target.checked; update((s) => { s.settings[k] = v; }); }} /></label>)}</div>
    <div className="group">
      <h2>Claude API-Key</h2>
      <p className="second small">Für KI-Gespräche und Worterklärungen mit Claude Sonnet 5.5. Der Key bleibt auf diesem Gerät und geht nur an Anthropic. Setz in der Claude Console am besten ein Ausgabenlimit.</p>
      {has
        ? <div className="row"><span>Key gespeichert</span><Btn kind="ghost" onClick={() => { setKey(''); setHas(false); }}>Entfernen</Btn></div>
        : <form className="search" onSubmit={(e) => { e.preventDefault(); if (key.trim()) { setKey(key.trim()); setHas(!!getKey()); setK(''); } }}><input className="input" type="password" autoComplete="off" value={key} onChange={(e) => setK(e.target.value)} placeholder="sk-ant-..." aria-label="API-Key" /><Btn type="submit">OK</Btn></form>}
    </div>
    <div className="group">
      <h2>Backup</h2>
      <p className="second small">Spielstand und Aufnahmen liegen nur auf diesem Gerät. Der API-Key ist nicht im Backup.</p>
      <div className="row" style={{ justifyContent: 'flex-start', marginTop: 16 }}>{file ? <Btn onClick={share}>Datei speichern</Btn> : <Btn kind="soft" onClick={prepare}>Backup erstellen</Btn>}<label className="file">Laden<input type="file" accept="application/json,.json" onChange={restore} /></label></div>
      {msg && <p role="status">{msg}</p>}
    </div>
  </>;
}
