"""
Nhạc nền video giới thiệu vngoweb — tự tổng hợp 100% bằng numpy (không dùng sample,
không vướng bản quyền). Phong cách: hộp nhạc + ukulele + bass pizzicato, vui tươi nhẹ nhàng.

  python music.py            -> assets/music.wav (44.1 kHz stereo)

Nhịp 96 BPM, 4/4 → 1 ô nhịp = 2,5 s; 26 ô nhịp = 65 s, khớp đúng mốc chuyển cảnh
trong index.html (mọi cảnh đều bắt đầu ở bội số của 2,5 s).
"""
import wave
import numpy as np

SR = 44100
BPM = 96
BEAT = 60 / BPM            # 0.625 s
BAR = BEAT * 4             # 2.5 s
EIGHTH = BEAT / 2
BARS = 26
DUR = BARS * BAR + 0.0     # 65 s
N = int(DUR * SR)
rng = np.random.default_rng(7)

L = np.zeros(N)
R = np.zeros(N)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(sig, t0, gain=1.0, pan=0.0):
    """Cộng tín hiệu mono vào bus stereo tại thời điểm t0 (giây), pan -1..1."""
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    gl = np.cos((pan + 1) * np.pi / 4) * gain
    gr = np.sin((pan + 1) * np.pi / 4) * gain
    L[i:i + len(sig)] += sig * gl
    R[i:i + len(sig)] += sig * gr


def tt(sec):
    return np.arange(int(sec * SR)) / SR


# ── Nhạc cụ ────────────────────────────────────────────────────────────────
def music_box(m, length=1.6, bright=1.0):
    """Hộp nhạc / celesta: FM chuông tắt nhanh + bội âm quãng 8."""
    t = tt(length)
    f = hz(m)
    idx = 1.2 * bright * np.exp(-t / 0.06)
    mod = np.sin(2 * np.pi * f * 4.0 * t) * idx
    car = np.sin(2 * np.pi * f * t + mod)
    oct_ = 0.22 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.25)
    env = np.exp(-t / 0.55) * np.minimum(1, t / 0.002)
    tail = np.minimum(1, (length - t) / 0.05)
    return (car + oct_) * env * tail


def glock(m, length=1.4):
    t = tt(length)
    f = hz(m)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.5)
         + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.12)
         + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.05))
    return s * np.minimum(1, t / 0.001) * np.minimum(1, (length - t) / 0.05)


def pluck(m, length=1.2, bright=0.5):
    """Karplus-Strong vector hoá theo từng chu kỳ — tiếng ukulele mộc."""
    f = hz(m)
    p = max(2, int(round(SR / f)))
    total = int(length * SR)
    y = np.zeros(total + p)
    burst = rng.uniform(-1, 1, p)
    # làm mềm xung kích (ít gắt hơn)
    k = max(2, int(8 * (1 - bright)) + 1)
    burst = np.convolve(burst, np.ones(k) / k, mode='same')
    y[:p] = burst
    decay = 0.996
    for s in range(p, total + p, p):
        prev = y[s - p:s]
        nxt = np.empty_like(prev)
        nxt[:-1] = 0.5 * (prev[:-1] + prev[1:])
        nxt[-1] = 0.5 * (prev[-1] + prev[0])
        e = min(s + p, total + p)
        y[s:e] = (decay * nxt)[: e - s]
    out = y[:total]
    t = np.arange(total) / SR
    out *= np.minimum(1, (length - t) / 0.08)
    return out / (np.max(np.abs(out)) + 1e-9)


def pad_note(m, length):
    t = tt(length)
    f = hz(m)
    s = (np.sin(2 * np.pi * f * t) + np.sin(2 * np.pi * f * 1.004 * t + 1.3)
         + 0.25 * np.sin(2 * np.pi * f * 2 * t))
    att, rel = 0.5, 0.8
    env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (length - t) / rel))
    return s * env * 0.33


def bass(m, length=0.55):
    t = tt(length)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.08)
    env = np.minimum(1, t / 0.006) * np.exp(-t / 0.28)
    return s * env * np.minimum(1, (length - t) / 0.03)


def kick():
    t = tt(0.3)
    f = 48 + 70 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.11)


def snap():
    t = tt(0.16)
    n = rng.uniform(-1, 1, len(t))
    # band-pass thô: hiệu 2 trung bình trượt
    a = np.convolve(n, np.ones(3) / 3, mode='same') - np.convolve(n, np.ones(14) / 14, mode='same')
    return a * np.exp(-t / 0.035) * 2.2


def shaker():
    t = tt(0.09)
    n = rng.uniform(-1, 1, len(t))
    hp = n - np.convolve(n, np.ones(6) / 6, mode='same')
    env = np.minimum(1, t / 0.012) * np.exp(-t / 0.025)
    return hp * env


# ── Hoà âm ─────────────────────────────────────────────────────────────────
CH = {
    'F':  {'pad': [53, 57, 60], 'uke': [60, 65, 69, 72], 'bass': 41, 'arp': [65, 69, 72, 77]},
    'C':  {'pad': [52, 55, 60], 'uke': [60, 64, 67, 72], 'bass': 48, 'arp': [64, 67, 72, 76]},
    'Dm': {'pad': [50, 53, 57], 'uke': [62, 65, 69, 74], 'bass': 50, 'arp': [62, 65, 69, 74]},
    'Bb': {'pad': [50, 53, 58], 'uke': [62, 65, 70, 74], 'bass': 46, 'arp': [62, 65, 70, 74]},
    'Am': {'pad': [48, 52, 57], 'uke': [60, 64, 69, 72], 'bass': 45, 'arp': [64, 69, 72, 76]},
}
PROG = (['F', 'C']                                   # 0-1   intro
        + ['F', 'C', 'Dm', 'Bb'] * 2                  # 2-9   phần A
        + ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'F', 'F']  # 10-17 phần B
        + ['F', 'C', 'Dm', 'Bb']                      # 18-21 điệp khúc
        + ['Bb', 'C', 'F', 'F'])                      # 22-25 kết
assert len(PROG) == BARS

# Giai điệu: (vị trí móc đơn, độ dài móc đơn, midi)
MEL_A = [
    [(0, 1, 69), (1, 1, 72), (2, 2, 77), (4, 1, 76), (5, 1, 77), (6, 2, 81)],
    [(0, 2, 79), (2, 1, 76), (3, 1, 72), (4, 3, 76), (7, 1, 74)],
    [(0, 1, 74), (1, 1, 77), (2, 2, 81), (4, 1, 79), (5, 1, 77), (6, 2, 74)],
    [(0, 2, 77), (2, 1, 74), (3, 1, 72), (4, 4, 72)],
    [(0, 1, 69), (1, 1, 72), (2, 2, 77), (4, 1, 76), (5, 1, 77), (6, 2, 81)],
    [(0, 2, 79), (2, 1, 81), (3, 1, 79), (4, 2, 76), (6, 2, 72)],
    [(0, 1, 74), (1, 1, 77), (2, 1, 81), (3, 1, 84), (4, 2, 81), (6, 2, 77)],
    [(0, 3, 79), (3, 1, 77), (4, 4, 77)],
]
MEL_B = [
    [(0, 1, 74), (1, 1, 77), (2, 1, 74), (3, 1, 77), (4, 2, 82), (6, 2, 81)],
    [(0, 2, 79), (2, 2, 76), (4, 2, 72), (6, 2, 79)],
    [(0, 1, 76), (1, 1, 81), (2, 2, 84), (4, 1, 81), (5, 1, 79), (6, 2, 76)],
    [(0, 3, 77), (3, 1, 76), (4, 4, 74)],
    [(0, 1, 77), (1, 1, 82), (2, 2, 81), (4, 1, 79), (5, 1, 77), (6, 2, 74)],
    [(0, 2, 76), (2, 1, 79), (3, 1, 84), (4, 4, 79)],
    [(0, 1, 81), (1, 1, 79), (2, 1, 77), (3, 1, 79), (4, 4, 81)],
    [(0, 2, 77), (2, 2, 72), (4, 4, 77)],
]
MELODY = {}
for i, bar in enumerate(MEL_A):
    MELODY[2 + i] = bar
for i, bar in enumerate(MEL_B):
    MELODY[10 + i] = bar
for i, bar in enumerate(MEL_A[:4]):
    MELODY[18 + i] = bar
MELODY[22] = MEL_B[4]
MELODY[23] = MEL_B[5]
MELODY[24] = [(0, 8, 77)]

STRUM = [(0, 1.0, 'D'), (2, 0.65, 'D'), (3, 0.45, 'U'), (5, 0.45, 'U'), (6, 0.65, 'D'), (7, 0.4, 'U')]


def swing(e):
    """Móc đơn hơi swing cho cảm giác nhún nhảy."""
    return e * EIGHTH + (0.045 if e % 2 == 1 else 0.0)


for b, name in enumerate(PROG):
    t0 = b * BAR
    ch = CH[name]
    last = b == BARS - 1

    # Pad: suốt bài, nhỏ, rộng
    if b < BARS - 1:
        for j, m in enumerate(ch['pad']):
            add(pad_note(m, BAR + 0.6), t0, 0.07, pan=(-0.5 if j % 2 else 0.5))

    # Intro: hộp nhạc rải hợp âm
    if b < 2 or b == 24:
        arp = ch['arp'] + ch['arp'][::-1]
        for e in range(8):
            add(music_box(arp[e], 1.4), t0 + swing(e), 0.15 if b < 2 else 0.1, pan=0.15)

    # Ukulele + bass + bộ gõ: từ ô 2 đến ô 23
    if 2 <= b < 24:
        for e, vel, d in STRUM:
            notes = ch['uke'] if d == 'D' else ch['uke'][::-1]
            for k, m in enumerate(notes):
                add(pluck(m, 0.9, bright=0.45), t0 + swing(e) + k * 0.011, 0.11 * vel, pan=-0.35)
        # bass nhún: phách 1, móc "và" của phách 2, phách 3
        root = ch['bass']
        for pos, m in [(0, root), (3, root), (4, root + 7), (7, root + 12)]:
            add(bass(m, 0.5), t0 + swing(pos), 0.30)
        # bộ gõ nhẹ
        add(kick(), t0, 0.32)
        add(kick(), t0 + 2 * BEAT, 0.24)
        if b >= 6:
            add(snap(), t0 + BEAT, 0.10, pan=0.1)
            add(snap(), t0 + 3 * BEAT, 0.10, pan=0.1)
        for e in range(8):
            add(shaker(), t0 + swing(e), 0.032 if e % 2 else 0.018, pan=0.45)

    # Giai điệu hộp nhạc
    if b in MELODY:
        for e, ln, m in MELODY[b]:
            add(music_box(m, max(0.6, ln * EIGHTH + 0.9)), t0 + swing(e), 0.26, pan=0.05)
            # điệp khúc + phần B: chuông glock nhân đôi quãng 8 rất nhỏ
            if 10 <= b < 22:
                add(glock(m + 12, 1.0), t0 + swing(e), 0.045, pan=0.4)

    # Phần B: glock rải hợp âm phách lẻ
    if 10 <= b < 18:
        for e in (1, 3, 5, 7):
            add(glock(ch['arp'][(e // 2) % 4] + 12, 0.8), t0 + swing(e), 0.035, pan=0.55)

    # Ô cuối: hợp âm F ngân dài
    if last:
        for k, m in enumerate([53, 57, 60, 65, 69, 72, 77]):
            add(music_box(m, 3.0), t0 + 0.08 * k, 0.12, pan=(k / 6 - 0.5))
        for m in CH['F']['pad']:
            add(pad_note(m, 2.4), t0, 0.06)

# Tiếng "lấp lánh" khi chuyển cảnh — vuốt hộp nhạc ngũ cung lên
SCENES = [5, 15, 22.5, 30, 35, 40, 47.5, 55]
GLISS = [72, 74, 77, 79, 81, 84, 86, 89]
for s in SCENES:
    for k, m in enumerate(GLISS):
        add(glock(m, 0.9), s - 0.28 + k * 0.035, 0.03 + 0.004 * k, pan=-0.6 + k * 0.17)

# ── Reverb (IR tổng hợp, stereo) ───────────────────────────────────────────
def ir(seed):
    r = np.random.default_rng(seed)
    t = np.arange(int(2.0 * SR)) / SR
    n = r.uniform(-1, 1, len(t)) * np.exp(-t / 0.42)
    n = np.convolve(n, np.ones(5) / 5, mode='same')
    n[: int(0.012 * SR)] = 0
    return n / np.sqrt(np.sum(n ** 2))


def conv(x, h):
    n = len(x) + len(h) - 1
    nfft = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(h, nfft), nfft)[:len(x)]
    return y


wetL = conv(L, ir(1))
wetR = conv(R, ir(2))
L2 = L + 0.32 * wetL
R2 = R + 0.32 * wetR

# Fade in/out + giới hạn mềm
t = np.arange(N) / SR
fade = np.minimum(1, t / 0.25) * np.minimum(1, np.maximum(0, (DUR - t) / 2.2))
L2 *= fade
R2 *= fade
peak = max(np.max(np.abs(L2)), np.max(np.abs(R2)))
L2 = np.tanh(L2 / peak * 1.15) / np.tanh(1.15) * 0.89
R2 = np.tanh(R2 / peak * 1.15) / np.tanh(1.15) * 0.89

out = np.stack([L2, R2], axis=1)
pcm = (np.clip(out, -1, 1) * 32767).astype('<i2')
with wave.open('assets/music.wav', 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
rms = np.sqrt(np.mean(out ** 2))
print(f'music.wav  {DUR:.1f}s  rms={20*np.log10(rms):.1f} dBFS')
