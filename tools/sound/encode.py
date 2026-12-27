"""Turns raw sound into MP3. Called by tools/build-sounds.js:  encode.py <folder>
jobs.json in the folder: [{"name", "channels", "rate", "quality": 0 best .. 9 smallest, "out": samples per second of the MP3}]
<name>.f32 holds 32-bit samples (left, right, left, ...), <name>.mp3 is written next to it."""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor

import lameenc
import numpy as np


def encode(job):
    folder, j = job
    x = np.fromfile(os.path.join(folder, j['name'] + '.f32'), '<f4')
    pcm = (np.clip(x, -1, 1) * 32767).round().astype('<i2')
    e = lameenc.Encoder()
    e.silence()
    e.set_in_sample_rate(j['rate'])
    e.set_out_sample_rate(j['out'])
    e.set_channels(j['channels'])
    e.set_quality(2)
    e.set_vbr(4)
    e.set_vbr_quality(j['quality'])
    data = e.encode(pcm.tobytes()) + e.flush()
    with open(os.path.join(folder, j['name'] + '.mp3'), 'wb') as f:
        f.write(data)
    return len(data)


if __name__ == '__main__':
    where = sys.argv[1]
    with open(os.path.join(where, 'jobs.json')) as f:
        jobs = [(where, j) for j in json.load(f)]
    with ProcessPoolExecutor(min(8, os.cpu_count() or 1)) as pool:
        print(sum(pool.map(encode, jobs, chunksize=4)))
