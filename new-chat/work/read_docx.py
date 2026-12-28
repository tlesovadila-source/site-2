from zipfile import ZipFile
from xml.etree import ElementTree as ET
from pathlib import Path

path = r'C:\Users\User\Desktop\Группа 132 ПМ 4 Экзамен 300 вопросов по РО (финал-v3).docx'
ns = {'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with ZipFile(path) as z:
    root = ET.fromstring(z.read('word/document.xml'))
    paragraphs = []
    for p in root.findall('.//w:p', ns):
        text = ''.join(t.text or '' for t in p.findall('.//w:t', ns))
        if text: paragraphs.append(text)
    Path('work/new_docx.txt').write_text('\n'.join(paragraphs), encoding='utf8')
    print('paragraphs', len(paragraphs), 'tables', len(root.findall('.//w:tbl', ns)))
