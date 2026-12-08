import React, { useEffect, useState } from 'react';
import Bear from './Bear.jsx';
import { Btn, Icon, Speaker, Windows } from './ui.jsx';
import { CURSE, CURSE_ALL } from './content/curse.js';
import * as E from './engine.js';
import { SKILLS, canMake, label, trend, weakest } from './skills.js';
import { useStore } from './store.js';

export const Item = ({ icon, title, sub, onClick, end }) => (
  <button type="button" className="item" onClick={onClick}>{icon && <Icon n={icon} />}<span><b>{title}</b><small>{sub}</small></span>{end}</button>
);
export const Back = ({ to, onClick }) => <button type="button" className="back" onClick={onClick}><Icon n="back" /> {to}</button>;
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} und ${a.at(-1)}`);

// Eine Fähigkeit als Zeile: Anteil, Trend, Einschätzung
function Skill({ s, stat, onClick }) {
  const t = trend(stat.h);
  return <li><button type="button" className={`skill ${stat.p < 0.55 ? 'weak' : ''}`} onClick={onClick}>
    <span className="row"><b>{s.name}</b><em>{t !== 0 && <Icon n={t > 0 ? 'up' : 'sink'} />}{label(stat.p)}</em></span>
    <span className="bar"><i style={{ width: `${Math.max(4, stat.p * 100)}%` }} /></span>
  </button></li>;
}

export function Practice({ start, open }) {
  const st = useStore();
  const [view, setView] = useState(null);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  const due = E.dueMistakes(st); const dim = E.dimLessons(st).length; const words = E.dueWords(st).length; const mine = E.dueMine(st).length;
  const seen = E.LESSONS.filter((l) => st.stars[l.id]);
  const pool = seen.length ? seen : E.LESSONS.filter((l) => E.unlocked(st, l));
  const go = (kind, title, extra) => start({ kind: kind === 'blitz' ? 'blitz' : 'practice', title, keys: E.practiceKeys(kind, pool, st), ...extra });
  const train = (s) => start({ kind: 'practice', title: s.name, focus: s.id, keys: E.coachKeys(st, s.id) });
  if (view === 'stats') return <Stats st={st} train={train} back={() => setView(null)} />;
  if (view === 'curse') return <Curse st={st} start={start} back={() => setView(null)} />;
  const weak = weakest(st, E.dayKey());
  const more = <Icon n="right" />;
  return (
    <div className="screen pad">
      <h1>Üben</h1>
      <div className="panel feature">
        <div>
          <h2>Dein Training</h2>
          <p className="second">{weak.length ? `Neue Aufgaben zu ${list(weak.map((w) => `«${w.name}»`))}` : 'Neue Aufgaben zum Aufwärmen. Nach ein paar Runden weiss Mihai, wo es hakt.'}</p>
          <Btn onClick={() => start({ kind: 'practice', title: 'Dein Training', keys: E.coachKeys(st) })}>Trainieren</Btn>
        </div>
        <Bear size={104} mood={weak.length ? 'think' : 'happy'} outfit={st.outfit} />
      </div>
      {weak.length > 0 && <><h2>Hier hakt es</h2><ul className="skill-list">{weak.map((s) => <Skill key={s.id} s={s} stat={s.stat} onClick={() => train(s)} />)}</ul></>}
      <Item icon="chart" title="Statistik" sub="Alle Themen und wie du lernst" onClick={() => setView('stats')} end={more} />
      <Item icon="path" title="Offene Strecke" sub={`Jedes Mal neu, ${E.bigCount().words + E.wordCount} Wörter und ${E.bigCount().sents} Sätze`} onClick={() => E.bigCount().words && start({ kind: 'practice', title: 'Offene Strecke', keys: E.openKeys(st) })} />
      <Item icon="crown" title="Feinschliff C1 und C2" sub="Redewendungen, Ton, feine Unterschiede" onClick={() => start({ kind: 'practice', title: 'Feinschliff', strand: 'form', keys: E.shuffle(E.highKeys(st, 12)) })} />
      <h2 className="sec">Reden</h2>
      <Item icon="phone" title="Telefonieren" sub="31 Situationen, auch zum Streiten" onClick={() => open('calls')} end={more} />
      <Item icon="mic" title="Nachsprechen" sub="Sätze aus deinen Lektionen" onClick={() => go('speak', 'Sprechen', { speakOnly: true, strand: 'out' })} />
      <Item icon="drama" title="Fluchen und kontern" sub={`${CURSE_ALL.length} Ausdrücke, von harmlos bis heftig`} onClick={() => setView('curse')} end={more} />
      <h2 className="sec">Wiederholen</h2>
      {due.length > 0 && <Item icon="check" title="Alte Fehler" sub={due.length === 1 ? '1 Fehler wartet' : `${due.length} Fehler warten`} onClick={() => start({ kind: 'practice', title: 'Alte Fehler', keys: E.shuffle(due).slice(0, 12) })} />}
      {dim > 0 && <Item icon="bulb" title="Lektionen auffrischen" sub={dim === 1 ? '1 Lektion ist dunkel geworden' : `${dim} Lektionen sind dunkel geworden`} onClick={() => start({ kind: 'review', title: 'Auffrischen', keys: E.reviewKeys(st) })} />}
      {words > 0 && <Item icon="book" title="Wörter auffrischen" sub={words === 1 ? '1 Wort ist fällig' : `${words} Wörter sind fällig`} onClick={() => start({ kind: 'words', title: 'Wörter auffrischen', keys: E.wordKeys(st) })} />}
      {mine > 0 && <Item icon="search" title="Meine Wörter" sub={mine === 1 ? '1 nachgeschlagenes Wort' : `${mine} nachgeschlagene Wörter`} onClick={() => start({ kind: 'words', title: 'Meine Wörter', keys: E.mineKeys(st) })} />}
      <Item icon="ear" title="Hören" sub="Verstehen und Diktat" onClick={() => go('listen', 'Hören', { strand: 'in' })} />
      <Item icon="bolt" title="Blitzrunde" sub="60 Sekunden, so viele wie möglich" onClick={() => go('blitz', 'Blitzrunde')} />
      <Item icon="gym" title="Grammatik-Mix" sub="Quer durch deine Lektionen" onClick={() => go('mix', 'Grammatik-Mix')} />
    </div>
  );
}

const MORE = { in: 'Hör oder lies etwas, zum Beispiel einen Wikipedia-Artikel', out: 'Ruf jemanden an, zum Beispiel das Restaurant', form: 'Mach eine Lektion oder dein Training', flow: 'Mach eine Blitzrunde mit Stoff, den du kannst' };
function Stats({ st, train, back }) {
  const all = E.ranking(st, E.dayKey()); const open = SKILLS.filter((s) => !all.some((a) => a.id === s.id));
  const [pick, setPick] = useState(null);
  const week = E.strandWeek(st); const max = Math.max(...Object.values(week)); const sum = Object.values(week).reduce((a, b) => a + b, 0);
  const least = E.STRANDS.reduce((a, b) => (week[b[0]] < week[a[0]] ? b : a));
  return <div className="screen pad">
    <Back to="Üben" onClick={back} /><h1>Statistik</h1><p className="second">Nur auf diesem Gerät gespeichert</p>
    <h2 className="sec">Themen</h2>
    {all.length ? <><p className="second small">Oben steht, was am dringendsten ist. Was du kannst, rutscht nach unten.</p>
      <ul className="skill-list">{all.map((s) => <React.Fragment key={s.id}><Skill s={s} stat={s.stat} onClick={() => setPick(pick === s.id ? null : s.id)} />
        {pick === s.id && <li className="skill-more">
          <p className="second">{s.tip}</p>
          <p className="row"><span>{s.stat.ok} von {s.stat.n} richtig</span><span className="dots" role="img" aria-label="Letzte Antworten">{[...s.stat.h].map((c, i) => <i key={i} className={c === '1' ? 'ok' : c === 'h' ? 'half' : ''} />)}</span></p>
          {canMake(s.id) ? <Btn className="wide" onClick={() => train(s)}>12 neue Aufgaben dazu</Btn> : <p className="muted small">Das übst du in Lektionen, beim Hören und Lesen</p>}
        </li>}</React.Fragment>)}</ul></>
      : <p className="second">Noch zu wenig Antworten. Mach eine Runde, dann füllt sich das hier.</p>}
    {open.length > 0 && all.length > 0 && <p className="muted small" style={{ marginTop: 12 }}>Noch zu wenig geübt: {open.map((s) => s.name).join(', ')}</p>}
    <h2 className="sec">Wie du lernst</h2>
    <p className="second">{sum < 5 ? 'Vier Arten zu üben, am besten von jeder etwa gleich viel' : `Diese Woche kommt «${least[1]}» zu kurz. ${MORE[least[0]]}.`}</p>
    <ul className="skill-list">{E.STRANDS.map(([id, name, de]) => <li key={id} className="skill"><span className="row"><span><b>{name}</b><small>{de}</small></span><em>{Math.round(week[id])} Min.</em></span><span className="bar"><i style={{ width: `${max ? (week[id] / max) * 100 : 0}%` }} /></span></li>)}</ul>
    <h2 className="sec">Warum die App so übt</h2>
    <ul className="phrases">
      <li>Selber abrufen mit Abstand bleibt besser hängen als alles auf einmal. <a href="https://link.springer.com/10.1007/s10648-020-09572-8" target="_blank" rel="noreferrer">Metaanalyse</a></li>
      <li>Fremde Laute lernt man auch mit den Ohren, am besten mit verschiedenen Stimmen. <a href="https://www.cambridge.org/core/product/E38D8F5CE65DC708137B0E95F97C6BC7" target="_blank" rel="noreferrer">Studie</a></li>
      <li>Mitsprechen kann Melodie und Fluss verbessern. <a href="https://ora.ox.ac.uk/objects/uuid:3104cae1-3a6b-400a-b173-de44384238d2" target="_blank" rel="noreferrer">Übersicht</a></li>
      <li>Keine App ersetzt echte Gespräche. Darum gibt es die Mutproben.</li>
    </ul>
  </div>;
}

const POWER = ['', 'Harmlos', 'Derb', 'Heftig'];
function Curse({ st, start, back }) {
  const [g, setG] = useState(null);
  useEffect(() => { window.scrollTo(0, 0); }, [g]);
  const quiz = (c) => { const ids = (c ? [c] : CURSE).flatMap((x) => x.i.map((_, i) => [x.id, i])); start({ kind: 'practice', title: c ? c.title : 'Fluchen und kontern', strand: 'form', keys: E.shuffle(ids).slice(0, 12).map(([id, i]) => `f:${id}:${i}:${Math.random() < 0.5 ? 'mean' : 'say'}`) }); };
  if (g) return <div className="screen pad">
    <Back to="Fluchen und kontern" onClick={() => setG(null)} /><h1>{g.title}</h1><p className="second">{g.de}</p>
    <ul className="phrases">{g.i.map(([ro, de, how, p]) => <li key={ro}><div className="row"><div><b lang="ro">{ro}</b><span className="second">{de}</span></div><Speaker text={ro} mini /></div><small>{how}</small><small className="power"><Windows v={p / 3} n={3} label={POWER[p]} />{POWER[p]}</small></li>)}</ul>
    <Btn className="wide" onClick={() => quiz(g)}>Quiz</Btn>
  </div>;
  return <div className="screen pad">
    <Back to="Üben" onClick={back} /><h1>Fluchen und kontern</h1>
    <p className="second">Damit du verstehst, was man dir an den Kopf wirft, und antworten kannst</p>
    <p className="tip"><Icon n="shield" /><span>Sprüche über Mütter enden schnell mit Fäusten. Wird es ernst: weggehen und 112 anrufen.</span></p>
    {CURSE.map((c) => <Item key={c.id} title={c.title} sub={`${c.de} · ${c.i.length}`} onClick={() => setG(c)} end={<Icon n="right" />} />)}
    <Btn className="wide" onClick={() => quiz()}>Quiz durch alles</Btn>
    {st.counts.curse > 0 && <p className="muted small center" style={{ marginTop: 12 }}>{st.counts.curse} richtig bisher</p>}
  </div>;
}
