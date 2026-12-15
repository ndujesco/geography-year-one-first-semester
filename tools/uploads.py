#!/usr/bin/env python3
"""Bring uploaded materials into the notes.

  python3 tools/uploads.py                       what is waiting, what is done
  python3 tools/uploads.py pull                  download everything waiting
  python3 tools/uploads.py added <id> TOPIC...   mark an upload as on the site
                                                 e.g. added 20261215T141458-10e3737c GRY122/1 GRY122/2
       --note "text"                             add a short remark (TOPIC may then be left out)

<id> is an upload's batch id (every file in it) or one file's full key.
Downloads go to ../materials/uploads/<date>/. The list of finished uploads is
content/uploads.json; the site shows it as "On the site" after ./build.sh and
a push. The upload code is read from upload-worker/.upload-code.
"""
import argparse
import json
import re
import subprocess
from datetime import date
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
DONE = ROOT / 'content' / 'uploads.json'
DEST = ROOT.parent / 'materials' / 'uploads'
API = re.search(r"UPLOAD_API = '([^']+)'", (ROOT / 'src' / 'subjects.js').read_text()).group(1)


def call(path, out=None):
    code = (ROOT / 'upload-worker' / '.upload-code').read_text().strip()
    cmd = ['curl', '-sS', '--fail', '-m', '600', '-K', '-', API + path] + (['-o', str(out)] if out else [])
    r = subprocess.run(cmd, input=f'header = "X-Upload-Code: {code}"\n'.encode(), capture_output=True)
    if r.returncode:
        raise SystemExit('Upload service: ' + r.stderr.decode().strip())
    return r.stdout


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('do', nargs='?', default='list', choices=['list', 'pull', 'added'])
    ap.add_argument('args', nargs='*')
    ap.add_argument('--note', default='')
    a = ap.parse_args()

    items = json.loads(call('/list'))['items']
    done = json.loads(DONE.read_text()) if DONE.exists() else []
    keys = {d['key'] for d in done}
    waiting = [i for i in items if i['key'] not in keys]

    if a.do == 'list':
        for title, group in (('WAITING', waiting), ('ON THE SITE', [i for i in items if i['key'] in keys])):
            print(f'{title}: {len(group)}')
            for i in group:
                print(f"  {i['uploadedAt'][:16]}  {i['course']:<9} {i['size']:>10,}  {i['name']}  [{i['batch']}]")
                if i['preview']:
                    print('      ' + i['preview'][:200].replace('\n', ' / '))
    elif a.do == 'pull':
        for i in waiting:
            out = DEST / i['uploadedAt'][:10] / i['key'].split('/')[-1]
            if out.exists() and out.stat().st_size == i['size']:
                print('have ', out)
                continue
            out.parent.mkdir(parents=True, exist_ok=True)
            call('/file/' + quote(i['key'], safe=''), out)
            if out.stat().st_size != i['size']:
                raise SystemExit(f'incomplete download: {out}')
            print('saved', out)
        if not waiting:
            print('Nothing waiting.')
    else:
        if not a.args or (len(a.args) < 2 and not a.note):
            raise SystemExit('Give an upload id and at least one topic, or a --note.')
        hit = [i for i in items if a.args[0] in (i['batch'], i['key'])]
        if not hit:
            raise SystemExit(f'No upload {a.args[0]}')
        for i in hit:
            old = next((d for d in done if d['key'] == i['key']), None)
            if old is None:
                old = {'key': i['key'], 'name': i['name'], 'kind': i['kind'], 'topics': []}
                done.append(old)
            old['added'] = date.today().isoformat()
            old['topics'] += [t for t in a.args[1:] if t not in old['topics']]
            if a.note:
                old['note'] = a.note
            print('marked', i['name'], old['topics'], a.note)
        DONE.write_text(json.dumps(done, indent=2, ensure_ascii=False) + '\n')
        print('Now run ./build.sh and push.')


if __name__ == '__main__':
    main()
