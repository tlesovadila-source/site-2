import json, re
from pathlib import Path

lines = Path('work/new_docx.txt').read_text(encoding='utf8').splitlines()
questions = []
section = ''
current = None
label = None
for pos, line in enumerate(lines):
    if re.match(r'^РО 4\.[1-4]\b', line):
        section = line
        continue
    next_label = next((x for x in lines[pos+1:pos+12] if re.fullmatch('[a-e]', x)), None) if re.fullmatch(r'\d{1,3}', line) else None
    is_question = bool(re.fullmatch(r'\d{1,3}', line) and next_label == 'a' and pos+1 < len(lines) and not re.fullmatch(r'\d{1,3}', lines[pos+1]))
    if is_question:
        if current:
            questions.append(current)
        current = {'sourceNumber': int(line), 'section': section, 'text': '', 'options': []}
        label = None
    elif current and re.fullmatch('[a-e]', line):
        label = line
        current['options'].append('')
    elif current:
        if label is None:
            current['text'] += ('\n' if current['text'] else '') + line
        else:
            current['options'][-1] += ('\n' if current['options'][-1] else '') + line
if current:
    questions.append(current)
for i, q in enumerate(questions, 1):
    q['id'] = i
assert len(questions) == 300, len(questions)
assert all(q['sourceNumber'] == (i % 75) + 1 for i,q in enumerate(questions)), 'source numbering mismatch'
assert all(q['text'] and len(q['options']) == 5 and all(q['options']) for q in questions), [(q['id'], len(q['options'])) for q in questions if not q['text'] or len(q['options']) != 5 or not all(q['options'])]
Path('outputs/exam-prep/questions.js').write_text('const QUESTIONS = ' + json.dumps(questions, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf8')
print('300 questions, 4 sections of 75, 5 options each')
