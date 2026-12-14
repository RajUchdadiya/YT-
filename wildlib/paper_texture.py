"""Static paper / painted texture for the cinematic finish (anim/src/parts/Finish.tsx).

Mid-grey (128) means "no change" under mix-blend 'overlay', so the texture only adds soft painted
blotches and paper fibres. Static on purpose: moving film grain turns into blocky noise after YouTube's
Shorts compression, while a fixed texture compresses cleanly.
"""
import os
import numpy as np
from PIL import Image, ImageFilter


def ensure(path):
    if os.path.exists(path):
        return path
    os.makedirs(os.path.dirname(path), exist_ok=True)
    rng = np.random.default_rng(7)
    W, H = 1080, 1920
    acc = np.zeros((H, W))
    for cell, amp in ((480, 0.9), (160, 0.6), (48, 0.35), (12, 0.2)):  # big soft blotches -> fine tooth
        small = rng.standard_normal((H // cell + 2, W // cell + 2))
        im = Image.fromarray(((small - small.min()) / np.ptp(small) * 255).astype(np.uint8))
        im = im.resize((W + 2 * cell, H + 2 * cell), Image.BICUBIC)
        acc += (np.asarray(im, float)[cell:cell + H, cell:cell + W] / 255 - 0.5) * amp
    fib = Image.fromarray((rng.random((H, W)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    acc += (np.asarray(fib, float) / 255 - 0.5) * 0.25  # paper fibres
    acc /= np.abs(acc).max()
    Image.fromarray(np.clip(128 + acc * 60, 0, 255).astype(np.uint8), "L").save(path, optimize=True)
    return path
