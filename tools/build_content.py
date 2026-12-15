#!/usr/bin/env python3
"""
content/<code>/*.md  ->  data/<code>.js

Topics are authored in a compact plain-text format (see README.md) and
compiled into the block schema that src/render.js draws. The build checks
every quiz question as it goes - an MCQ without exactly one correct option,
or without an explanation, fails the build rather than the page.

    python3 tools/build_content.py            # every course
    python3 tools/build_content.py gry111     # one course
"""
import hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT, DATA = ROOT / 'content', ROOT / 'data'

# file -> (code shown in the app, expected topic count)
COURSES = {
    'gry111': ('GRY111', 12), 'gry114': ('GRY114', 10), 'gry116': ('GRY116', 12), 'gry122': ('GRY122', 7),
    'gry139': ('GRY139', 8), 'maps': ('MAPS', 5), 'eng': ('ENG', 10),
    'phl': ('PHL', 9), 'soc112': ('SOC112', 9), 'mas111': ('MAS111', 8),
}

CALLOUTS = ('key', 'note', 'warn')


class Err(Exception):
    pass


# Options are written with the right answer wherever it fell, which left far
# too few answers in position D. Shuffle each question's options in a fixed
# order derived from its text, so builds are repeatable. Leave alone any
# question whose wording depends on letter order: "all/none of the above",
# "A and B", true/false, or an explanation/flag that cites a letter.
ORDER_BOUND = re.compile(r'\babove\b|\b[A-D] (?:and|&) [A-D]\b|^(?:true|false)$', re.I)
CITES_LETTER = re.compile(r'\b[Oo]ptions? \(?[A-D]\b|\([A-D]\)')

def shuffle_options(q):
    if any(ORDER_BOUND.search(o) for o in q['o']):
        return
    if CITES_LETTER.search(q['w'] + ' ' + q.get('flag', '') + ' ' + q['q']):
        return
    seed = int(hashlib.md5(q['q'].encode()).hexdigest(), 16)
    idx = list(range(len(q['o'])))
    for i in range(len(idx) - 1, 0, -1):
        seed, j = divmod(seed, i + 1)
        idx[i], idx[j] = idx[j], idx[i]
    q['o'] = [q['o'][k] for k in idx]
    q['a'] = idx.index(q['a'])

def chunks(lines):
    """split lines into blank-line separated groups"""
    out, cur = [], []
    for ln in lines:
        if ln.strip() == '':
            if cur:
                out.append(cur)
                cur = []
        else:
            cur.append(ln.rstrip())
    if cur:
        out.append(cur)
    return out


def join(lines):
    return ' '.join(l.strip() for l in lines).strip()


def list_items(lines, marker):
    """'- a', '  continued', '- b' -> ['a continued', 'b']"""
    items = []
    for ln in lines:
        s = ln.strip()
        if marker == 'ul' and s.startswith('- '):
            items.append(s[2:].strip())
        elif marker == 'ol' and re.match(r'^\d+[.)] ', s):
            items.append(re.sub(r'^\d+[.)] ', '', s).strip())
        elif items:
            items[-1] += ' ' + s
        else:
            items.append(s)
    return items


def table_block(lines, cap=None):
    rows = []
    for ln in lines:
        s = ln.strip()
        if not s.startswith('|'):
            continue
        cells = [c.strip() for c in s.strip('|').split('|')]
        if all(re.fullmatch(r':?-{2,}:?', c) for c in cells):
            continue
        rows.append(cells)
    t = {'head': rows[0], 'rows': rows[1:]}
    if cap:
        t['cap'] = cap
    return {'table': t}


def body_blocks(lines):
    """the inside of a callout / worked example answer: paragraphs, lists, tex"""
    blocks = []
    for g in chunks(lines):
        blocks.extend(group_blocks(g))
    return blocks


def group_blocks(g):
    """one blank-line separated group -> one or more blocks"""
    first = g[0].strip()
    m = re.match(r'^(key|note|warn)(?:\[([^\]]+)\])?:\s*(.*)$', first)
    if m:
        kind, lbl, rest = m.groups()
        inner = ([rest] if rest else []) + g[1:]
        if any(l.strip().startswith('- ') for l in inner):
            # leading text, then bullets
            txt, bul = [], []
            for l in inner:
                (bul if (l.strip().startswith('- ') or bul) else txt).append(l)
            body = ([{'p': join(txt)}] if txt else []) + [{'ul': list_items(bul, 'ul')}]
        else:
            body = join(inner)
        b = {kind: body}
        if lbl:
            b['lbl'] = lbl
        return [b]
    if first.startswith('def:'):
        out = []
        for ln in g:
            s = ln.strip()
            if s.startswith('def:'):
                t, _, d = s[4:].partition('::')
                out.append({'def': {'t': t.strip(), 'd': d.strip()}})
            elif out:
                out[-1]['def']['d'] += ' ' + s
        return out
    if first.startswith('tex:'):
        out = []
        for ln in g:
            s = ln.strip()
            if s.startswith('tex:'):
                out.append({'tex': s[4:].strip()})
            elif out:
                out[-1]['tex'] += ' ' + s
        return out
    if first.startswith('h3:'):
        out = [{'h3': first[3:].strip()}]
        if len(g) > 1:
            out += group_blocks(g[1:])
        return out
    if first.startswith('h4:'):
        out = [{'h4': first[3:].strip()}]
        if len(g) > 1:
            out += group_blocks(g[1:])
        return out
    if first.startswith('table:') or first.startswith('|'):
        cap = first[6:].strip() if first.startswith('table:') else None
        return [table_block(g if first.startswith('|') else g[1:], cap)]
    if first.startswith('steps:'):
        rest = g[1:]
        return [{'steps': list_items(rest, 'ul' if rest and rest[0].strip().startswith('- ') else 'ol')}]
    if first.startswith('pre:'):
        return [{'pre': '\n'.join(l[4:] if i == 0 else l for i, l in enumerate(g)).strip('\n')}]
    if first.startswith('- '):
        return [{'ul': list_items(g, 'ul')}]
    if re.match(r'^\d+[.)] ', first):
        return [{'ol': list_items(g, 'ol')}]
    # a paragraph that runs straight into a list without a blank line
    for j, ln in enumerate(g[1:], 1):
        if ln.strip().startswith('- ') or re.match(r'^\d+[.)] ', ln.strip()):
            return [{'p': join(g[:j])}] + group_blocks(g[j:])
    return [{'p': join(g)}]


def section_blocks(lines, where):
    """a section body; worked examples (eg:) may span blank lines up to 'end'"""
    blocks, buf, i = [], [], 0
    while i < len(lines):
        s = lines[i].strip()
        if s.startswith('eg:'):
            for g in chunks(buf):
                blocks.extend(group_blocks(g))
            buf = []
            title = s[3:].strip()
            q, a, cur = [], [], None
            i += 1
            while i < len(lines) and lines[i].strip() != 'end':
                t = lines[i]
                if t.strip().startswith('q:'):
                    cur = q
                    t = t.strip()[2:].strip()
                elif t.strip().startswith('a:'):
                    cur = a
                    t = t.strip()[2:].strip()
                if cur is None:
                    raise Err(f'{where}: worked example "{title}" needs q: before text')
                cur.append(t)
                i += 1
            if i >= len(lines):
                raise Err(f'{where}: worked example "{title}" is missing "end"')
            blocks.append({'eg': {'t': title, 'q': body_blocks(q), 'a': body_blocks(a)}})
            i += 1
            continue
        buf.append(lines[i])
        i += 1
    for g in chunks(buf):
        blocks.extend(group_blocks(g))
    return blocks


def parse_quiz(lines, where):
    mcq, theory, cur = [], [], None
    field = None
    for raw in lines:
        s = raw.strip()
        if s.startswith('Q:'):
            cur = {'q': s[2:].strip(), 'o': [], 'a': -1, 'w': ''}
            mcq.append(cur)
            field = 'q'
            continue
        if s.startswith('T:'):
            cur = {'q': s[2:].strip(), 'a_lines': [], 'marks': 0}
            theory.append(cur)
            field = 'q'
            continue
        if cur is None:
            if s:
                raise Err(f'{where}: quiz text before the first Q:/T: -> {s[:50]}')
            continue
        if 'o' in cur:  # mcq
            if s.startswith('+ ') or s.startswith('- '):
                if s.startswith('+ '):
                    if cur['a'] != -1:
                        raise Err(f'{where}: two correct options in "{cur["q"][:50]}"')
                    cur['a'] = len(cur['o'])
                cur['o'].append(s[2:].strip())
                field = 'o'
            elif s.startswith('why:'):
                cur['w'] = s[4:].strip()
                field = 'w'
            elif s.startswith('src:'):
                cur['src'] = s[4:].strip()
                field = None
            elif s.startswith('sec:'):
                cur['sec'] = s[4:].strip()
                field = None
            elif s.startswith('calc:'):
                cur['calc'] = s[5:].strip()
                field = None
            elif s.startswith('flag:'):
                cur['flag'] = s[5:].strip()
                field = 'flag'
            elif s:
                if field == 'q':
                    cur['q'] += ' ' + s
                elif field == 'w':
                    cur['w'] += ' ' + s
                elif field == 'flag':
                    cur['flag'] += ' ' + s
                elif field == 'o':
                    cur['o'][-1] += ' ' + s
        else:  # theory
            if s.startswith('marks:'):
                cur['marks'] = float(s[6:].strip())
            elif s.startswith('src:'):
                cur['src'] = s[4:].strip()
                field = None
            elif s.startswith('A:'):
                field = 'a'
                rest = raw.split('A:', 1)[1].strip()
                if rest:
                    cur['a_lines'].append(rest)
            elif field == 'a':
                cur['a_lines'].append(raw.rstrip())
            elif s and field == 'q':
                cur['q'] += ' ' + s
    for q in mcq:
        if len(q['o']) < 4:
            raise Err(f'{where}: fewer than four options in "{q["q"][:60]}"')
        if q['a'] < 0:
            raise Err(f'{where}: no correct (+) option in "{q["q"][:60]}"')
        if not q['w']:
            raise Err(f'{where}: no explanation (why:) for "{q["q"][:60]}"')
        shuffle_options(q)
    out_t = []
    for t in theory:
        if not t['a_lines']:
            raise Err(f'{where}: theory question without a model answer: "{t["q"][:60]}"')
        item = {'q': t['q'], 'a': body_blocks(t['a_lines']), 'marks': t['marks'] or None}
        if 'src' in t:
            item['src'] = t['src']
            if t['src'].lower().startswith('past exam'):
                item['past'] = True
        out_t.append(item)
    return {'mcq': mcq, 'theory': out_t}


def parse_topic(n, title, lines, code):
    where = f'{code} topic {n}'
    ch = {'n': n, 't': title, 'secs': []}
    # header: everything before the first '## '
    i = 0
    head = []
    while i < len(lines) and not lines[i].startswith('## '):
        head.append(lines[i])
        i += 1
    mode = None
    for ln in head:
        s = ln.strip()
        if s.startswith('brief:'):
            ch['brief'] = s[6:].strip(); mode = 'brief'
        elif s.startswith('source:'):
            ch['source'] = s[7:].strip(); mode = 'source'
        elif s.startswith('semester:'):
            ch['sem'] = s[9:].strip(); mode = None
        elif s.startswith('outcomes:'):
            ch['outcomes'] = []; mode = 'out'
        elif s.startswith('- ') and mode == 'out':
            ch['outcomes'].append(s[2:].strip())
        elif s and mode == 'brief':
            ch['brief'] += ' ' + s
        elif s and mode == 'source':
            ch['source'] += ' ' + s
        elif s and mode == 'out' and ch['outcomes']:
            ch['outcomes'][-1] += ' ' + s
    # sections
    secs, cur = [], None
    for ln in lines[i:]:
        if ln.startswith('## '):
            cur = {'t': ln[3:].strip(), 'lines': []}
            secs.append(cur)
        elif cur is not None:
            cur['lines'].append(ln)
    k = 0
    for s in secs:
        t = s['t']
        if t == '@quiz':
            ch['quiz'] = parse_quiz(s['lines'], where)
        elif t == '@exam':
            txt, errs = [], []
            for g in chunks(s['lines']):
                if g[0].strip().startswith('- '):
                    errs += list_items(g, 'ul')
                else:
                    txt.append(join(g))
            if txt:
                ch['focus'] = ' '.join(txt)
            if errs:
                ch['errors'] = errs
        elif t == '@formulas':
            fs = []
            for ln in s['lines']:
                if '::' in ln:
                    parts = [p.strip() for p in ln.split('::')]
                    f = {'lb': parts[0], 'tex': parts[1]}
                    if len(parts) > 2 and parts[2]:
                        f['nt'] = parts[2]
                    fs.append(f)
            ch['formulas'] = fs
        else:
            k += 1
            ch['secs'].append({'n': f'{n}.{k}', 't': t,
                               'b': section_blocks(s['lines'], f'{where} sec {n}.{k}')})
    if not ch['secs']:
        raise Err(f'{where}: no sections')
    if 'quiz' not in ch or not ch['quiz']['mcq']:
        raise Err(f'{where}: no quiz questions')
    return ch


def check_tex(obj, where, errs):
    def walk(x, w):
        if isinstance(x, str):
            for m in re.finditer(r'\$([^$]+?)\$', x):
                t = m.group(1)
                if t.count('{') != t.count('}'):
                    errs.append(f'{w}: unbalanced braces in inline tex: {t[:60]}')
        elif isinstance(x, dict):
            for kk, v in x.items():
                if kk == 'tex' and isinstance(v, str) and v.count('{') != v.count('}'):
                    errs.append(f'{w}.tex: unbalanced braces: {v[:60]}')
                walk(v, w + '.' + str(kk))
        elif isinstance(x, list):
            for j, v in enumerate(x):
                walk(v, f'{w}[{j}]')
    walk(obj, where)


def build(code):
    d = CONTENT / code
    if not d.exists():
        return None
    text = ''
    for f in sorted(d.glob('*.md')):
        text += f.read_text() + '\n'
    lines = text.split('\n')
    intro, topics, cur = [], [], None
    for ln in lines:
        m = re.match(r'^# (\d+)\. (.+)$', ln)
        if m:
            cur = {'n': int(m.group(1)), 't': m.group(2).strip(), 'lines': []}
            topics.append(cur)
        elif cur is None:
            if ln.startswith('intro:'):
                intro.append(ln[6:].strip())
            elif intro and ln.strip():
                intro.append(ln.strip())
        else:
            cur['lines'].append(ln)
    app_code, want = COURSES[code]
    chapters = []
    for t in topics:
        chapters.append(parse_topic(t['n'], t['t'], t['lines'], app_code))
    errs = []
    for c in chapters:
        check_tex(c, f'{app_code} topic {c["n"]}', errs)
    if errs:
        for e in errs[:25]:
            print('  ERROR', e)
        raise SystemExit(f'{code}: {len(errs)} content errors')
    chapters.sort(key=lambda c: c['n'])
    have = [c['n'] for c in chapters]
    if len(set(have)) != len(have):
        raise SystemExit(f'{code}: duplicate topic numbers {have}')
    missing = [i for i in range(1, want + 1) if i not in have]
    blob = {'chapters': chapters}
    if intro:
        blob['intro'] = ' '.join(intro)
    js = f'APP.put("{app_code}", ' + json.dumps(blob, ensure_ascii=False, separators=(',', ':')) + ');\n'
    (DATA / f'{code}.js').write_text(js)
    nq = sum(len(c['quiz']['mcq']) for c in chapters)
    nt = sum(len(c['quiz']['theory']) for c in chapters)
    npq = sum(1 for c in chapters for t in c['quiz']['theory'] if t.get('past'))
    ns = sum(len(c['secs']) for c in chapters)
    print(f'data/{code}.js  {len(js)//1024:>4} KB  {len(chapters):>2}/{want} topics, '
          f'{ns:>3} sections, {nq:>3} MCQ, {nt:>3} theory ({npq} past exam)'
          + (f'   MISSING {missing}' if missing else ''))
    sem = [{'c': app_code, 'n': c['n'], 't': c['t'], 's': c['sem']} for c in chapters if c.get('sem')]
    return {'topics': len(chapters), 'mcq': nq, 'theory': nt, 'past': npq, 'sem': sem}


def added_uploads():
    """Uploads already written into the notes; tools/uploads.py keeps the list."""
    f = ROOT / 'content' / 'uploads.json'
    ups = json.loads(f.read_text()) if f.exists() else []
    size = {app: n for app, n in COURSES.values()}
    for u in ups:
        for t in u['topics']:
            code, _, n = t.partition('/')
            if code not in size or not n.isdigit() or not 1 <= int(n) <= size[code]:
                raise SystemExit(f'content/uploads.json: no topic {t}')
    return ups


if __name__ == '__main__':
    DATA.mkdir(exist_ok=True)
    which = sys.argv[1:] or list(COURSES)
    totals = {'topics': 0, 'mcq': 0, 'theory': 0, 'past': 0}
    sem = []   # topics written from this semester's materials (their `semester:` line)
    for c in which:
        try:
            r = build(c)
        except Err as e:
            raise SystemExit(f'ERROR {e}')
        if r:
            for k in totals:
                totals[k] += r[k]
            sem += r['sem']
    if not sys.argv[1:]:
        (DATA / 'stats.js').write_text('var STATS = ' + json.dumps(totals) + ';\n'
                                       'var SEMESTER = ' + json.dumps(sem, ensure_ascii=False) + ';\n'
                                       'var UPLOADS_ADDED = ' + json.dumps(added_uploads(), ensure_ascii=False) + ';\n')
    print('total', totals)
