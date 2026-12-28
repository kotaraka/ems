"""Records the examiner's openings into audio/. Only clips whose text changed are made again.

    pip install kokoro-onnx soundfile
    python3 tools/voice.py FOLDER_WITH_MODEL

The folder holds kokoro-v1.0.onnx and voices-v1.0.bin from
github.com/thewh1teagle/kokoro-onnx (release model-files-v1.0). Needs node and ffmpeg.
Voice: Kokoro, 60% af_heart and 40% af_bella, speed 1.18.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'audio'
model = Path(sys.argv[1])
texts = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import {clips} from './js/clips.js';import {STATIONS} from './js/stations/index.js';console.log(JSON.stringify(clips(STATIONS)))"], cwd=ROOT))
index = OUT / 'index.json'
old = json.loads(index.read_text()) if index.exists() else {}
k = Kokoro(str(model / 'kokoro-v1.0.onnx'), str(model / 'voices-v1.0.bin'))
a, b = k.get_voice_style('af_heart'), k.get_voice_style('af_bella')
voice = (a * .6 + b * .4).astype(a.dtype)

SPOKEN = {'AED': 'A-E-D'}  # otherwise it can come out as one word

PHONEMES = {'apneic': 'ˈæpnɪk'}  # exact sounds, for words it reads wrong

def sounds(k, t):
    marks = dict(zip(PHONEMES, ['apple']))
    for w, m in marks.items():
        t = re.sub(rf'\b{w}\b', m, t)
    p = k.tokenizer.phonemize(t, 'en-us')
    for w, m in marks.items():
        p = p.replace(k.tokenizer.phonemize(m, 'en-us').strip(), PHONEMES[w])
    return p

def spoken(t):
    for x, y in SPOKEN.items():
        t = t.replace(x, y)
    return t

for name, paragraphs in texts.items():
    mp3 = OUT / f'{name}.mp3'
    if old.get(name) == paragraphs and mp3.exists():
        continue
    parts = []
    # A question gets a moment for the answer.
    for p in [q for t in paragraphs for q in re.split(r'(?<=\?) ', t)]:
        exact = any(w in p for w in PHONEMES)
        x, rate = k.create(sounds(k, p) if exact else spoken(p), voice=voice, speed=1.18, lang='en-us', is_phonemes=exact)
        x = x.squeeze()
        loud = np.where(np.abs(x) > .01)[0]
        parts += [x[max(0, loud[0] - int(.02 * rate)):loud[-1] + int(.06 * rate)], np.zeros(int(rate * (.8 if p.endswith('?') else .22)), dtype=np.float32)]
    wav = OUT / 'tmp.wav'
    sf.write(wav, np.concatenate(parts), rate)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav), '-af', 'loudnorm=I=-17:TP=-2', '-ar', '24000', '-ac', '1', '-b:a', '48k', str(mp3)], check=True)
    wav.unlink()
    print(name, k.tokenizer.phonemize(spoken(' '.join(paragraphs)), 'en-us') if len(sys.argv) > 2 else '')
for f in OUT.glob('*.mp3'):
    if f.stem not in texts: f.unlink()
index.write_text(json.dumps(texts, indent=1, ensure_ascii=False) + '\n')
