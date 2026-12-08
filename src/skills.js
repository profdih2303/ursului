// Lernprofil und endlose Übungen. Alles rechnet lokal, nichts verlässt das Gerät.
import { ADJ, NOUNS, VERBS } from './content/forms.js';
import { numberRo } from './speech/core.js';

export function rng(seed) { let h = seed >>> 0 || 1; return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- Themen ---------- */
// [id, Name, Lektionen, Merksatz]
export const SKILLS = [
  ['art', 'Artikel am Wortende', ['u1a'], 'Männlich und gemischt: -ul oder -le. Weiblich: ă wird a, nach e kommt ein a dazu.'],
  ['noart', 'Kein Artikel nach pe, în, la', ['u12b'], 'Nach pe, în, la, sub steht das Wort nackt. Kommt etwas dazu, bleibt der Artikel: pe masa mare.'],
  ['plural', 'Mehrzahl', ['u1b', 'u18a'], 'Männlich meist -i, weiblich -e oder -i, gemischt -e oder -uri. Oft ändert sich auch der Vokal.'],
  ['gender', 'Geschlecht: un, o, doi, două', [], 'Männlich: un, doi. Weiblich: o, două. Gemischt: un, aber două.'],
  ['num', 'Zahlen und das «de»', ['u2b'], 'Ab 20 kommt ein de dazu, wenn die letzten zwei Ziffern nicht 01 bis 19 sind.'],
  ['gen', 'Genitiv und Dativ', ['u5b', 'u8a'], 'Männlich und gemischt: -lui. Weiblich: Mehrzahlform plus -i. Mehrzahl immer -lor.'],
  ['al', 'Al, a, ai, ale und mein, dein', ['u7b'], 'Das Wörtchen richtet sich nach dem, was besessen wird, nicht nach dem Besitzer.'],
  ['adj', 'Eigenschaftswörter anpassen', ['u12a', 'u17b'], 'Vier Formen: bun, bună, buni, bune. Gemischte Wörter: Einzahl männlich, Mehrzahl weiblich.'],
  ['dem', 'Ăsta, asta, ăștia, astea', ['u8b'], 'Männlich ăsta, ăștia. Weiblich asta, astea. Gemischt: ăsta, aber astea.'],
  ['pres', 'Gegenwart', ['u2a'], 'Die Endung sagt, wer es ist. Das eu oder tu davor brauchst du meistens nicht.'],
  ['perf', 'Vergangenheit mit am, ai, a', ['u3a'], 'Am, ai, a, am, ați, au plus eine Form, die sich nie ändert.'],
  ['impf', 'Früher immer (Imperfekt)', ['u3b'], 'Für Gewohnheiten und Hintergrund: -am, -ai, -a, -am, -ați, -au.'],
  ['sj', 'Das kleine Wort să', ['u4a'], 'Nach să ändert sich nur er, sie, es: merge wird să meargă.'],
  ['fut', 'Zukunft', ['u6a'], 'Im Alltag: o să plus Verb. In Nachrichten: voi, vei, va, vom, veți, vor.'],
  ['cond', 'Würde und hätte', ['u5a', 'u13b'], 'Aș, ai, ar, am, ați, ar plus Grundform.'],
  ['ppf', 'Was davor schon war', ['u13a'], 'Eine einzige Form für «hatte schon»: plecasem, plecaseși, plecase.'],
  ['imp', 'Befehle', ['u9a', 'u9b'], 'Verneint zu einer Person: nu plus Grundform. Nu pleca!'],
  ['refl', 'Mich, dich, sich', ['u7a'], 'Mă, te, se, ne, vă, se. In der Vergangenheit: m-am, te-ai, s-a, ne-am, v-ați, s-au.'],
  ['dat', 'Mir, dir, ihm', ['u4b'], 'Îmi, îți, îi, ne, vă, le.'],
  ['pron', 'Es mir, sie dir', ['u10a', 'u10b'], 'Erst die Person, dann die Sache: mi-l dă, ți-o dau.'],
  ['pe', 'Pe cine und doppelte Personen', ['u6b', 'u11a', 'u11b'], 'Bestimmte Personen brauchen pe und das kleine Wort davor: îl văd pe Andrei.'],
  ['link', 'Sätze verbinden', ['u14a', 'u14b', 'u15a', 'u15b', 'u16a', 'u16b', 'u17a'], 'Obwohl, damit, dass, ob: das richtige Bindewort macht den Satz.'],
  ['idiom', 'Redensarten und feine Wörter', ['u18b', 'u19a', 'u19b', 'u20a', 'u20b', 'u21a', 'u21b', 'u23a', 'u23b', 'u24a', 'u24b'], 'Hier hilft nur Hören, Merken und Benutzen.'],
  ['spell', 'Schreibweise und Striche', ['u22a', 'u22b'], 'S-a, i-a, v-ați: der Strich steht, wo zwei Wörter verschmelzen.'],
  ['coll', 'Feste Verbindungen', [], 'Ganze Wortpaare lernen, nicht einzelne Wörter: a lua măsuri, a pune o întrebare.'],
  ['nuan', 'Feine Unterschiede', [], 'Ci oder dar, că oder să: ein kleines Wort dreht den Sinn.'],
  ['reg', 'Der richtige Ton', [], 'Amt, Chef, Freunde: dasselbe klingt jedes Mal anders.'],
  ['norm', 'Was sogar Rumänen falsch machen', [], 'Fi oder fii, niciun oder nici un: hier trennt sich gut von sehr gut.'],
  ['dia', 'Zeichen ă, â, î, ș, ț', [], 'Ohne Zeichen kann es ein anderes Wort sein: fata das Mädchen, fața das Gesicht.'],
  ['hear', 'Hörverstehen', [], 'Erst den ganzen Satz hören, dann die Wörter suchen.'],
  ['order', 'Sätze bauen', [], 'Das kleine Pronomen steht vor dem Verb, die Zeitangabe darf nach vorne.'],
  ['vocab', 'Wortschatz', [], 'Wörter sitzen, wenn du sie nach Tagen noch weisst.'],
].map(([id, name, lessons, tip]) => ({ id, name, lessons, tip }));
export const skillBy = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
const byLesson = Object.fromEntries(SKILLS.flatMap((s) => s.lessons.map((l) => [l, s.id])));

// Welche Themen eine Aufgabe prüft
export const lessonSkill = (id) => byLesson[id];
export function skillOf(ex) {
  const [id, kind] = ex.key.split(':');
  if (id === 'g') return kind;
  if (id === 'h') return kind === 'idi' ? 'idiom' : kind;
  if (id === 'd') return 'vocab';
  if (id === 't') return ex.type === 'build' ? 'order' : ex.type === 'gap' ? 'vocab' : 'hear';
  if (ex.vocab || id === 'w' || id === 'l') return 'vocab';
  if (ex.type === 'listen' || ex.type === 'dict') return 'hear';
  if (ex.type === 'build') return 'order';
  return ex.type === 'speak' ? null : byLesson[id] || null;
}

/* ---------- Generatoren ---------- */
const WHO = ['eu', 'tu', 'el', 'noi', 'voi', 'ei']; const WHO_DE = ['ich', 'du', 'er', 'wir', 'ihr', 'sie (mehrere)'];
const AUX = ['am', 'ai', 'a', 'am', 'ați', 'au']; const COND = ['aș', 'ai', 'ar', 'am', 'ați', 'ar']; const WILL = ['voi', 'vei', 'va', 'vom', 'veți', 'vor'];
const RF = ['mă', 'te', 'se', 'ne', 'vă', 'se']; const RFP = ['m-am', 'te-ai', 's-a', 'ne-am', 'v-ați', 's-au'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const V = VERBS.map(([w, obj, de, rf, pr, im, mm, sj, pp, ge, ip]) => ({ w, obj, de, rf, pr: pr.split(' '), im: im.split(' '), mm: mm ? mm.split(' ') : null, sj, pp, ge, ip: ip.split(' ') }));
const N = NOUNS.map(([w, de, gen, g, sd, pi, pd, sg, pg]) => ({ w, de, gen, g, sd, pi, pd, sg, pg }));
const A = ADJ.map(([m, de, f, mp, fp]) => ({ m, de, f, mp, fp }));
const PEOPLE = new Set(['soră', 'bunică', 'fată', 'femeie', 'prietenă', 'câine', 'copil', 'băiat', 'frate', 'vecin', 'prieten', 'profesor', 'doctor', 'șef', 'bunic', 'bărbat', 'om', 'student', 'urs', 'pisică']);
const THINGS = N.filter((n) => !PEOPLE.has(n.w)); const FOLK = N.filter((n) => PEOPLE.has(n.w));
const STATE = new Set(['ști', 'vrea', 'avea', 'fi', 'crede', 'pierde', 'uita', 'înțelege', 'auzi', 'supăra']);
const PLACES = new Set(['casă', 'școală', 'bucătărie', 'grădină', 'clădire', 'biserică', 'apartament', 'bloc', 'tren', 'autobuz', 'tramvai', 'magazin', 'hotel', 'restaurant', 'spital', 'birou', 'parc', 'muzeu']);
const CARRY = THINGS.filter((n) => ['carte', 'cheie', 'bicicletă', 'pâine', 'geantă', 'haină', 'cămașă', 'cană', 'farfurie', 'floare', 'telefon', 'scaun', 'ceas', 'bilet', 'cadou', 'pantof', 'cartof', 'masă'].includes(n.w));
const NEG = new Set(['uita', 'pierde', 'supăra', 'plânge', 'tăcea', 'auzi', 'primi']);
const LONG = new Set(['tăcea', 'vorbi', 'plânge', 'râde', 'dormi', 'sta', 'grăbi', 'dansa', 'locui', 'lucra', 'munci', 'juca', 'cânta', 'gândi', 'bucura', 'plimba', 'conduce', 'căuta', 'aștepta', 'fugi', 'asculta']);
const PLAIN = ['frumos', 'urât', 'mare', 'mic', 'nou', 'vechi', 'curat', 'murdar'];
const sjForm = (v, i) => (v.w === 'fi' ? ['fiu', 'fii', 'fie', 'fim', 'fiți', 'fie'][i] : i === 2 || i === 5 ? v.sj : v.pr[i]);

function kit(r) {
  const any = (a) => a[Math.floor(r() * a.length)];
  const mix = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  // Auswahl oder selber schreiben, per Zufall
  const make = ({ de, ro, answer, wrong = [], hint, why, write }) => {
    const bad = [...new Set(wrong)].filter((w) => w && !answer.split('|').includes(w));
    if (bad.length && !(write ?? r() < 0.6)) { const a = answer.split('|')[0]; return { type: 'pick', de, ro, answer: a, options: mix([a, ...mix(bad).slice(0, 3)]), why }; }
    return { type: 'gap', de, ro, hint, answer, why };
  };
  return { any, mix, make };
}
// Satzrahmen: erst die Zeitangabe, dann das Verb. Rückbezügliche Verben zeigen mă, te, se schon im Satz.
const frame = (v, i, when) => `${when}${v.rf ? `${RF[i]} ` : ''}___ ${v.obj}.`;

const GEN = {
  art({ any, make }) { const n = any(N); const many = any([0, 0, 1]); const f = many ? n.pd : n.sd; return make({ de: `Mit Artikel: ${many ? `${n.pi} (Mehrzahl von ${n.w})` : `${n.w} (${n.de})`}`, ro: any(['Unde e ___?', 'Uite ___!', 'Îmi place ___.', 'Caut ___.', 'Vorbim despre ___.', 'Știu unde e ___.']).replace(/\be\b|place/, (m) => (many ? { e: 'sunt', place: 'plac' }[m] : m)), answer: f, wrong: [n.sd, n.pd, n.w, n.pi, n.g === 'f' ? `${n.w}a` : `${n.w}le`, n.g === 'f' ? n.sg : `${n.w}ul`], hint: many ? `${n.pi} bekommt ${n.g === 'm' ? 'noch ein -i' : '-le'}` : n.g === 'f' ? 'weiblich, Endung wird -a' : 'Endung -ul, -l oder -le', why: many ? `${n.pi} = ohne Artikel, ${n.pd} = mit Artikel.` : `${n.w} wird mit Artikel zu ${n.sd}.` }); },
  noart({ any, make }) {
    const [p, words] = any([['pe', ['masă', 'scaun', 'pat', 'dulap', 'stradă', 'pod']], ['în', ['casă', 'cameră', 'geantă', 'dulap', 'bucătărie', 'grădină', 'parc', 'tren', 'oraș', 'hotel', 'magazin']], ['sub', ['masă', 'pat', 'scaun', 'pod', 'dulap']], ['la', ['școală', 'hotel', 'magazin', 'spital', 'birou', 'muzeu', 'restaurant']]]);
    const w = any(words); const n = N.find((x) => x.w === w); const full = any([0, 0, 1]); const word = full ? n.sd : n.w; const mine = n.g === 'f' ? 'mea' : 'meu';
    return make({ de: `${n.de}${full ? ', hier: mein' : ''}. Mit oder ohne Artikel?`, ro: `${any(p === 'pe' || p === 'sub' ? ['E', 'Am pus-o', 'Uite-l'] : ['E', 'Sunt', 'Am fost', 'Te aștept'])} ${p} ___${full ? ` ${mine}` : ''}.`, answer: word, wrong: [n.w, n.sd, n.sg], hint: full ? 'Es kommt noch «mein» dazu' : `Nach ${p} steht nichts dahinter`, why: full ? `Mit Zusatz bleibt der Artikel: ${p} ${n.sd} ${mine}.` : `Nach ${p} ohne Zusatz kein Artikel.`, write: false });
  },
  plural({ any, make }) { const n = any(N); const q = any([['mulți', 'multe'], ['câțiva', 'câteva'], ['trei', 'trei'], ['cinci', 'cinci'], ['niște', 'niște']]); return make({ de: `Mehrzahl von ${n.w} (${n.de})`, ro: `${any(['Am văzut', 'Acolo sunt', 'Văd'])} ${q[n.g === 'm' ? 0 : 1]} ___.`, answer: n.pi, wrong: [`${n.w.replace(/[ăeu]$/, '')}e`, `${n.w.replace(/[ăeu]$/, '')}i`, `${n.w.replace(/[ăeu]$/, '')}uri`, n.pd], hint: `${{ m: 'männlich', f: 'weiblich', n: 'gemischt' }[n.g]}, beginnt mit ${n.pi.slice(0, Math.min(3, n.pi.length - 1))}…`, why: `${n.g === 'f' ? 'o' : 'un'} ${n.w}, ${n.g === 'm' ? 'doi' : 'două'} ${n.pi}.` }); },
  gender({ any, make }) { const n = any(N); const two = any([0, 1]); const ok = two ? (n.g === 'm' ? 'doi' : 'două') : n.g === 'f' ? 'o' : 'un'; return make({ de: `${two ? 'zwei' : 'ein, eine'}: ${n.de}`, ro: `${any(['Văd', two ? 'Aici sunt' : 'Aici e', 'Am văzut'])} ___ ${two ? n.pi : n.w}.`, answer: ok, wrong: two ? ['doi', 'două'] : ['un', 'o'], why: `${n.w} ist ${{ m: 'männlich: un, doi', f: 'weiblich: o, două', n: 'gemischt: un, două' }[n.g]}.`, write: false }); },
  num({ any, make }, r) { const n = any([2, 3, 7, 12, 15, 19, 20, 21, 25, 32, 48, 50, 60, 75, 100, 101, 112, 119, 120, 200, 215, 350]) + (r() < 0.3 ? 100 : 0); const it = any([['lei', 'Lei', 1], ['ani', 'Jahre', 1], ['minute', 'Minuten', 0], ['kilometri', 'Kilometer', 1], ['persoane', 'Personen', 0], ['ore', 'Stunden', 0]]); const de = n % 100 === 0 || n % 100 > 19; return make({ de: `${n} ${it[1]}`, ro: `${any(['Sunt', 'Au trecut', 'Mai trebuie', 'Am numărat'])} ___.`, answer: `${numberRo(n, !it[2])} ${de ? 'de ' : ''}${it[0]}`, wrong: [`${numberRo(n, !it[2])} ${de ? '' : 'de '}${it[0]}`, ...(n % 10 === 2 || n % 100 === 12 ? [`${numberRo(n, !!it[2])} ${de ? 'de ' : ''}${it[0]}`] : [])], why: de ? `${n} endet auf ${String(n % 100).padStart(2, '0')}, also mit de.` : `${n} endet auf ${String(n % 100).padStart(2, '0')}, also ohne de.`, hint: de ? 'mit de' : 'ohne de', write: false }); },
  gen({ any, make }) {
    const many = any([0, 0, 1]); const folk = any([0, 1]); const n = any(folk ? FOLK : THINGS); const f = many ? n.pg : n.sg;
    const [ro, de] = any(folk ? [['Aceasta e casa ___.', 'Haus'], ['Știu numele ___.', 'Name'], ['Am găsit geanta ___.', 'Tasche'], ['Telefonul ___ sună.', 'Telefon'], ['I-am spus ___ adevărul.', 'die Wahrheit sagen, wem?']] : PLACES.has(n.w) ? [['Stau în fața ___.', 'vor'], ['Parcarea e în spatele ___.', 'hinter'], ['Îmi place culoarea ___.', 'Farbe'], ['Ne vedem în dreptul ___.', 'auf der Höhe von']] : [['Culoarea ___ e frumoasă.', 'Farbe'], ['E vina ___.', 'Schuld'], ['Vorbim din cauza ___.', 'wegen'], ['Îmi place forma ___.', 'Form']]);
    const dat = ro.startsWith('I-am');
    return make({ de: `${de} · ${many ? `${n.pd} (mehrere)` : `${n.sd}, ${n.gen}`}`, ro: dat && many ? ro.replace('I-am', 'Le-am') : ro, answer: f, wrong: [n.sg, n.pg, n.sd, n.g === 'f' ? `${n.w}lui` : `${n.w}i`, many ? `${n.pi}lui` : `${n.w}lor`], hint: many ? 'Endung -lor' : n.g === 'f' ? `Mehrzahl ist ${n.pi}, dann -i` : 'Endung -lui', why: many ? `Mehrzahl immer -lor: ${f}.` : n.g === 'f' ? `Weiblich: ${f}.` : `Männlich und gemischt: -lui, also ${f}.` });
  },
  al({ any, make }) {
    const n = any(N); const many = any([0, 1]); const k = many ? (n.g === 'm' ? 2 : 3) : n.g === 'f' ? 1 : 0; const P = [['meu', 'mea', 'mei', 'mele', 'mein'], ['tău', 'ta', 'tăi', 'tale', 'dein'], ['nostru', 'noastră', 'noștri', 'noastre', 'unser']]; const p = any(P); const AL = ['al', 'a', 'ai', 'ale'];
    if (any([0, 1])) return make({ de: `${p[4]} (${n.de}${many ? ', mehrere' : ''})`, ro: `${cap(many ? n.pd : n.sd)} ___ ${many ? 'sunt' : 'e'} aici.`, answer: p[k], wrong: p.slice(0, 4), hint: `${n.w} ist ${{ m: 'männlich', f: 'weiblich', n: 'gemischt' }[n.g]}`, why: `${many ? n.pd : n.sd} ${p[k]}.` });
    return make({ de: `gehört ${{ mein: 'mir', dein: 'dir', unser: 'uns' }[p[4]]} (${n.de}${many ? ', mehrere' : ''})`, ro: `${cap(many ? n.pd : n.sd)} ${many ? 'sunt' : 'e'} ___ ${p[k]}.`, answer: AL[k], wrong: AL, why: `${many ? n.pd : n.sd}: ${AL[k]} ${p[k]}.`, write: false });
  },
  adj({ any, make }) { const carry = any([0, 1]); const n = any(carry ? CARRY : THINGS); const a = any(carry ? A.filter((x) => !['lung', 'scurt', 'galben', 'verde'].includes(x.m)) : A.filter((x) => PLAIN.includes(x.m))); const many = any([0, 1]); const f = many ? (n.g === 'm' ? a.mp : a.fp) : n.g === 'f' ? a.f : a.m; return make({ de: `${a.de} (${a.m}), dazu: ${n.de}${many ? ', mehrere' : ''}`, ro: `${cap(many ? n.pd : n.sd)} ${many ? 'sunt' : 'e'} ${any(['', 'foarte ', 'cam ', 'prea '])}___.`, answer: f, wrong: [a.m, a.f, a.mp, a.fp], hint: `${n.w} ist ${{ m: 'männlich', f: 'weiblich', n: 'gemischt' }[n.g]}, ${many ? 'Mehrzahl' : 'Einzahl'}`, why: `${many ? n.pd : n.sd}: ${f}.${n.g === 'n' && many ? ' Gemischte Wörter sind in der Mehrzahl weiblich.' : ''}` }); },
  dem({ any, make }) { const n = any(N); const many = any([0, 1]); const far = any([0, 1]); const F = far ? ['ăla', 'aia', 'ăia', 'alea'] : ['ăsta', 'asta', 'ăștia', 'astea']; const k = many ? (n.g === 'm' ? 2 : 3) : n.g === 'f' ? 1 : 0; return make({ de: `${far ? 'der, die, das dort' : 'dieser, diese, dieses hier'}: ${n.de}${many ? ', mehrere' : ''}`, ro: `${cap(many ? n.pd : n.sd)} ___ ${any(many ? ['sunt ai mei', 'sunt noi', 'îmi plac'].slice(1) : ['îmi place', 'e aici'])}.`.replace('sunt noi', 'sunt aici'), answer: F[k], wrong: F, why: `${many ? n.pd : n.sd} ${F[k]}.`, hint: `${n.w} ist ${{ m: 'männlich', f: 'weiblich', n: 'gemischt' }[n.g]}` }); },
  pres({ any, make }) { const v = any(V); const i = any([0, 1, 2, 3, 4, 5]); return make({ de: `${v.de} · ${WHO_DE[i]}`, ro: frame(v, i, `${any(['Azi', 'În fiecare zi', 'De obicei', 'Uneori', 'Duminica', 'Acum'])} ${WHO[i]} `), answer: v.w === 'fi' && i === 2 ? 'este|e' : v.pr[i], wrong: [...v.pr, v.w === 'fi' ? 'fi' : v.w], hint: `a ${v.w}, ${WHO[i]}`, why: `a ${v.w}: ${v.pr.join(', ')}.` }); },
  perf({ any, make }) { const v = any(V); const i = any([0, 1, 2, 3, 4, 5]); const h = v.rf ? RFP : AUX; const f = `${h[i]} ${v.pp}`; return make({ de: `Schon passiert: ${v.de} · ${WHO_DE[i]}`, ro: `${any(['Ieri', 'Aseară', 'Săptămâna trecută', 'Azi-dimineață', 'Luni'])} ${WHO[i]} ___ ${v.obj}.`, answer: f, wrong: [...h.map((x) => `${x} ${v.pp}`), `${h[i]} ${v.w}`, `${h[i]} ${v.pr[2]}`], hint: `${h[i]} + Form von a ${v.w}`, why: `${h.join(', ')} + ${v.pp}.` }); },
  impf({ any, make }) { const v = any(V.filter((x) => x.w !== 'vrea')); const i = any([0, 1, 2, 3, 4, 5]); return make({ de: `Früher immer: ${v.de} · ${WHO_DE[i]}`, ro: frame(v, i, `${any(['Pe vremuri', 'Înainte', 'Când eram mici,', 'Pe atunci', 'Vara'])} ${WHO[i]} `), answer: v.im[i], wrong: [...v.im, v.pr[i], v.pp], hint: `a ${v.w}, Endung ${['-am', '-ai', '-a', '-am', '-ați', '-au'][i]}`, why: `a ${v.w}: ${v.im.join(', ')}.` }); },
  sj({ any, make }) { const v = any(V.filter((x) => !NEG.has(x.w))); const i = any([2, 2, 5, 5, 0, 1, 3, 4]); const ans = sjForm(v, i); const lead = any(['Trebuie să', 'E bine să', 'E timpul să']); return make({ de: `sollen, müssen: ${v.de} · ${WHO_DE[i]}`, ro: `${lead} ${v.rf ? `${RF[i]} ` : ''}___ ${v.obj} și ${WHO[i]}.`, answer: ans, wrong: [...v.pr, v.sj, v.w], hint: i === 2 || i === 5 ? `să + besondere Form von a ${v.w}` : 'wie in der Gegenwart', why: i === 2 || i === 5 ? `Bei el, ea, ei, ele: să ${v.rf ? 'se ' : ''}${ans}.` : `Wie in der Gegenwart: să ${v.rf ? `${RF[i]} ` : ''}${ans}.` }); },
  fut({ any, make }) {
    const v = any(V); const i = any([0, 1, 2, 3, 4, 5]); const when = any(['Mâine', 'Diseară', 'Poimâine', 'La vară', 'Săptămâna viitoare']); const rf = v.rf ? `${RF[i]} ` : '';
    if (any([0, 0, 1])) return make({ de: `Zukunft im Alltag: ${v.de} · ${WHO_DE[i]}`, ro: `${when} ${WHO[i]} ___ ${v.obj}.`, answer: `o să ${rf}${sjForm(v, i)}`, wrong: [`o să ${rf}${v.w}`, `o să ${rf}${sjForm(v, (i + 2) % 6)}`, `va ${rf}${sjForm(v, 2)}`, `o ${rf}${v.w}`], hint: `o să + a ${v.w}`, why: `O să ist für alle gleich, das Verb passt sich an: o să ${rf}${sjForm(v, i)}.` });
    return make({ de: `Zukunft, förmlich: ${v.de} · ${WHO_DE[i]}`, ro: `${when} ${WHO[i]} ${v.rf ? `${RF[i]} ` : ''}___ ${v.w} ${v.obj}.`, answer: WILL[i], wrong: WILL, hint: 'voi, vei, va …', why: `${WILL.join(', ')} + Grundform.` });
  },
  cond({ any, make }) { const v = any(V.filter((x) => !NEG.has(x.w))); const i = any([0, 1, 2, 3, 4, 5]); const rf = v.rf ? ['m-aș', 'te-ai', 's-ar', 'ne-am', 'v-ați', 's-ar'] : COND; return make({ de: `würde: ${v.de} · ${WHO_DE[i]}`, ro: `${any(['Cu mai mulți bani', 'Dacă s-ar putea,', 'Poate că și', 'Pe vreme bună'])} ${WHO[i]} ___ ${v.obj}.`, answer: `${rf[i]} ${v.w}`, wrong: [...rf.map((x) => `${x} ${v.w}`), `${rf[i]} ${v.pp}`], hint: `${rf[i]} + Grundform`, why: `${rf.join(', ')} + ${v.w}.` }); },
  ppf({ any, make }) { const v = any(V.filter((x) => x.mm && !STATE.has(x.w) && !LONG.has(x.w))); const i = any([0, 1, 2, 3, 4, 5]); return make({ de: `War davor schon passiert: ${v.de} · ${WHO_DE[i]}`, ro: frame(v, i, `${any(['Când ai sunat,', 'Până atunci', 'Înainte de prânz'])} ${WHO[i]} deja `), answer: v.mm[i], wrong: [...v.mm, v.im[i], v.pp], hint: `a ${v.w}, Endung ${['-sem', '-seși', '-se', '-serăm', '-serăți', '-seră'][i]}`, why: `${v.mm.join(', ')}.` }); },
  imp({ any, make }) {
    const v = any(V.filter((x) => !x.rf && !STATE.has(x.w) && !['ajunge', 'primi', 'duce', 'găsi', 'locui'].includes(x.w))); const k = any(['tu', 'voi', 'nu']);
    if (k === 'nu') return make({ de: `Zu einer Person: tu das nicht! (${v.de})`, ro: `Nu ___ ${v.obj}!`, answer: v.w, wrong: [v.ip[0], v.pr[1], v.ip[1], v.sj], hint: 'nu + Grundform', why: `Verneint zu einer Person: nu + Grundform, also nu ${v.w}.` });
    return make({ de: `Befehl an ${k === 'tu' ? 'eine Person (tu)' : 'mehrere (voi)'}: ${v.de}`, ro: `${any(['Hai,', 'Te rog,', 'Gata,'])} ___ ${v.obj}!`.replace('Te rog,', k === 'tu' ? 'Te rog,' : 'Vă rog,'), answer: v.ip[k === 'tu' ? 0 : 1], wrong: [...v.ip, v.w, v.pr[1], v.sj], hint: `a ${v.w}, Befehl`, why: `${cap(v.ip[0])}! zu einer Person, ${v.ip[1]}! zu mehreren.` });
  },
  refl({ any, make }) { const v = any(V.filter((x) => x.rf)); const i = any([0, 1, 2, 3, 4, 5]); const past = any([0, 1]); const L = past ? RFP : RF; return make({ de: `${past ? 'Schon passiert: ' : ''}${v.de} · ${WHO_DE[i]}`, ro: `${past ? any(['Ieri', 'Aseară']) : any(['De obicei', 'Mereu', 'Uneori'])} ${WHO[i]} ___ ${past ? v.pp : v.pr[i]} ${v.obj}.`, answer: L[i], wrong: L, hint: past ? 'verschmolzen mit am, ai, a …' : 'mă, te, se …', why: `${L.join(', ')}.` }); },
  dat({ any, make }) { const D = ['îmi', 'îți', 'îi', 'ne', 'vă', 'le']; const M = ['mir', 'dir', 'ihm, ihr', 'uns', 'euch', 'ihnen']; const T = ['Mie', 'Ție', 'Lui', 'Nouă', 'Vouă', 'Lor']; const i = any([0, 1, 2, 3, 4, 5]); const [ro, de] = any([['place cafeaua', 'schmeckt der Kaffee'], ['plac filmele vechi', 'gefallen alte Filme'], ['trebuie un bilet', 'fehlt ein Billett'], ['e foame', 'ist hungrig zumute'], ['e frig', 'ist kalt'], ['e somn', 'ist nach Schlafen'], ['ajunge o oră', 'reicht eine Stunde'], ['convine ora cinci', 'passt fünf Uhr'], ['lipsesc doi lei', 'fehlen zwei Lei']]); const e = ro.startsWith('e '); const L = e ? ['mi-e', 'ți-e', 'i-e', 'ni-e', 'vi-e', 'le e'] : D; const tail = e ? ro.slice(2) : ro; return make({ de: `${M[i]} ${de}`, ro: `${T[i]} ___ ${tail}.`, answer: e ? `${L[i]}|${D[i]} e` : L[i], wrong: L, hint: e ? 'verschmolzen mit e' : 'îmi, îți, îi …', why: `${L.join(', ')}.` }); },
  pron({ any, make }) { const P = [['mi', 'mir'], ['ți', 'dir'], ['i', 'ihm, ihr'], ['ni', 'uns'], ['vi', 'euch'], ['li', 'ihnen']]; const [p, pd] = any(P); const n = any(CARRY); const many = any([0, 0, 1]); const o = many ? (n.g === 'm' ? 'i' : 'le') : n.g === 'f' ? 'o' : 'l'; const L = ['l', 'o', 'i', 'le'].map((x) => `${p}-${x}`); return make({ de: `${cap(many ? n.pd : n.sd)}? ${cap(pd)} ${many ? 'sie (mehrere)' : 'es, ihn oder sie'} bringen.`, ro: `${cap(many ? n.pd : n.sd)}? Ana ___ aduce mâine.`, answer: many && o === 'i' ? `${p}-i` : `${p}-${o}`, wrong: [...L, `${o}-${p}`], hint: `${pd} + ${many ? 'sie' : 'ihn, es oder sie'}`, why: `${cap(n.w)} ist ${{ m: 'männlich', f: 'weiblich', n: 'gemischt' }[n.g]}, also ${p}-${o}.` }); },
  pe({ any, make }) {
    const fem = any([0, 1]); const name = fem ? any(['Maria', 'Ioana', 'Elena', 'Ana', 'Ilinca']) : any(['Andrei', 'Mihai', 'Vasile', 'Radu', 'Doru']); const [v, de] = any([['văd', 'sehe'], ['cunosc', 'kenne'], ['aștept', 'warte auf'], ['sun', 'rufe an'], ['caut', 'suche'], ['ajut', 'helfe'], ['aud', 'höre']]);
    if (any([0, 1])) { const pp = { 'văd': 'văzut', cunosc: 'cunoscut', 'aștept': 'așteptat', sun: 'sunat', caut: 'căutat', ajut: 'ajutat', aud: 'auzit' }[v]; return make({ de: `${name}: ich habe ${fem ? 'sie' : 'ihn'} gestern ${{ 'văd': 'gesehen', cunosc: 'kennengelernt', 'aștept': 'erwartet', sun: 'angerufen', caut: 'gesucht', ajut: 'unterstützt', aud: 'gehört' }[v]}`, ro: `Ieri ___ pe ${name}.`, answer: fem ? `am ${pp}-o` : `l-am ${pp}`, wrong: [`am ${pp}`, `l-am ${pp}`, `am ${pp}-o`, `o am ${pp}`, `îl am ${pp}`], hint: fem ? 'sie hängt hinten dran' : 'ihn verschmilzt vorne', why: fem ? `Sie kommt nach hinten: am ${pp}-o.` : `Îl + am = l-am: l-am ${pp}.` }); }
    return make({ de: v === 'sun' ? `Ich rufe ${name} an.` : `Ich ${de} ${name}.`, ro: `___ ${v} pe ${name}.`, answer: fem ? 'o' : 'îl', wrong: ['o', 'îl', 'îi', 'le'], hint: fem ? 'sie' : 'ihn', why: `${fem ? 'O' : 'Îl'} ${v} pe ${name}: die Person kommt doppelt.` });
  },
};
export const canMake = (id) => !!GEN[id];
export const trainable = SKILLS.filter((s) => GEN[s.id]);
export function generated(id, seed) { // Schlüssel g:<thema>:<zahl> ergibt immer dieselbe Aufgabe
  if (!GEN[id]) return null;
  const r = rng(+seed * 7919 + id.length * 104729 + id.charCodeAt(0) * 31 + id.charCodeAt(1)); r();
  const ex = GEN[id](kit(r), r);
  return { ...ex, ro: ex.ro.replace(/\s+/g, ' ').replace(/^./, (c) => c.toUpperCase()), key: `g:${id}:${seed}`, skill: id, fresh: true };
}

/* ---------- Profil ---------- */
// p = geschätztes Können von 0 bis 1, n = Antworten, h = letzte 20 Antworten
export function learn(st, id, ok, day, hinted) {
  if (!id) return;
  const s = st.skill[id] || { p: 0.5, n: 0, ok: 0, h: '' };
  const w = Math.max(0.12, 1 / (s.n + 2)); const score = ok ? (hinted ? 0.5 : 1) : 0;
  st.skill[id] = { p: s.p + (score - s.p) * w, n: s.n + 1, ok: s.ok + (ok ? 1 : 0), h: (s.h + (ok ? (hinted ? 'h' : '1') : '0')).slice(-20), d: day };
}
const gap = (a, b) => Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 864e5));
// Dringlichkeit: schwach zuerst, lange nicht geübt steigt langsam, gut Gekonntes rutscht nach hinten
export const urgency = (s, day) => (s ? (1 - s.p) + Math.min(0.25, gap(s.d, day) * 0.012) : 0);
export function ranking(st, day) {
  return SKILLS.map((s) => ({ ...s, stat: st.skill[s.id], need: urgency(st.skill[s.id], day) })).filter((s) => s.stat?.n >= 3).sort((a, b) => b.need - a.need);
}
export const weakest = (st, day, n = 3) => ranking(st, day).filter((s) => canMake(s.id) && s.stat.p < 0.88).slice(0, n);
export const label = (p) => (p >= 0.9 ? 'Sitzt' : p >= 0.75 ? 'Gut' : p >= 0.55 ? 'Wackelt' : 'Schwach');
export const trend = (h) => { if (h.length < 10) return 0; const v = (x) => [...x].filter((c) => c !== '0').length / x.length; const m = Math.floor(h.length / 2); const d = v(h.slice(m)) - v(h.slice(0, m)); return d > 0.12 ? 1 : d < -0.12 ? -1 : 0; };

// Nie gesehene Aufgaben: zufällige Nummer, gemerkt werden die letzten 1500 Sätze
const textKey = (ex) => { let h = 5381; for (const c of ex.ro + ex.answer + ex.de) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
export function freshKeys(st, id, n) {
  const seen = new Set(st.seen); const out = [];
  for (let t = 0; t < 400 && out.length < n; t++) { const ex = generated(id, Math.floor(Math.random() * 1e9)); const k = textKey(ex); if (!seen.has(k)) { seen.add(k); out.push(ex.key); } }
  return out;
}
export const remember = (st, ex) => { const k = textKey(ex); if (!st.seen.includes(k)) st.seen = [...st.seen, k].slice(-1500); };
