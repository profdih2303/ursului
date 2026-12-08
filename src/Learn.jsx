import React, { useState } from 'react';
import Scene from './Scene.jsx';
import Bear from './Bear.jsx';
import { Btn, Icon, Windows } from './ui.jsx';
import { UNITS } from './content.js';
import { LINES, MISSIONS } from './content/goal.js';
import * as E from './engine.js';
import { update, useStore } from './store.js';
import { sfx } from './audio.js';

export default function Learn({ start }) {
  const st = useStore();
  const [open, setOpen] = useState(null);
  const todo = E.LESSONS.filter((l) => E.unlocked(st, l) && !st.stars[l.id]);
  const current = todo.find((l) => UNITS.indexOf(l.unit) >= st.open) || todo[0];
  const [picked, setPicked] = useState(null);
  const line = picked ?? (current ? E.lineOf(current.unit) : LINES.length - 1);
  const lit = UNITS.filter((u) => st.bosses[u.id]).length;
  const goal = E.goal(st);
  const rounds = E.today(st).n.rounds || 0; const aim = st.settings.times.length;
  const exam = goal.ready && !st.final;
  const words = (u) => start({ kind: 'words', title: `Wortschatz ${u.skill}`, keys: E.wordKeys(st, u.id) });
  return (
    <div className="screen">
      <Scene lit={lit} outfit={st.outfit} decor={st.decor} paint={st.paint} />
      <section className="next">
        <p className="muted">{lit} von {UNITS.length} Fenstern leuchten · {rounds >= aim ? 'Tagesziel erreicht' : `heute ${rounds} von ${aim} ${aim === 1 ? 'Runde' : 'Runden'}`}</p>
        <h1>{current ? <>Nächster Halt <span lang="ro">{current.unit.stop}</span></> : st.final ? 'Am Ziel' : exam ? 'Bereit für die Abschlussprüfung' : 'Fast am Ziel'}</h1>
        {current && <><p className="second">{current.title}</p><Btn className="wide" onClick={() => setOpen({ l: current, ok: true })}>Einsteigen</Btn></>}
        {exam && <><p className="second">40 Aufgaben aus allen Linien, 90 % müssen stimmen</p><Btn className="wide" onClick={() => start({ kind: 'final', title: 'Abschlussprüfung', keys: E.finalKeys() })}>Prüfung starten</Btn></>}
        {!current && !exam && <><p className="second">Auf der offenen Strecke kommt immer Neues</p><Btn className="wide" onClick={() => start({ kind: 'practice', title: 'Offene Strecke', keys: E.openKeys(st) })}>Weiterfahren</Btn></>}
      </section>
      <div className="lines">
        <div className="tabs" role="tablist" aria-label="Linien">{LINES.map((l, i) => <button type="button" role="tab" key={l.title} aria-selected={i === line} aria-label={`Linie ${i + 1}, ${l.title}`} onClick={() => setPicked(i)}>Linie {i + 1}</button>)}</div>
        <h2>{LINES[line].title}</h2><p className="second">{LINES[line].de}</p>
      </div>
      <div>{E.lineUnits(line).map((u) => { const share = E.wordShare(st, u.id); return (
        <section key={u.id} className="stop">
          <header><h2 lang="ro">{u.stop}</h2><p className="second"><span lang="ro">{u.title}</span> · {u.de}</p></header>
          <ol>
            {E.LESSONS.filter((l) => l.unit === u).map((l) => {
              const ok = E.unlocked(st, l); const n = st.stars[l.id] || 0; const dim = E.isDim(st, l.id);
              return (
                <li key={l.id} className={`${n ? 'done' : ''} ${current?.id === l.id ? 'cur' : ''} ${ok ? '' : 'locked'}`}>
                  <button type="button" onClick={() => setOpen({ l, ok })} aria-label={`${l.title}, ${!ok ? 'gesperrt' : dim ? 'auffrischen' : `${n} von 3 Fenstern`}`}>
                    <span>{l.title}</span>{!ok ? <Icon n="lock" /> : dim ? <small>Auffrischen</small> : <Windows v={n / 3} n={3} />}
                  </button>
                </li>
              );
            })}
            <li className={share >= 1 ? 'done' : ''}><button type="button" onClick={() => setOpen({ w: u })}><span>40 Wörter</span><Windows v={share} n={5} label={`${Math.round(share * 100)} Prozent gelernt`} /></button></li>
            <li className={st.missions[u.id] ? 'done' : ''}><button type="button" onClick={() => setOpen({ m: u })}><span>Mutprobe</span>{st.missions[u.id] ? <small>Gemacht</small> : <Icon n="chat" />}</button></li>
            <li className={`boss ${st.bosses[u.id] ? 'done' : ''}`}>
              <button type="button" onClick={() => setOpen({ u })}><span>Billettkontrolle</span>{st.bosses[u.id] ? <small>Bestanden</small> : <Icon n="boss" />}</button>
            </li>
          </ol>
        </section>
      ); })}</div>
      <p className="muted small pad">Mihais Linien sind erfunden, die Orte gibt es wirklich</p>
      {open && (
        <div className="sheet-bg" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={open.u ? 'Billettkontrolle' : open.w ? '40 Wörter' : open.m ? 'Mutprobe' : open.l.title}>
            {open.u ? <>
              <Bear mood="think" size={104} outfit={st.outfit} />
              <h2>Billettkontrolle <span lang="ro">{open.u.stop}</span></h2>
              <p className="second">{E.lineOf(open.u) ? 20 : 12} Aufgaben, {Math.round(E.passMark('boss', open.u.id) * 100)} % müssen stimmen. Bestehst du, geht im Palast ein Licht an, und die nächste Station ist offen. Du kannst so auch vorausfahren.</p>
              <Btn className="wide" onClick={() => start({ kind: 'boss', id: open.u.id, title: open.u.de, keys: E.bossKeys(open.u, st) })}>Billett zeigen</Btn>
            </> : open.w ? (() => { const n = E.unitWords(st, open.w.id); return <>
              <Bear mood="think" size={104} outfit={st.outfit} />
              <h2>{n.learned} von {n.all} Wörtern gelernt</h2>
              <p className="second">Ein Wort ist gelernt, wenn du es zweimal richtig hast: einmal erkannt, einmal geschrieben. Das geht am gleichen Tag, pro Runde kommen 12 Wörter.</p>
              <p className="second small" style={{ marginTop: 12 }}>{n.solid} davon sitzen schon fest. Dafür fragt Mihai nach 1, 3 und 7 Tagen nochmal.{n.due > 0 && ` Heute sind ${n.due} zum Auffrischen dran.`}</p>
              <Btn className="wide" onClick={() => words(open.w)}>{n.learned === n.all ? 'Nochmal üben' : 'Runde starten'}</Btn>
            </>; })() : open.m ? <>
              <Bear size={104} outfit={st.outfit} />
              <h2>Mutprobe</h2><p>{MISSIONS[open.m.id]}</p>
              <p className="second small" style={{ marginTop: 12 }}>Mit echten Menschen, dein Ehrenwort zählt. Bringt 25 XP und 20 Honig.</p>
              {st.missions[open.m.id]
                ? <p className="tip"><Icon n="check" /><span>Gemacht</span></p>
                : <Btn className="wide" onClick={() => { update((s) => E.doMission(s, open.m.id)); sfx('win'); setOpen(null); }}>Habe ich gemacht</Btn>}
            </> : <>
              <h2>{open.l.title}</h2>
              {open.l.rule && <>
                <p className="second">{open.l.rule.text}</p>
                <table className="rule"><tbody>{open.l.rule.table.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>
                <p className="tip"><Icon n="bulb" /><span>{open.l.rule.tip}</span></p>
              </>}
              {open.l.scene && <ul className="phrases">{open.l.s.map(([ro, de]) => <li key={ro}><b lang="ro">{ro}</b><span className="second">{de}</span></li>)}</ul>}
              {open.ok
                ? <Btn className="wide" onClick={() => start({ kind: 'lesson', id: open.l.id, title: open.l.title, keys: E.lessonKeys(open.l, st) })}>{st.stars[open.l.id] ? 'Nochmal üben' : 'Starten'}</Btn>
                : <p className="tip"><Icon n="lock" /><span>Mach zuerst die Lektion davor oder besteh eine Billettkontrolle</span></p>}
            </>}
            <Btn kind="ghost" className="wide" onClick={() => setOpen(null)}>Schliessen</Btn>
          </div>
        </div>
      )}
    </div>
  );
}
