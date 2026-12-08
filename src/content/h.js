// Kurzschreibweisen für Inhalte. Wichtig: bestehende Listen nur hinten ergänzen, der Spielstand merkt sich Positionen.
export const pick = (de, ro, options, why) => ({ type: 'pick', de, ro, options, why });
export const gap = (de, ro, hint, answer, why) => ({ type: 'gap', de, ro, hint, answer, why });
export const err = (de, ro, wrong, fix, why) => ({ type: 'err', de, ro, wrong, fix, why });
export const unit = (id, stop, title, de, skill, lessons) => ({ id, stop, title, de, skill, lessons });
export const rule = (id, title, text, table, tip, s, x) => ({ id, title, rule: { text, table, tip }, s, x });
export const scene = (id, title, s, x) => ({ id, title, scene: true, s, x });
