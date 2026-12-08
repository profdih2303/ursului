import { addDays, dayKey } from './engine.js';

const IDEAS = ['18:30', '12:15', '08:00', '21:00', '16:00'];
export const MAX_TIMES = IDEAS.length;
// Anzahl ändern, ohne selbst gewählte Zeiten zu verlieren
export function resize(times, n) {
  const out = times.slice(0, n);
  for (const t of IDEAS) if (out.length < n && !out.includes(t)) out.push(t);
  return out.sort();
}

// Kalenderdatei mit einem täglichen Termin samt Alarm pro Uhrzeit. Ohne Zeitzone, gilt also immer in Ortszeit.
export function calendar(times, now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  const stamp = `${now.toISOString().slice(0, 19).replace(/[-:]/g, '')}Z`;
  const clock = `${p(now.getHours())}:${p(now.getMinutes())}`;
  const events = [...new Set(times)].sort().flatMap((t) => {
    const day = t > clock ? dayKey(now) : addDays(dayKey(now), 1);
    return ['BEGIN:VEVENT', `UID:ursului-${t.replace(':', '')}@ursului`, `DTSTAMP:${stamp}`, `DTSTART:${day.replace(/-/g, '')}T${t.replace(':', '')}00`, 'DURATION:PT15M', 'RRULE:FREQ=DAILY', 'TRANSP:TRANSPARENT',
      'SUMMARY:Ursului: Mihai wartet', 'DESCRIPTION:Zeit für eine Runde Rumänisch',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Zeit für eine Runde Rumänisch', 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT'];
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ursului//DE', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR', ''].join('\r\n');
}
