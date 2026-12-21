import math, struct, wave, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'audio.wav')
SR = 48000
DUR = 30.0
N = int(SR * DUR)

# Subtle editorial chord progression (A minor -> F -> C -> G)
chords = [
    (0.0,  7.5,  [110.0, 164.81, 220.0, 261.63]),
    (7.5,  15.0, [87.31, 130.81, 174.61, 220.0]),
    (15.0, 22.5, [130.81, 196.0, 261.63, 329.63]),
    (22.5, 30.0, [98.0,  146.83, 196.0, 246.94]),
]

# Scene transition markers (seconds)
transitions = [4.5, 10.0, 15.5, 21.0, 26.0]

samples = []
for i in range(N):
    t = i / SR
    val = 0.0

    # Master fade in/out
    env_master = min(1.0, t / 1.2) * min(1.0, (DUR - t) / 1.8)

    # Warm ambient pad
    for s, e, freqs in chords:
        if s - 1.0 <= t <= e + 1.0:
            w = 1.0
            if t < s + 1.0:
                w = max(0.0, (t - (s - 1.0)) / 2.0)
            elif t > e - 1.0:
                w = max(0.0, ((e + 1.0) - t) / 2.0)
            w = w * w * (3 - 2 * w)
            pad = sum(math.sin(2 * math.pi * f * t + (idx * 0.4)) for idx, f in enumerate(freqs)) / len(freqs)
            # Gentle pulse
            lfo = 0.85 + 0.15 * math.sin(2 * math.pi * 0.5 * t)
            val += pad * w * lfo * 0.16

    # Subtle rhythmic editorial tick (every 0.5s)
    beat_phase = t % 0.5
    if beat_phase < 0.06:
        tick = math.sin(2 * math.pi * 880 * beat_phase) * math.exp(-beat_phase * 70)
        val += tick * 0.025

    # Soft scene transition chimes
    for tr in transitions:
        dt = t - tr
        if 0.0 <= dt < 0.7:
            chime = (
                math.sin(2 * math.pi * 523.25 * dt) * 0.5 +
                math.sin(2 * math.pi * 783.99 * dt) * 0.3
            ) * math.exp(-dt * 5.2)
            val += chime * 0.09

    # Soft limiter & int16 conversion
    s_val = max(-0.95, min(0.95, val * env_master))
    samples.append(struct.pack('<h', int(s_val * 32767)))

with wave.open(OUT, 'wb') as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(b''.join(samples))

print(f'Generated {OUT} ({DUR}s)')
