"""Baut public/dict aus Wiktionary (kaikki.org), Tatoeba und einer Häufigkeitsliste.
Aufruf: python scripts/dict.py <ordner mit rohdaten>"""
import sys, json, re, gzip, bz2, collections, unicodedata
from pathlib import Path
RAW = Path(sys.argv[1]); ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / 'public/dict'; OUT.mkdir(parents=True, exist_ok=True)
fix = lambda s: unicodedata.normalize('NFC', s).replace('ş', 'ș').replace('ţ', 'ț').replace('Ş', 'Ș').replace('Ţ', 'Ț')
ss = lambda s: s.replace('ß', 'ss')
bare = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c))
shard = lambda w: next((c for c in bare(w) if 'a' <= c <= 'z'), 'a')
POS = {'noun': 'n', 'verb': 'v', 'adj': 'a', 'adv': 'd', 'intj': 'i', 'pron': 'p', 'prep': 'r', 'conj': 'c', 'num': 'm', 'det': 'p', 'phrase': 'x', 'particle': 'd', 'article': 'p', 'contraction': 'x'}
freq = {}
for i, l in enumerate(open(RAW / 'ro_50k.txt', encoding='utf8')): freq.setdefault(fix(l.split(' ')[0]), i + 1)
# App-Wortschatz: von Hand übersetzt, geht vor
own = {}
for ro, de in re.findall(r"(?:^|[;'])([^;'=/\n]+)(?:/[^;=']+)?=([^;'\n]+)", (ROOT / 'src/content/words.js').read_text(encoding='utf8').split('const RAW')[1]):
    own.setdefault(re.sub(r'^a (se |-și |și )?|^a-și ', '', ro.strip()), []).append(de.strip())
hand = json.loads((ROOT / 'scripts/hand.json').read_text(encoding='utf8')) if (ROOT / 'scripts/hand.json').exists() else {}
# Deutsch aus dem deutschen Wiktionary
pop = collections.Counter(); de = collections.defaultdict(dict); en2de = collections.defaultdict(collections.Counter)
for l in gzip.open(RAW / 'de.jsonl.gz', 'rt', encoding='utf8'):
    o = json.loads(l); lc = o.get('lang_code'); p = POS.get(o.get('pos'), '?')
    if lc == 'de':
        if any('form_of' in s for s in o.get('senses', [])): continue
        g = ss(o['word'])
        if len(g) < 2: continue
        pop[g] = max(pop[g], len(o.get('translations', [])))
        for t in o.get('translations', []):
            w = fix(t.get('word', '')).strip()
            if t.get('lang_code') == 'ro' and w: k = (re.sub(r'^a (se )?', '', w) if p == 'v' else w, p); de[k][g] = min(de[k].get(g, 99), int(re.sub(r'\D', '', t.get('sense_index') or '1')[:1] or 1))
            elif t.get('lang_code') == 'en' and w and (t.get('sense_index') or '1')[:1] == '1': en2de[(re.sub(r'^to ', '', w.lower()), p)][g] += 1
    elif lc == 'ro':
        for s in o.get('senses', [])[:3]:
            g = re.sub(r'\([^)]*\)', '', ss((s.get('glosses') or [''])[0])).strip(' ;,.')
            if g and len(g) < 40 and 'form_of' not in s: de[(re.sub(r'^a ', '', fix(o['word'])), p)].setdefault(g, 0)
# Beispielsätze
def tat(f): return (l.rstrip('\n').split('\t') for l in bz2.open(RAW / f, 'rt', encoding='utf8'))
ro_s = {r[0]: fix(r[2]) for r in tat('ron_sentences.tsv.bz2')}; links = [(a, b) for a, b, *_ in tat('ron-deu_links.tsv.bz2')]; want = {b for _, b in links}
de_s = {r[0]: ss(r[2]) for r in tat('deu_sentences.tsv.bz2') if r[0] in want}
pairs = sorted({(ro_s[a], de_s[b]) for a, b in links if a in ro_s and b in de_s and 12 < len(ro_s[a]) < 75}, key=lambda x: abs(len(x[0]) - 32))
by = collections.defaultdict(list)
for i, (r, _) in enumerate(pairs):
    for w in set(re.findall(r'[^\W\d_]+', r.lower())): by[w].append(i)
words = {}; forms = collections.defaultdict(set)
# Eigennamen: form -> [art, deutsch]. v Vorname, n Nachname, sonst Ort. Nur Orte mit deutschem Namen gehen einem Wörterbuchwort vor (stark = 1).
ART = [('river', 'Fluss'), ('village', 'Dorf'), ('commune', 'Gemeinde'), ('county', 'Kreis'), ('city', 'Stadt'), ('town', 'Stadt'), ('municipality', 'Stadt'), ('country', 'Land'), ('mountain', 'Gebirge'), ('locality', 'Ort'), ('region', 'Region')]
PLACE = json.loads((ROOT / 'scripts/places.json').read_text(encoding='utf8'))
names = {}
def name(o):
    w = fix(o['word']); gl = [s['glosses'][-1] for s in o['senses'] if s.get('glosses')]
    if not gl or ' ' in w or len(w) < 3 or w.isupper() or not re.fullmatch(r"[^\W\d_][\w-]*", w) or re.search(r'[а-я]', w): return
    t = ' '.join(gl); fs = {w} | {fix(f['form']) for f in o.get('forms', []) if re.fullmatch(r"[A-ZĂÂÎȘȚ][\w-]+", fix(f['form'])) and not {'table-tags', 'inflection-template', 'vocative', 'alternative', 'plural'} & set(f.get('tags', []))}
    if w in PLACE: v = ['o', PLACE[w], 1]
    elif 'given name' in t: v = ['v', '']
    elif 'surname' in t: v = ['n', '']
    else:
        d = de.get((w, '?')); en = re.sub(r'\([^)]*\)', '', gl[0]).strip(' ;,.').lower(); e = en2de.get((en, '?'))
        g = max(d, key=lambda x: pop[x]) if d else max(e, key=lambda x: pop[x]) if e else ''
        if g and len(g) > 2: v = ['o', g, 1]
        else:
            k = next((y for x, y in ART if re.search(rf'\b{x}\b', gl[0])), '')
            if not k: return
            v = ['o', k]
    rank = lambda x: (len(x) > 2, x[0] == 'v', x[0] == 'n')
    for f in (fs if len(v) > 2 or v[0] == 'v' else {w}):
        f = f.lower()
        if f not in names or rank(v) > rank(names[f]): names[f] = v
V = {('present', 'indicative'): 'pr', ('imperfect', 'indicative'): 'im', ('perfect', 'indicative'): 'ps', ('pluperfect', 'indicative'): 'mm'}
for l in open(RAW / 'ro.jsonl', encoding='utf8'):
    o = json.loads(l); p = POS.get(o['pos']); w = fix(o['word'])
    if o['pos'] == 'name': name(o)
    if (w, p) == ('maria', 'v'): continue   # veraltet, gemeint ist immer der Name
    if not p or re.search(r'[а-я]', w): continue
    sen = [s for s in o['senses'] if 'form_of' not in s and 'alt_of' not in s and s.get('glosses') and not {'obsolete', 'archaic'} & set(s.get('tags', []))]
    if not sen or w.isupper() or re.search(r'simple perfect|pluperfect|^first-person|^third-person|^Paragogic', sen[0]['glosses'][-1]): continue
    gl = list(dict.fromkeys(re.sub(r'\([^)]*\)', '', s['glosses'][-1]).strip(' ;,.') for s in sen))[:4]; gl = [g for g in gl if g and len(g) < 90]
    e = {'w': w, 'p': p, 'en': gl[:3]}
    fs = [(fix(f['form']), set(f.get('tags', []))) for f in o.get('forms', []) if f.get('source') in ('declension', 'conjugation', None) and not {'table-tags', 'inflection-template', 'alternative', 'romanization', 'canonical'} & set(f.get('tags', [])) and re.fullmatch(r"[^\W\d_][\w\- ']*", f['form']) and not re.search(r'[а-я]', f['form'])]
    if p == 'v':
        t = {}
        for f, g in fs:
            if 'error-unrecognized-form' in g and 'indicative' not in g: pass
            per = next((i for i, x in enumerate(('first-person', 'second-person', 'third-person')) if x in g), None)
            for (a, b), k in V.items():
                if a in g and b in g and per is not None and ('singular' in g) != ('plural' in g): t.setdefault(k, [''] * 6); i = per + (3 if 'plural' in g else 0); t[k][i] = t[k][i] or f
            if 'subjunctive' in g and per == 2 and 'negative' not in g: t.setdefault('sj', re.sub(r'^să ', '', f))
            if 'gerund' in g: t.setdefault('ge', f)
            if 'participle' in g and 'past' in g: t.setdefault('pp', f)
            if 'imperative' in g and 'negative' not in g: t.setdefault('ip', ['', '']); i = 1 if 'plural' in g else 0; t['ip'][i] = t['ip'][i] or f
        e['t'] = t
    elif p == 'n':
        t = {}
        for f, g in fs:
            if 'vocative' in g: continue
            n = 'plural' in g; d = 'definite' in g and 'indefinite' not in g; c = 'genitive' in g
            if g == {'plural'}: t.setdefault('pl', f); continue
            if ('singular' in g) != n and ('nominative' in g or c): t.setdefault(('p' if n else 's') + ('d' if d else 'i') + ('g' if c else ''), f)
        tg = {x for s in sen for x in s.get('tags', [])}; e['g'] = next((x[0] for x in ('neuter', 'feminine', 'masculine') if x in tg), '')
        if t: e['t'] = t
    elif p == 'a':
        t = {}
        for f, g in fs:
            if 'source' in g: continue
            if g == {'feminine', 'singular'}: t.setdefault('f', f)
            if g == {'masculine', 'plural'}: t.setdefault('mp', f)
            if g in ({'feminine', 'neuter', 'plural'}, {'feminine', 'plural'}): t.setdefault('fp', f)
        if t: e['t'] = t
    ipa = next((s['ipa'] for s in o.get('sounds', []) if 'ipa' in s), None)
    if ipa: e['ipa'] = ipa.strip('/[]')
    for k, n in (('synonyms', 'syn'), ('antonyms', 'ant'), ('related', 'rel'), ('derived', 'rel'), ('hypernyms', 'hyp'), ('coordinate_terms', 'rel')):
        x = [fix(y['word']) for s in [o, *sen] for y in s.get(k, []) if y.get('word')]
        x = [re.sub(r'^a ', '', y) if p == 'v' else y for y in x if y != w and len(y) < 28 and not re.search(r'[а-я*]', y)]
        if x: e[n] = list(dict.fromkeys(e.get(n, []) + x))[:8]
    e['_f'] = {f for f, g in fs if ' ' not in f} | {w}
    k = (w, p)
    if k in words:
        a = words[k]; a['en'] = list(dict.fromkeys(a['en'] + e['en']))[:4]; a['_f'] |= e['_f']
        if not a.get('t') and e.get('t'): a['t'] = e['t']
        for n in ('syn', 'ant', 'rel'): 
            if e.get(n): a[n] = list(dict.fromkeys(a.get(n, []) + e[n]))[:8]
    else: words[k] = e
PP = {e['t'].get('pp') for (w, p), e in words.items() if p == 'v' and e.get('t')}
for (w, p), e in words.items():
    g = hand.get(f'{w}|{p}')
    if g: e['de'] = re.split(r', (?![^(]*\))', g); e['q'] = 2
    elif w in own and (p == 'v' or p != 'v'): e['de'] = own[w]; e['q'] = 2
    if not g and (w, p) in de and e.get('q') != 2:
        x = [a for a, _ in sorted(de[(w, p)].items(), key=lambda y: (y[1] > 2, -pop[y[0]]))]; e['de'] = list(dict.fromkeys(e.get('de', []) + x))[:4]; e.setdefault('q', 1)
    if 'de' not in e and p in 'nvad':
        c = collections.Counter()
        for i, gl in enumerate(e['en'][:2]):
            for part in re.split(r'[,;] ?', gl):
                for d, n in en2de.get((re.sub(r'^(to|a|an|the) ', '', part.lower()), p), {}).items(): c[d] += 3 - i
        x = [d for d, _ in sorted(c.items(), key=lambda y: -y[1] * (pop[y[0]] + 1) ** .7)[:2]]
        if x: e['de'] = x; e['q'] = 0
    fr = lambda f: freq.get(f.lower(), 99999)
    infl = [fr(f) for f in e['_f'] if len(f) > 2 and f != w]
    if p == 'v': e['r'] = min([fr(w) if not w.endswith('a') else 99999, *infl]) if len(w) > 2 else fr(w) if g else 99998
    elif p in 'na': e['r'] = min([fr(w), *[x * 3 for x in infl]]) if w.lower() in freq or e.get('q', 0) else 40000
    else: e['r'] = fr(w)
    if p in 'na' and w in PP and not g: e['r'] = min(99998, e['r'] * 12)
for k, g in hand.items():
    w, p = k.split('|')
    if g and (w, p) not in words: words[(w, p)] = {'w': w, 'p': p, 'en': [], 'de': re.split(r', (?![^(]*\))', g), 'q': 2, 'r': freq.get(w, 9999), '_f': {w}}
good = collections.defaultdict(set)
for (w, p), e in words.items():
    if e.get('q', 0) > 0: good[w].add(p)
for (w, p), e in words.items():
    if e.get('q', 0) > 0: continue
    if good[w] - {p}: e['r'] = 99999 if 'de' not in e else e['r'] * 20   # seltene Nebenbedeutung eines bekannten Worts
    elif p == 'v' and w.endswith('a') and 'n' in good[w[:-1] + 'ă'] | good[w[:-1]]: e['r'] *= 20   # "mașina" ist fast immer das Auto
    elif p == 'n' and w.endswith('a') and 'n' in good[w[:-1] + 'ă']: e['r'] *= 20   # "zona" ist fast immer die Zone, nicht die Gürtelrose
keep = {k: e for k, e in words.items() if e['r'] < 30000 or e.get('q', 0) > 1 or (e.get('q') == 1 and e['r'] < 99999 and (len(k[0]) > 2))}
ex_n = 0
for (w, p), e in keep.items():
    ids = []
    if len(w) > 1 and e['r'] > 60:
        for f in [w, *sorted(e['_f'])]:
            for i in by.get(f.lower(), [])[:6]:
                if i not in ids: ids.append(i)
        e['ex'] = [list(pairs[i]) for i in sorted(ids)[:3]]; ex_n += bool(ids)
        if not ids: del e['ex']
    for f in e['_f']:
        if len(f) > 1 or f == w: forms[f.lower()].add((e['r'], w, p))
    for n in ('syn', 'ant', 'rel', 'hyp'):
        if n in e:
            e[n] = [x for x in e[n] if any((x, q) in keep for q in 'nvadx')]
            if not e[n]: del e[n]
S = collections.defaultdict(dict); Fm = collections.defaultdict(dict)
for (w, p), e in keep.items(): S[shard(w)].setdefault(w, []).append({k: v for k, v in e.items() if k not in ('_f', 'w', 'hyp') and v not in ([], {}, '')})
for f, x in forms.items():
    y = [f'{w}|{p}' for _, w, p in sorted(x, key=lambda z: (not (z[1] == f and f'{f}|{z[2]}' in hand), z))[:4]]
    if y != [f'{f}|{y[0][-1]}']: Fm[shard(f)][f] = y if len(y) > 1 else y[0]
for f in OUT.glob('*-*.json'): f.unlink()   # more.json kommt aus more.py
J = lambda n, o: (OUT / n).write_text(json.dumps(o, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
for c in S: J(f'w-{c}.json', S[c])
for c in Fm: J(f'f-{c}.json', Fm[c])
# "Germanii au venit" sind die Leute, nicht das Land: gibt es die Form als Wort, zählt der Name nur bei echten Vornamen und Städten
for f in [f for f in names if f in forms and names[f] != ['n', ''] and f not in 'alina alin bob cezar florin ion ludovic matei sanda violeta damasc panama mercur hercule irod creta'.split()]: del names[f]
J('names.json', names); print('Namen', len(names), collections.Counter(v[0] + str(len(v)) for v in names.values()))
# Seltene Wörter, nur kurz: [wortart, bedeutung]. Gebeugte Formen findet dict.js über die Endung. Wird erst geladen, wenn oben nichts steht.
R = collections.defaultdict(dict); have = {w for w, _ in keep}
for (w, p), e in sorted(words.items(), key=lambda x: x[1].get('q', -1), reverse=True):
    if (w, p) in keep or w in have or ' ' in w or len(w) < 3 or not e['en'] and 'de' not in e: continue
    R[shard(w)].setdefault(w, [p, ', '.join(e['de'][:3]) if 'de' in e else 'englisch: ' + '; '.join(e['en'][:2])])
for c in R: J(f'r-{c}.json', R[c])
print('Seltene', sum(map(len, R.values())), 'MB', round(sum(f.stat().st_size for f in OUT.glob('r-*.json')) / 1e6, 1))
# Suchindex: häufige Wörter mit deutscher Übersetzung
J('index.json', [[w, p, ', '.join(e['de'][:2])] for (w, p), e in sorted(keep.items(), key=lambda x: x[1]['r']) if 'de' in e and (e['r'] < 20000 or e['q'] > 0)])
print('Wörter', len(keep), 'Formen', len(forms), 'Beispiele', ex_n, 'Paare', len(pairs), 'Qualität', collections.Counter(e.get('q', -1) for e in keep.values()))
print('MB', round(sum(f.stat().st_size for f in OUT.glob('*')) / 1e6, 1))
miss = sorted((e['r'], w, p, e.get('q', -1), '; '.join(e['en'][:2])[:50], ','.join(e.get('de', []))) for (w, p), e in keep.items() if e.get('q', -1) < 1)
Path(RAW / 'miss.txt').write_text('\n'.join(' | '.join(map(str, m)) for m in miss), encoding='utf8')
