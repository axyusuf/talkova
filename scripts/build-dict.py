"""FreeDict eng-tur (GPL-2.0+) TEI dosyasını sunucunun okuduğu JSON'a çevirir.

Kaynak: https://download.freedict.org/dictionaries/eng-tur/ (src paketi)
Kullanım: python -I scripts/build-dict.py <eng-tur.tei>
"""
import json
import os
import re
import sys
import xml.etree.ElementTree as ET

NS = '{http://www.tei-c.org/ns/1.0}'


def clean(text):
    # Baştaki çekim notlarını, sondaki İngilizce örnekleri at.
    # Virgülle bölünmüş notlar: "(went" tek başına kalır, "gone) gitmek" başı kesilir.
    if text.count('(') > text.count(')'):
        return ''
    if ')' in text and ('(' not in text or text.index(')') < text.index('(')):
        text = text.split(')', 1)[1].strip()
    text = re.sub(r'^(\([^)]*\)\s*-?\w*\)?\s*)+', '', text)
    text = re.split(r'\.\s+(?=[A-Za-z])', text)[0].strip(' .,;')
    return text if len(text) <= 60 else ''


out = {}
for _, el in ET.iterparse(sys.argv[1]):
    if el.tag.replace(NS, '') != 'entry':
        continue
    orth = el.find(f'.//{NS}orth')
    if orth is not None and orth.text:
        word = orth.text.strip().lower()
        meanings = out.setdefault(word, [])
        for quote in el.iter(f'{NS}quote'):
            text = clean(' '.join(''.join(quote.itertext()).split()))
            if text and text not in meanings and len(meanings) < 5:
                meanings.append(text)
    el.clear()

out = {k: v for k, v in out.items() if v}
target = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.cache', 'dict')
os.makedirs(target, exist_ok=True)
with open(os.path.join(target, 'eng-tur.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False)
print(len(out), 'kelime')
