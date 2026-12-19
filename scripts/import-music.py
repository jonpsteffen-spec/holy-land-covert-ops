"""Prepares music downloads (from Suno or anywhere) for the game, in assets/music/.

Usage: python3 scripts/import-music.py <audio files or folders>

Each file must be named after its track in docs/suno-brief.md (mus_stealth.mp3, sting_victory.wav...);
anything else is skipped with a warning. Each one is converted with ffmpeg to MP3 at 112 kbit/s,
loudness-matched (about -16 LUFS for music, -13 for stings, so no track jumps out) and trimmed of
silence at the start. The build copies assets/music/ to dist/music/, beside index.html.
"""
import re, subprocess, sys
from pathlib import Path

NAME = re.compile(r'^(mus_[a-z0-9_]+|sting_[a-z0-9_]+)$')
AUDIO = {'.mp3', '.wav', '.m4a', '.aac', '.flac', '.ogg'}

def files(args):
    for a in map(Path, args):
        if a.is_dir(): yield from (f for f in sorted(a.rglob('*')) if f.suffix.lower() in AUDIO)
        elif a.suffix.lower() in AUDIO: yield a

def main(args):
    out = Path(__file__).resolve().parent.parent / 'assets' / 'music'; out.mkdir(parents=True, exist_ok=True); n = 0
    for f in files(args):
        name = f.stem.lower().replace('-', '_').replace(' ', '_')
        if not NAME.match(name): print('skipped (name it after its track, e.g. mus_stealth):', f.name); continue
        lufs = -13 if name.startswith('sting_') else -16
        af = f'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I={lufs}:TP=-1.5:LRA=11'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(f), '-af', af, '-ar', '44100', '-ac', '2', '-b:a', '112k', str(out / f'{name}.mp3')], check=True)
        print('imported', name, f'({(out / f"{name}.mp3").stat().st_size // 1024} KB)'); n += 1
    print(f'{n} tracks in {out}')

if __name__ == '__main__':
    main(sys.argv[1:])
