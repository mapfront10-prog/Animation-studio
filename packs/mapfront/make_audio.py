#!/usr/bin/env python3
"""Synthesizes the Map Front sound set: Scout's four state sounds, a pop, a chart whir,
and a soft music bed. Writes public/sfx/mf_*.wav and public/music/mapfront-bed.mp3.
usage: python3 packs/mapfront/make_audio.py   (needs numpy and ffmpeg)"""
import numpy as np, wave, subprocess, os
SR = 44100
os.makedirs('public/sfx', exist_ok=True); os.makedirs('public/music', exist_ok=True)

def save(name, x):
    x = np.clip(x / (np.max(np.abs(x)) + 1e-9) * 0.8, -1, 1)
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def tone(f, d, shape='sine', a=0.004, r=0.06):
    t = np.arange(int(d * SR)) / SR
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape) if np.ndim(f) else np.full(t.shape, f)) / SR
    y = np.sin(ph) if shape == 'sine' else (2 / np.pi) * np.arcsin(np.sin(ph))
    env = np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
    return y * np.clip(env, 0, 1)

def gap(d): return np.zeros(int(d * SR))

# Scout: patrol = short double beep, watch = falling two-tone, alert = fast triple, zoom = rising whir
save('public/sfx/mf_patrol.wav', np.concatenate([tone(1320, .07, 'tri'), gap(.05), tone(1320, .07, 'tri')]))
save('public/sfx/mf_watch.wav', np.concatenate([tone(990, .14, 'tri'), tone(740, .2, 'tri')]))
save('public/sfx/mf_alert.wav', np.concatenate([tone(1760, .055, 'tri'), gap(.03), tone(1760, .055, 'tri'), gap(.03), tone(1760, .055, 'tri')]))
t = np.arange(int(.5 * SR)) / SR
save('public/sfx/mf_zoom.wav', tone(np.linspace(380, 1500, len(t)), .5, 'sine', .02, .1) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t)))
# pop for labels and pins
t = np.arange(int(.12 * SR)) / SR
save('public/sfx/mf_pop.wav', np.sin(2 * np.pi * np.cumsum(np.linspace(900, 300, len(t))) / SR) * np.exp(-t * 32))
# soft rising whir while a chart draws
t = np.arange(int(1.4 * SR)) / SR
noise = np.random.default_rng(3).normal(size=len(t))
kern = np.ones(40) / 40
save('public/sfx/mf_draw.wav', np.convolve(noise, kern, 'same') * np.sin(np.pi * t / 1.4) ** 2 * 0.6 + tone(np.linspace(220, 440, len(t)), 1.4, 'sine', .3, .4) * 0.25)

# music bed: 84 bpm, warm pads + a soft pluck arpeggio, 8 bars looped (about 23 s)
bpm = 84; beat = 60 / bpm; bars = 8; L = int(bars * 4 * beat * SR)
mix = np.zeros(L)
n = lambda m: 440 * 2 ** ((m - 69) / 12)
prog = [[48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 53]] * 2  # Cmaj7 Am7 Fmaj7 G7
for b, ch in enumerate(prog):
    s = int(b * 4 * beat * SR); d = 4 * beat
    for m in ch:
        p = tone(n(m + 12), d, 'sine', .4, .8) * 0.10 + tone(n(m + 12) * 1.003, d, 'sine', .4, .8) * 0.06
        mix[s:s + len(p)] += p[:L - s]
    bass = tone(n(ch[0] - 12), d * .95, 'sine', .02, .5) * 0.22
    mix[s:s + len(bass)] += bass[:L - s]
    arp = [ch[0] + 24, ch[2] + 12, ch[1] + 24, ch[3] + 12, ch[2] + 24, ch[1] + 12, ch[3] + 24, ch[2] + 12]
    for i, m in enumerate(arp):
        st = s + int(i * beat / 2 * SR)
        tt = np.arange(int(.45 * SR)) / SR
        pl = (np.sin(2 * np.pi * n(m) * tt) + .3 * np.sin(4 * np.pi * n(m) * tt)) * np.exp(-tt * 9) * 0.09
        mix[st:st + len(pl)] += pl[:L - st]
    # soft shaker on the off-beats
    for i in range(8):
        st = s + int((i + .5) * beat / 2 * SR); tt = np.arange(int(.05 * SR)) / SR
        sh = np.random.default_rng(b * 10 + i).normal(size=len(tt)) * np.exp(-tt * 80) * 0.015
        mix[st:st + len(sh)] += sh[:L - st]
save('public/music/mapfront-bed.wav', mix)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'public/music/mapfront-bed.wav', '-b:a', '128k', 'public/music/mapfront-bed.mp3'], check=True)
os.remove('public/music/mapfront-bed.wav')
print('made Map Front sounds and music bed')
