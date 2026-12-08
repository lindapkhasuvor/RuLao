import json,re,pathlib
from urllib.parse import urlsplit
root=pathlib.Path(__file__).resolve().parents[1]
data=json.loads((root/'data/course.json').read_text()); rows=data['lessons']; assert len(rows)==len({r['id'] for r in rows})==74
assert len(data['modules'])==7
assert 'id="audio"' not in (root/'intro/index.html').read_text()
for r in rows:
 p=root/r['path']; s=(p/'index.html').read_text(); assert r['title'] in s and ('id="audio"' in s)==r['audio']; assert (p/'audio/index.json').exists()==r['audio']
 if r['audio']:
  m=json.loads((p/'audio/index.json').read_text()); assert m['lesson']==r['id']
  for t in m['tracks']:
   assert t['status']=='verified' and re.fullmatch(r'[A-Za-z0-9_-]+\.mp3',t['file']) and (p/'audio'/t['file']).is_file()
for p in root.rglob('*.html'):
 for href in re.findall(r'(?:href|src)="([^"#]+)"',p.read_text()):
  if href.startswith(('https:','http:','/')):continue
  target=p.parent/urlsplit(href).path; assert target.exists(),(p,href)
print('OK:',len(rows),'lessons; relative links, IDs, audio visibility and manifests')
