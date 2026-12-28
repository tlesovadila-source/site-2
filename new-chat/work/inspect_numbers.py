from pathlib import Path
import re
lines=Path('work/new_docx.txt').read_text(encoding='utf8').splitlines()
for i,line in enumerate(lines):
    if re.fullmatch(r'\d{1,3}',line):
        after=lines[i+1:i+8]
        if 'a' not in after or after.index('a')==0:
            print(i+1,repr(line),repr(after[:4]))
