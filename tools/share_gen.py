import json, html, os, sys
data = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
T = '''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{name} | H-마켓</title>
<meta name="description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="H-마켓">
<meta property="og:title" content="{name}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{img}">
<meta property="og:url" content="https://h-academy-md.github.io/p/{fid}.html">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('../#/promo/' + {jid} + '/share');</script>
</head><body style="font-family:sans-serif;text-align:center;padding:40px">
<p><a href="../#/promo/{fid}/share">{name} — H-마켓 기획전 보러 가기</a></p>
<p style="color:#888;font-size:13px">H-ACADEMY MD 과정 2기 수업 연습용 가상 사이트(실제 판매 · 결제 없음)</p>
</body></html>
'''
ids = []
for pid, name, sub, img in data:
    if not pid or '/' in pid or '..' in pid: continue
    e = lambda s: html.escape(s, quote=True)
    desc = (sub + ' — ' if sub else '') + 'H-마켓 기획전 · 예비 MD들이 직접 편성했어요'
    imgu = 'https://lh3.googleusercontent.com/d/' + img if img and not img.startswith('http') else (img or 'https://h-academy-md.github.io/qpub.png')
    open(os.path.join(out, pid + '.html'), 'w').write(T.format(name=e(name), desc=e(desc), img=e(imgu), fid=e(pid), jid=json.dumps(pid)))
    ids.append(pid)
json.dump(ids, open(os.path.join(out, 'ids.json'), 'w'), ensure_ascii=False)
print(len(ids))
