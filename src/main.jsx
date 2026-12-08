import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/figtree';
import '@fontsource-variable/bricolage-grotesque';
import './style.css';
import Bear from './Bear.jsx';
import Lesson from './Lesson.jsx';
import Cave from './Cave.jsx';
import { Btn, Icon } from './ui.jsx';
import Learn from './Learn.jsx';
import { Practice } from './Practice.jsx';
import { Accent } from './Sounds.jsx';
import { Read } from './Read.jsx';
import { Calls } from './Call.jsx';
import { Lexicon, WordSheet } from './Word.jsx';
import { useVoice } from './Kit.jsx';
import { boot, prepare } from './voice.js';
import { LEAGUES, LESSONS, QUESTS, unlocked, chestReady, levelGift, dayKey, dimLessons, dueMistakes, dueWords, mineKeys, placementKeys, questIds, shownStreak, today } from './engine.js';
import { checkWeek, update, useStore } from './store.js';
import { refreshClips, unlock } from './audio.js';

const TABS = [['learn', 'path', 'Lernen'], ['practice', 'gym', 'Üben'], ['accent', 'mic', 'Akzent'], ['read', 'book', 'Lesen'], ['lex', 'net', 'Lexikon'], ['cave', 'cave', 'Depot']];

function App() {
  const st = useStore(); useVoice();
  const [word, setWord] = useState(null);
  const [tab, setTab] = useState('learn');
  const [cave, setCave] = useState('quests');
  const [run, setRun] = useState(null);
  const [calls, setCalls] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => {
    checkWeek(); boot().then(() => { const l = LESSONS.find((x) => unlocked(st, x) && !st.stars[x.id]); if (l) prepare(l.unit.id); prepare('mihai'); });
    refreshClips().then(() => tick((n) => n + 1));
    navigator.storage?.persist?.();
    const voices = () => tick((n) => n + 1);
    window.speechSynthesis?.addEventListener?.('voiceschanged', voices);
    const wake = () => { if (!document.hidden) { checkWeek(); tick((n) => n + 1); } };
    document.addEventListener('visibilitychange', wake);
    document.addEventListener('click', unlock, true);
    return () => { window.speechSynthesis?.removeEventListener?.('voiceschanged', voices); document.removeEventListener('visibilitychange', wake); document.removeEventListener('click', unlock, true); };
  }, []);

  const start = (r) => { window.scrollTo(0, 0); setRun({ ...r, ...(r.mine && { keys: mineKeys(st) }), n: Date.now() }); };
  const sheet = <WordSheet onNet={run || calls ? null : (w) => { setWord(w); setTab('lex'); window.scrollTo(0, 0); }} />;
  if (run) return <><Lesson key={run.n} run={run} onClose={() => setRun(null)} />{sheet}</>;
  if (!st.onboarded) {
    return (
      <div className="full end">
        <Bear size={200} /><h1>Rumänisch, wie man es in Iași spricht</h1>
        <p className="second">Du redest schon nach Gefühl. Mihai, Tramführer und Bär, zeigt dir die Regeln dahinter.</p>
        <Btn className="wide" onClick={() => start({ kind: 'placement', title: 'Einstufung', keys: placementKeys() })}>Einstufung mit 18 Fragen</Btn>
        <Btn kind="ghost" className="wide" onClick={() => update((s) => { s.onboarded = true; })}>Von vorne anfangen</Btn>
      </div>
    );
  }
  if (calls) return <><Calls onClose={() => setCalls(false)} />{sheet}</>;

  const streak = shownStreak(st);
  const live = st.last === dayKey();
  const q = today(st);
  const claim = questIds(dayKey()).some((id) => (q.n[id] || 0) >= QUESTS[id][1] && !q.claimed.includes(id)) || chestReady(st) || levelGift(st) > 0;
  const go = (t, c) => { setTab(t); if (c) setCave(c); window.scrollTo(0, 0); };
  const news = st.leagueNews;
  return <>
    <header className="top">
      <b>Ursului</b>
      <button type="button" className={`count ${live ? 'hot' : ''}`} onClick={() => go('cave', 'profil')} aria-label={`${streak} Tage Serie`}><Icon n="flame" />{streak}</button>
      <button type="button" className="count" onClick={() => go('cave', 'shop')} aria-label={`${st.honey} Honig`}><Icon n="honey" />{st.honey}</button>
      <button type="button" className="count" onClick={() => go('cave', 'liga')} aria-label={`${st.weekXp} XP diese Woche`}><Icon n="bolt" />{st.weekXp}</button>
    </header>
    <main className="app">
      {tab === 'learn' && <Learn start={start} />}
      {tab === 'practice' && <Practice start={start} open={() => setCalls(true)} />}
      {tab === 'accent' && <Accent start={start} />}
      {tab === 'read' && <Read />}
      {tab === 'lex' && <Lexicon word={word} setWord={setWord} start={start} />}
      {tab === 'cave' && <Cave tab={cave} setTab={setCave} />}
    </main>
    <nav className="nav">{TABS.map(([k, i, n]) => (
      <button type="button" key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>
        <Icon n={i} />{n}{((k === 'cave' && claim) || (k === 'practice' && (dueMistakes(st).length > 0 || dimLessons(st).length > 0 || dueWords(st).length > 0))) && <i className="dot" />}
      </button>
    ))}</nav>
    {sheet}
    {news && (
      <div className="sheet-bg"><div className="sheet" role="dialog" aria-modal="true" aria-label="Liga-Ergebnis">
        <Bear size={130} mood={news.to >= news.from ? 'cheer' : 'sad'} outfit={st.outfit} /><h2>Platz {news.rank} letzte Woche</h2>
        <p className="second">{news.to > news.from ? 'Aufstieg in die' : news.to < news.from ? 'Abstieg in die' : 'Du bleibst in der'} {LEAGUES[news.to]}-Liga{news.honey > 0 && `, +${news.honey} Honig`}</p>
        <Btn className="wide" onClick={() => update((s) => { s.leagueNews = null; })}>Weiter</Btn>
      </div></div>
    )}
  </>;
}

// Safari zoomt sonst trotz Viewport-Angabe
['gesturestart', 'gesturechange', 'dblclick'].forEach((e) => document.addEventListener(e, (x) => x.preventDefault(), { passive: false }));
createRoot(document.getElementById('root')).render(<App />);
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
