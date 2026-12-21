"""Copy canonical HTML templates into existing public URLs."""
from pathlib import Path
import shutil
root=Path(__file__).resolve().parent.parent
for p in (root/'html').rglob('*.html'):
    rel=p.relative_to(root/'html')
    if rel.parts[0]=='includes':
        continue
    dest=root/rel
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(p,dest)
