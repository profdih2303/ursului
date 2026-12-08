import React, { useEffect, useState } from 'react';
import { Btn, Icon, Windows } from './ui.jsx';
import * as V from './voice.js';
import { say } from './audio.js';

export const useVoice = () => { const [, tick] = useState(0); useEffect(() => V.watch(() => tick((n) => n + 1)), []); };
const mb = (n) => `${Math.round(n / 1e6)} MB`;
export const KITS = {
  packs: ['Alle Aufnahmen', 'Sätze, Wörter und Hörtests offline. Sonst lädt die App sie einzeln nach.'],
  voice: ['Live-Stimme', 'Liest auch neue Texte vor, zum Beispiel Wikipedia und KI-Antworten'],
  ear: ['Ohr', 'Versteht dich, ohne dass deine Stimme das Handy verlässt'],
};

// Einmal laden, danach läuft alles auf dem Gerät
export function Kit({ kit }) {
  useVoice(); const [err, setErr] = useState(''); const [res, setRes] = useState('');
  const s = V.status(kit); const [name, sub] = KITS[kit];
  const load = () => { setErr(''); V.download(kit).catch(() => setErr('Abgebrochen. Beim nächsten Mal geht es dort weiter.')); };
  const test = async () => {
    setErr(''); setRes('Läuft, kann eine Minute dauern'); const r = await V.test(kit);
    if (r.ok) { setRes(`Funktioniert, ${r.sec} Sekunden`); if (kit === 'voice') say('Bună, eu sunt Mihai.', { live: true }); } else { setRes(''); setErr(`Startet nicht: ${r.why}`); }
  };
  return <div className="kit">
    <div className="row"><div><b>{name}</b><small>{sub}</small></div>
      {s.busy ? <span className="second">{Math.floor(s.pct * 100)} %</span> : s.ready ? <Btn kind="ghost" onClick={() => window.confirm(`${name} vom Gerät löschen?`) && V.remove(kit)}>Löschen</Btn> : <Btn kind="soft" disabled={!s.total} aria-label={`${name} laden`} onClick={load}>{s.total ? `${mb(s.total - s.done)} laden` : 'Offline'}</Btn>}
    </div>
    {s.busy && <Windows v={s.pct} n={24} label={`${Math.floor(s.pct * 100)} Prozent geladen`} />}
    {s.ready && <small className="muted kit-ok"><Icon n="check" />Geladen, {mb(s.total)}</small>}
    {s.ready && kit !== 'packs' && <Btn kind="soft" disabled={!!res && res.startsWith('Läuft')} onClick={test}>Testen</Btn>}
    {res && <p className="second" role="status">{res}</p>}
    {err && <p className="error" role="alert">{err}</p>}
  </div>;
}
