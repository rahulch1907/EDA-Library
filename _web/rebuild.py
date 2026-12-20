"""Optional development helper. Rebuild an editable copy from the packaged web sources."""
from pathlib import Path
import re
folder=Path(__file__).resolve().parent
source=(folder.parent/'index.html').read_text(encoding='utf8')
target=folder.parent/'custom.html'
page=(folder/'template.html').read_text(encoding='utf8')
for tag,name in re.findall(r'(<(?:link rel="stylesheet" href|script src)="\./_web/([^"]+)">(?:</script>)?)',page):
    if name=='catalog.js':
        code=source.split('<script data-file="catalog.js">',1)[1].split('</script>',1)[0].removeprefix('\n').removesuffix('\n')
    else:
        code=(folder/name).read_text(encoding='utf8')
    kind='style' if name.endswith('.css') else 'script'
    page=page.replace(tag,f'<{kind} data-file="{name}">\n{code}\n</{kind}>')
target.write_text(page,encoding='utf8')
print(target)

