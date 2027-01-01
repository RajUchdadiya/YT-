"""Re-render only some seconds of a finished long video and join them in; the audio stays as it is.
python anim/tools/patch_range.py <slug> 70.9-76 224-232 ...   (seconds; widened to the nearest keyframes)
Writes build/<slug>/patched.mp4. Look at it, then copy it over output/<slug>/<slug>.mp4."""
import sys, os, re, subprocess, bisect, ctypes
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from wildlib.anim import _npx
import imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe(); FPS = 30
if os.name == 'nt': ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)
slug = sys.argv[1]; root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
bd = os.path.join(root, 'build', slug); src = os.path.join(root, 'output', slug, slug + '.mp4'); pd = os.path.join(bd, 'patch'); os.makedirs(pd, exist_ok=True)
out = subprocess.run([FF, '-v', 'info', '-skip_frame', 'nokey', '-i', src, '-an', '-vf', 'showinfo', '-f', 'null', '-'], capture_output=True, text=True, errors='replace').stderr
K = [round(float(x) * FPS) for x in re.findall(r'pts_time:([0-9.]+)', out)]
def count(p): return int(re.findall(r'frame=\s*(\d+)', subprocess.run([FF, '-i', p, '-map', '0:v', '-c', 'copy', '-f', 'null', '-'], capture_output=True, text=True, errors='replace').stderr)[-1])
total = count(src); K.append(total); R = []
for a in sys.argv[2:]:
    s, e = (float(x) * FPS for x in a.split('-')); i = K[bisect.bisect_right(K, s + 1) - 1]; j = K[bisect.bisect_left(K, e - 1)]
    if R and i <= R[-1][1]: R[-1][1] = max(j, R[-1][1])
    else: R.append([i, j])
print('ranges', [(a / FPS, b / FPS) for a, b in R], sum(b - a for a, b in R), 'frames', flush=True)
parts = []; pos = 0
def old(a, b):
    if b > a:
        p = os.path.join(pd, f'o{a}.ts'); subprocess.run([FF, '-y', '-v', 'error', '-ss', f'{a / FPS + (0.01 if a else 0):.4f}', '-i', src, '-map', '0:v', '-c', 'copy', '-frames:v', str(b - a), p], check=True); assert count(p) == b - a, (p, count(p), b - a); parts.append(p)
for a, b in R:
    old(pos, a); m = os.path.join(pd, f'n{a}_{b}.mp4'); cores = max(2, (os.cpu_count() or 4) // 4)
    if not os.path.exists(m): _npx(f'remotion render src/index.ts Long "{m}" --props="{os.path.join(bd, "props.json")}" --concurrency={cores} --crf=18 --muted --log=error --frames={a}-{b - 1}')
    p = m[:-4] + '.ts'; subprocess.run([FF, '-y', '-v', 'error', '-i', m, '-map', '0:v', '-c', 'copy', p], check=True); assert count(p) == b - a, (p, count(p), b - a); parts.append(p); pos = b; print('done', a, b, flush=True)
old(pos, total)
l = os.path.join(pd, 'list.txt'); open(l, 'w').write(''.join(f"file '{p.replace(chr(92), '/')}'\nduration {count(p) / FPS:.6f}\n" for p in parts))   # exact lengths, or each join slips a frame
o = os.path.join(bd, 'patched.mp4'); subprocess.run([FF, '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', l, '-i', src, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', o], check=True)
# every old frame must still be the same picture at the same place
log = os.path.join(pd, 'psnr.log'); subprocess.run([FF, '-y', '-v', 'error', '-i', o, '-i', src, '-an', '-lavfi', f'[0:v]scale=160:-1[a];[1:v]scale=160:-1[b];[a][b]psnr=stats_file=psnr.log', '-f', 'null', '-'], cwd=pd, capture_output=True)
L = [float(re.search(r'psnr_avg:(\S+)', x).group(1)) for x in open(log)]; bad = [i for i, v in enumerate(L) if v < 60 and not any(a <= i < b for a, b in R)]
print('CHECK', 'OK: untouched parts identical' if not bad and len(L) == total else f'FAILED: {len(L)} frames, {len(bad)} changed outside the patches, first {bad[:5]}')
print('frames', total, '->', count(o), o)
