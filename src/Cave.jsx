import React, { useState } from 'react';
import Bear from './Bear.jsx';
import { Btn, Icon, Windows } from './ui.jsx';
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

function Quests({ st }) {
  const q = E.today(st);
  const claim = (id) => { sfx('honey'); update((s) => { s.quests = E.today(s); if (!s.quests.claimed.includes(id)) { s.quests.claimed.push(id); s.honey += 15; } }); };
  return <>
    <h1>Heute</h1>
    {E.questIds(E.dayKey()).map((id) => {
      const [name, goal] = E.QUESTS[id]; const n = Math.min(goal, q.n[id] || 0); const got = q.claimed.includes(id);
      return (
        <div key={id} className="quest">
          <div className="row"><b>{name}</b>{got ? <span className="muted">Abgeholt</span> : n >= goal ? <Btn onClick={() => claim(id)}>15 Honig holen</Btn> : <span className="second">{n} von {goal}</span>}</div>
          <Windows v={n / goal} n={Math.min(10, goal)} label={`${n} von ${goal}`} />
        </div>
      );
    })}
    <p className="muted small">Jede Quest bringt 15 Honig</p>
    <h2 className="sec">Abzeichen</h2>
    <ul className="badges">{E.BADGES.map((x) => <li key={x[0]} className={st.badges[x[0]] ? 'on' : ''}><Icon n="star" /><span><b>{x[1]}</b><small>{x[2]}</small></span></li>)}</ul>
  </>;
}

function League({ st }) {
  const left = 7 - E.daysBetween(st.week, E.dayKey());
  return <>
    <h1>{E.LEAGUES[st.league]}-Liga</h1>
    <p className="second">{left <= 1 ? 'Letzter Tag' : `Noch ${left} Tage`}, deine Rivalen sind simuliert</p>
    <ol className="league">{E.leagueTable(st).map((r, i) => <React.Fragment key={r.name}>
      {i === 0 && <li className="zone">Steigt auf</li>}{i === 5 && <li className="zone">Bleibt</li>}{i === 12 && st.league > 0 && <li className="zone">Steigt ab</li>}
      <li className={r.me ? 'me' : ''}><span>{i + 1}</span><b>{r.name}</b><em>{r.xp} XP</em></li>
    </React.Fragment>)}</ol>
  </>;
}

const SHOP = [['caciula', 'Căciulă', 40], ['fular', 'Schal', 60], ['ochelari', 'Sonnenbrille', 90], ['coroana', 'Krone', 250]];
const Price = ({ n, what, ...p }) => <Btn kind="soft" className="price" aria-label={`${what} für ${n} Honig kaufen`} {...p}><Icon n="honey" />{n}</Btn>;
function Shop({ st }) {
  const buy = (cost, fn) => { if (get().honey < cost) return; sfx('honey'); update((s) => { s.honey -= cost; fn(s); }); };
  const boost = st.boostUntil > Date.now();
  return <>
    <h1>{st.honey} Honig</h1>
    <div className="outfits">{SHOP.map(([id, name, cost]) => (
      <div key={id} className="panel"><Bear size={112} outfit={id} /><b>{name}</b>
        {st.outfits.includes(id)
          ? <Btn kind="soft" className="price" onClick={() => update((s) => { s.outfit = s.outfit === id ? null : id; })}>{st.outfit === id ? 'Ausziehen' : 'Anziehen'}</Btn>
          : <Price n={cost} what={name} disabled={st.honey < cost} onClick={() => buy(cost, (s) => { s.outfits.push(id); s.outfit = id; })} />}
      </div>
    ))}</div>
    <h2 className="sec">Für unterwegs</h2>
    <div className="shop"><Icon n="shield" /><div><b>Serienschutz</b><small>Rettet einen verpassten Tag, {st.freezes} von 2</small></div><Price n={50} what="Serienschutz" disabled={st.freezes >= 2 || st.honey < 50} onClick={() => buy(50, (s) => { s.freezes += 1; })} /></div>
    <div className="shop"><Icon n="bolt" /><div><b>Doppelte XP</b><small>{boost ? 'Läuft gerade' : '15 Minuten lang'}</small></div><Price n={30} what="Doppelte XP" disabled={boost || st.honey < 30} onClick={() => buy(30, (s) => { s.boostUntil = Date.now() + 9e5; })} /></div>
  </>;
}

const b64 = (buf) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(new Blob([buf])); });
const SETTINGS = [['sound', 'Soundeffekte'], ['mic', 'Sprechaufgaben in Lektionen'], ['audioOnly', 'Text beim Nachsprechen verstecken']];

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
  const lv = E.level(st.xp); const goal = E.goal(st);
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
    <h2 className="sec">Linien</h2>
    <ul className="skills">{LINES.map((l, i) => <li key={l.title}><span>{l.title}</span><Windows v={E.lineUnits(i).filter((u) => st.bosses[u.id]).length / 6} n={6} /></li>)}</ul>
    <div className="group"><div className="row"><h2>Diese Woche</h2><span className="second">{st.weekXp} XP</span></div>
      <ol className="week">{days.map((d, i) => { const xp = st.days[d] || 0; return <li key={d} className={d === E.dayKey() ? 'now' : ''} aria-label={`${xp} XP`}><span className="block">{Array.from({ length: 10 }, (_, k) => <i key={k} className={10 - k <= Math.ceil(xp / 10) ? 'on' : ''} />)}</span>{['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][i]}</li>; })}</ol>
      <p className="muted small">Ein Fenster pro 10 XP</p></div>
    <Reminders st={st} />
    <div className="group"><h2>Einstellungen</h2>{SETTINGS.map(([k, n]) => <label key={k} className="switch"><span>{n}</span><input type="checkbox" checked={st.settings[k]} onChange={(e) => { const v = e.target.checked; update((s) => { s.settings[k] = v; }); }} /></label>)}</div>
    <div className="group">
      <h2>Claude API-Key</h2>
      <p className="second small">Für Gespräche und Worterklärungen mit Claude Sonnet 5.5. Der Key bleibt auf diesem Gerät und geht nur an Anthropic. Setz in der Claude Console am besten ein Ausgabenlimit.</p>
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
