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
# The EMT: a man's voice, with a short pause between sentences.
EMT = k.get_voice_style('am_fenrir')
EMT_SPOKEN = {'AED': 'A-E-D', 'BSI': 'B-S-I', 'PPE': 'P-P-E', 'EMS': 'E-M-S', 'EMT': 'E-M-T', 'COPD': 'C-O-P-D', 'CPR': 'C-P-R', '911': 'nine one one', '9:15': 'nine fifteen'}
# Words it reads wrong, with the sounds they should have.
SOUNDS = {'emphysema': 'ˌɛmfəsˈiːmə', 'furosemide': 'fjʊɹˈoʊsəmˌaɪd', 'albuterol': 'ælbjˈuːɾɚɹˌɔl', 'lisinopril': 'laɪsˈɪnəpɹˌɪl',
          'codeine': 'kˈoʊdiːn', 'metformin': 'mɛtfˈɔːɹmɪn'}

def spoken(t, words=SPOKEN):
    for x, y in words.items():
        t = t.replace(x, y)
    return t

def sounds(t):
    p = k.tokenizer.phonemize(t, 'en-us')
    for w, s in SOUNDS.items():
        if w in t.lower():
            read = k.tokenizer.phonemize(w, 'en-us').strip()
            assert read in p, (w, p)
            p = p.replace(read, s)
    return p

for name, paragraphs in texts.items():
    mp3 = OUT / f'{name}.mp3'
    if old.get(name) == paragraphs and mp3.exists():
        continue
    parts = []
    emt = name.startswith('emt-')
    # A question gets a moment for the answer.
    for p in [q for t in paragraphs for q in re.split(r'(?<=[.!?]) ' if emt else r'(?<=\?) ', t)]:
        x, rate = k.create(sounds(spoken(p, EMT_SPOKEN)), voice=EMT, speed=1.12, lang='en-us', is_phonemes=True) if emt else k.create(spoken(p), voice=voice, speed=1.18, lang='en-us')
        x = x.squeeze()
        loud = np.where(np.abs(x) > .01)[0]
        parts += [x[max(0, loud[0] - int(.02 * rate)):loud[-1] + int(.06 * rate)], np.zeros(int(rate * (.5 if p == 'Hey!' else .02 if name.startswith('emt-num-sys') else .3 if emt else .8 if p.endswith('?') else .22)), dtype=np.float32)]
    wav = OUT / 'tmp.wav'
    sf.write(wav, np.concatenate(parts), rate)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav), '-af', 'loudnorm=I=-17:TP=-2', '-ar', '24000', '-ac', '1', '-b:a', '48k', str(mp3)], check=True)
    wav.unlink()
    print(name, (sounds(spoken(' '.join(paragraphs), EMT_SPOKEN)) if emt else spoken(' '.join(paragraphs))) if len(sys.argv) > 2 else '')
for f in OUT.glob('*.mp3'):
    if f.stem not in texts: f.unlink()
index.write_text(json.dumps(texts, indent=1, ensure_ascii=False) + '\n')
