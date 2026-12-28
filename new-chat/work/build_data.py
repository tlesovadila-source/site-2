import json, re
from pathlib import Path

lines = Path('work/questions.txt').read_text(encoding='utf-8').splitlines()
questions = []
current = None
for line in lines:
    m = re.match(r'^\s*(\d{1,3})[.)]?\s+(.+?)\s*$', line)
    if m:
        if current: questions.append(current)
        current = {'id': int(m.group(1)), 'text': m.group(2), 'options': []}
        continue
    m = re.match(r'^\s*([a-e])[.)]?\s+(.+?)\s*$', line, re.I)
    if m and current:
        current['options'].append(m.group(2))
if current: questions.append(current)
print('questions',len(questions),'ids', [q['id'] for q in questions[:3]], [q['id'] for q in questions[-3:]])
print('option count distribution', {n:sum(len(q['options'])==n for q in questions) for n in set(map(lambda q:len(q['options']),questions))})
print('bad ids', [q['id'] for i,q in enumerate(questions,1) if q['id']!=i])
print('bad choices', [(q['id'],len(q['options'])) for q in questions if len(q['options'])!=5])
Path('work/questions.json').write_text(json.dumps(questions,ensure_ascii=False,indent=2),encoding='utf-8')
