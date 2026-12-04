import os
import zipfile

proj = r'C:\Users\Lokas\.gemini\antigravity\scratch\clear-dark-desktop'
out_zip = r'C:\Users\Lokas\.gemini\antigravity\brain\c48aea4b-6dd3-46e8-95e1-5cd7fc364ec0\scratch\installer_build\payload.zip'

os.makedirs(os.path.dirname(out_zip), exist_ok=True)

root_files = [
    'main.js',
    'preload.js',
    'package.json',
    'DesktopPin.exe',
    'DesktopFocus.exe',
    'GetWindowRects3.exe'
]

def add_dir(zf, src_dir, arc_prefix, skip_prefixes=()):
    for root, _, files in os.walk(src_dir):
        for f in files:
            if any(f.startswith(p) for p in skip_prefixes) or f.endswith('.mp4'):
                continue
            full = os.path.join(root, f)
            rel = os.path.relpath(full, src_dir)
            zf.write(full, os.path.join(arc_prefix, rel))

with zipfile.ZipFile(out_zip, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for rf in root_files:
        fp = os.path.join(proj, rf)
        if os.path.exists(fp):
            zf.write(fp, os.path.join('app', rf))
    add_dir(zf, os.path.join(proj, 'src'), os.path.join('app', 'src'))
    add_dir(zf, os.path.join(proj, 'assets'), os.path.join('app', 'assets'), skip_prefixes=('preview_',))
    add_dir(zf, os.path.join(proj, 'node_modules', 'electron', 'dist'), 'electron')

print('Built payload.zip:', round(os.path.getsize(out_zip) / (1024 * 1024), 2), 'MB')
