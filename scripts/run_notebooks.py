"""Execute each notebook with a fresh kernel and save only successful runs."""
import sys
from pathlib import Path

import nbformat
from nbclient import NotebookClient
from jupyter_client import KernelManager

ROOT = Path(__file__).resolve().parents[1]
paths = sorted((ROOT / 'notebooks').glob('0*.ipynb'))
if len(paths) != 4:
    raise RuntimeError('Expected four MI3031 notebooks')

for path in paths:
    print(path.name, flush=True)
    nb = nbformat.read(path, as_version=4)
    nbformat.validate(nb)
    km = KernelManager(kernel_name='python3')
    km.kernel_spec.argv[0] = sys.executable
    client = NotebookClient(nb, km=km, timeout=120, record_timing=False)
    client.execute(cwd=str(path.parent), cleanup_kc=True)
    nbformat.validate(nb)
    nbformat.write(nb, path)
