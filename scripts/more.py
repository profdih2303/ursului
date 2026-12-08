"""Baut aus dem fertigen Wörterbuch und Tatoeba den Langzeit-Stoff: public/dict/more.json
{words: [[wort, art, deutsch, geschlecht, mehrzahl]], sents: [[rumänisch, deutsch]]}, beides von leicht nach schwer.
Aufruf nach dict.py: python scripts/more.py <ordner mit rohdaten>. Wörter und Sätze werden über den Text gemerkt, nicht über die Position."""
import sys, json, re, bz2, gzip, collections, unicodedata
from pathlib import Path
RAW = Path(sys.argv[1]); ROOT = Path(__file__).resolve().parent.parent; D = ROOT / 'public/dict'
fix = lambda s: unicodedata.normalize('NFC', s).replace('ş', 'ș').replace('ţ', 'ț').replace('Ş', 'Ș').replace('Ţ', 'Ț')
bare = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c))
load = lambda g: {k: v for f in D.glob(g) for k, v in json.loads(f.read_text(encoding='utf8')).items()}
W = load('w-*.json'); F = load('f-*.json')
app = {re.sub(r'^a (se |-și |și )?|^a-și ', '', x.strip()) for x in re.findall(r"(?:^|[;'])([^;'=/\n]+)(?:/[^;=']+)?=", (ROOT / 'src/content/words.js').read_text(encoding='utf8').split('const RAW')[1])}
# Gegenprobe über Englisch: eine deutsche Übersetzung zählt nur, wenn sie auch zum englischen Eintrag passt
POS = {'noun': 'n', 'verb': 'v', 'adj': 'a', 'adv': 'd'}; via = collections.defaultdict(set)
for l in gzip.open(RAW / 'de.jsonl.gz', 'rt', encoding='utf8'):
    o = json.loads(l); p = POS.get(o.get('pos'))
    if p and o.get('lang_code') in ('de', 'en'):
        g = o['word'].replace('ß', 'ss')
        if o['lang_code'] == 'de':
            for t in o.get('translations', []):
                if t.get('lang_code') == 'en' and t.get('word'): via[(g, p)].add(re.sub(r'^to ', '', t['word'].lower()))
        else:
            for x in o.get('senses', []):
                for y in re.split(r'[,;] ?', re.sub(r'\([^)]*\)', '', (x.get('glosses') or [''])[0]).replace('ß', 'ss')): via[(y.strip(), p)].add(o['word'].lower())
def sure(e, d):
    en = {re.sub(r'^(to|a|an|the) ', '', x.strip().lower()) for g in e.get('en', [])[:3] for x in re.split(r'[,;]', g)}
    return bool(en & via.get((d, e['p']), set())) or bare(d)[:5] in {bare(x)[:5] for x in en}
BAD = re.compile(r'Slang|vulgär|\(|^\W')
SLUR = re.compile(r'(?<![a-zăâîșț])(țig[ăa]n|poponar|schilod|bulangi|jidan|jidov|bozgor|handicapat|retardat)', re.I)   # bleibt nachschlagbar, wird aber nicht geübt
rows = []
for w, l in W.items():
    e = min(l, key=lambda x: x['r'])
    if SLUR.search(w): continue
    if e.get('q', 0) < 1 or e['p'] not in 'nvad' or w in app or len(w) < 3 or e['r'] > 60000 or not w.islower() or w == 'ați': continue
    de = [d for d in e['de'] if not BAD.search(d) and ';' not in d and (e['q'] == 2 or sure(e, d))][:2]
    if not de or bare(de[0]) == bare(w): continue   # whisky = Whisky übt niemand
    t = e.get('t') or {}
    pl = (t.get('pi') or t.get('pl') or '') if e['p'] == 'n' and e.get('g') else ''
    rows.append((e['r'], [w, e['p'], ', '.join(de), e.get('g', ''), pl if bare(pl)[:2] == bare(w)[:2] else '']))
rows.sort(key=lambda x: (x[0], x[1][0]))
rank = {w: min(e['r'] for e in l) for w, l in W.items()}
def rk(t):
    h = F.get(t); h = [h] if isinstance(h, str) else h or ([t + '|'] if t in W else [])
    return min((rank.get(x.split('|')[0], 99999) for x in h), default=None)
SMALL = set('a am ai au ar aș ați e i o s-a m-am n-am l-am i-a v-ați ne-am te-ai s-au mi-a ți-a să de la un cu în că nu ce se mă te ne vă le îl îi îmi îți își ți mi și sau al ale'.split())
tat = lambda f: (l.rstrip('\n').split('\t') for l in bz2.open(RAW / f, 'rt', encoding='utf8'))
ro = {r[0]: fix(r[2]).strip() for r in tat('ron_sentences.tsv.bz2')}; links = [(a, b) for a, b, *_ in tat('ron-deu_links.tsv.bz2')]; want = {b for _, b in links}
de = {r[0]: r[2].replace('ß', 'ss').strip() for r in tat('deu_sentences.tsv.bz2') if r[0] in want}
out = {}
for a, b in links:
    r, d = ro.get(a), de.get(b)
    if not r or not d or r in out or SLUR.search(r) or re.search(r'[\d"„”«»():;/]|\.\.\.|…| - |–', r): continue
    if len(re.findall(r'[.!?]', r)) != 1 or r[-1] not in '.!?' or not r[0].isupper(): continue
    toks = re.findall(r"[^\W\d_]+(?:[-’'][^\W\d_]+)*", r)
    if not 3 <= len(toks) <= 16: continue
    if len(r) > 40 and not re.search('[ăâîșț]', r): continue   # vermutlich ohne Zeichen getippt
    hard = 0; unknown = 0
    for i, t in enumerate(toks):
        bits = [t.lower()] if t.lower() in SMALL else re.split(r"[-’']", t.lower())
        for x in bits:
            if x in SMALL or (i and t[0].isupper()) or len(x) < 3: continue
            k = rk(x)
            if k is None: unknown += 1
            else: hard = max(hard, k)
    if unknown: continue
    out[r] = (hard * .5 + len(toks) * 700, d)
sents = [[r, d] for r, (_, d) in sorted(out.items(), key=lambda x: x[1][0])]
(D / 'more.json').write_text(json.dumps({'words': [x[1] for x in rows], 'sents': sents}, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print('Wörter', len(rows), 'Sätze', len(sents), 'MB', round((D / 'more.json').stat().st_size / 1e6, 2))
if len(sys.argv) > 2:
    import random
    for s in random.Random(int(sys.argv[2])).sample(sents, 45): print(s)
    for i in range(0, len(rows), len(rows) // 60): print(rows[i][1])
