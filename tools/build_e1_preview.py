#!/usr/bin/env python3
"""Build an isolated OpenHuaxia V0.2-E.1 preview; never edit docs in place."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import tempfile
import zipfile

NAMES = ('hero', 'history', 'ming', 'modern-history', 'new-ming', 'revival', 'instrument', 'sunset')
PAGES = ('index', 'upper', 'ming', 'lower', 'extra', 'revival', 'workshop', 'library', 'about')


def build(repo, package, output):
    source = repo / 'docs'
    if not source.is_dir() or any(not (source / (p + '.html')).is_file() for p in PAGES):
        raise ValueError('Expected nine pages under repository docs/')
    if not (source / 'css/site.css').is_file() or not (source / 'demos/ming-hanfu-complete.html').is_file():
        raise ValueError('Missing shared CSS or preserved clothing demo')
    if output.exists() or output == repo or repo in output.parents or output in repo.parents:
        raise ValueError('Output must be a new directory outside the repository')
    with zipfile.ZipFile(package) as z:
        manifest = json.loads(z.read('manifest.json'))
        expected = {n + '.webp' for n in NAMES}
        if len(manifest) != len(expected) or {r['file'] for r in manifest} != expected:
            raise ValueError('Expected exactly eight WebP manifest entries')
        assets = {}
        for row in manifest:
            name = row['file']
            data = z.read(name)
            if len(data) != row['bytes'] or hashlib.sha256(data).hexdigest() != row['sha256'] or data[:4] != b'RIFF' or data[8:12] != b'WEBP':
                raise ValueError('Asset failed integrity check: ' + name)
            assets[name] = data
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='openhuaxia-e1-', dir=output.parent) as tmp:
        stage = Path(tmp) / 'site'
        shutil.copytree(source, stage)
        target = stage / 'assets/v02'
        target.mkdir(parents=True, exist_ok=True)
        for name, data in assets.items():
            (target / name).write_bytes(data)
        counts = {name: 0 for name in NAMES}
        for file in [stage / (p + '.html') for p in PAGES] + [stage / 'css/site.css']:
            text = file.read_text(encoding='utf-8')
            for name in NAMES:
                old = 'assets/v02/' + name + '.png'
                counts[name] += text.count(old)
                text = text.replace(old, 'assets/v02/' + name + '.webp')
            file.write_text(text, encoding='utf-8')
        if not all(counts.values()):
            raise ValueError('Unreferenced expected asset: ' + str(counts))
        if (stage / 'demos/ming-hanfu-complete.html').read_bytes() != (source / 'demos/ming-hanfu-complete.html').read_bytes():
            raise ValueError('Demo changed unexpectedly')
        (target / 'E1-preview-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
        stage.rename(output)
    print('Isolated preview ready:', output / 'index.html')
    print('Rewritten references:', counts)
    return counts


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo', type=Path, default=Path.cwd())
    parser.add_argument('--package', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    build(args.repo.resolve(), args.package.resolve(), args.output.resolve())
