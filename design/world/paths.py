# Where the camera walks. Each world has a list of poses: (name, position, looks at, lens in mm, cue).
# Names without a leading "." are places to rest; the page's text sits beside them.
import math
from world import SCREENS, FIRST, GAP, LONG


def lerp(a, b, t): return a + (b - a) * t


def cat(p, t):
    """Catmull-Rom through a list of tuples; t counts poses."""
    n = len(p); i = max(0, min(n - 2, int(t))); u = t - i; a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(n - 1, i + 2)]
    return tuple(.5 * (2 * q1 + (q2 - q0) * u + (2 * q0 - 5 * q1 + 4 * q2 - q3) * u * u + (3 * q1 - q0 - 3 * q2 + q3) * u ** 3) for q0, q1, q2, q3 in zip(a, b, c, d))


def hall_poses(tall):
    lens = 50 if tall else 24; walk = 30 if tall else 24
    out = [('.enter', (0, -10.5, 1.7), (.1, 40, 3.0), 30, None) if tall else ('.enter', (0, -10.5, 1.7), (.2, 40, 3.3), 22, None)]
    for i, pic in enumerate(SCREENS):
        s = 1 if i % 2 == 0 else -1; y = FIRST + i * GAP; far = 9.6 if tall else 9.0; f = math.radians(38)
        pos = (s * 4.45 - s * far * math.sin(f), y - far * math.cos(f), 1.7); a = math.radians(38 if tall else 22.5) * s
        if i: out.append(('.pass', (s * .45, y - 12.2, 1.7), (s * 2.2, y + 3, 2.6), walk, None))
        out.append((pic, pos, (pos[0] + 10 * math.sin(a), pos[1] + 10 * math.cos(a), 1.35 if tall else 2.72), lens, None))
    y = FIRST + 4 * GAP
    return out + [('.pass', (-.35, y + 1.2, 1.7), (-.2, y + 16, 2.7), walk, None), ('more', (0, 70.0, 1.7), (.1, 84, 2.75), 32 if tall else 24, None), ('.door', (0, 85.6, 1.7), (0, 95, 1.95), walk, None)]


A_MID = 4.58
WIDE = {
    'dusk': [('hero', (-12.4, -20.5, 1.72), (2.4, 2, 5.5), 21, None), ('.a', (-12.15, -15.0, 1.70), (-2.0, .5, 4.6), 21, None),
             ('.b', (-11.0, -9.6, 1.68), (-8.4, -2.0, 2.7), 22, None), ('.c', (-10.32, -5.6, 1.66), (-10.1, -1, 1.85), 22, None), ('.door', (-10.2, -1.75, 1.66), (-10.2, 3, 1.72), 22, None)],
    'gate': [('.out', (A_MID, -17.5, 1.7), (A_MID, 6, 4.4), 23, 0), ('.near', (5.6, -8.6, 1.65), (6.0, 4, 3.0), 25, 0), ('about', (8.35, -1.75, 1.58), (9.35, 3.6, 2.02), 28, 0), ('record', (9.9, -7.4, 1.6), (11.9, 6, 3.6), 26, .05),
             ('boats', (7.0, -18.5, 1.8), (5.4, 5, 4.0), 24, .42), ('contact', (A_MID, -36, 2.3), (A_MID, 6, 7.4), 24, .78), ('end', (A_MID, -44, 5.2), (A_MID, 6, 9.6), 24, .86)],
}
TALL = {
    'dusk': [('hero', (-16.9, -18.6, 1.72), (-4.4, 1, 5.0), 37, None), ('.a', (-14.4, -14.0, 1.70), (-7.4, -1, 3.9), 34, None),
             ('.b', (-11.5, -9.4, 1.68), (-9.4, -2.0, 2.3), 33, None), ('.c', (-10.35, -5.6, 1.66), (-10.15, -1, 1.8), 32, None), ('.door', (-10.2, -1.75, 1.66), (-10.2, 3, 1.70), 30, None)],
    'gate': [('.out', (A_MID, -21, 1.7), (A_MID, 6, 4.0), 32, 0), ('.near', (5.9, -9.4, 1.65), (6.3, 4, 2.2), 36, 0), ('about', (7.72, -1.25, 1.55), (7.72, 3.06, -.02), 52, 0), ('record', (9.6, -8.2, 1.6), (11.2, 6, 2.8), 36, .05),
             ('boats', (7.0, -20, 1.8), (5.2, 5, 3.2), 34, .42), ('contact', (A_MID, -47, 2.3), (A_MID, 6, 3.4), 33, .78), ('end', (A_MID, -55, 5.2), (A_MID, 6, 4.6), 33, .86)],
}


def arrival(tall):
    """A straight line in over open water, ending exactly where the first page begins."""
    name, at, aim, lens, _ = (TALL if tall else WIDE)['dusk'][0]; dx, dy = aim[0] - at[0], aim[1] - at[1]; n = math.hypot(dx, dy); d = (dx / n, dy / n)
    def back(m, z, look, f): p = (at[0] - d[0] * m, at[1] - d[1] * m, z); return p, (p[0] + d[0] * n, p[1] + d[1] * n, z + look), f, None
    return [('far', *back(58, 1.35, .55, lens * 1.12)), ('.in', *back(26, 1.45, 1.4, lens * 1.06)), ('there', at, aim, lens, None)]


def poses(world, tall=False): return hall_poses(tall) if world == 'hall' else arrival(tall) if world == 'arrive' else (TALL if tall else WIDE)[world]


class Path:
    def __init__(self, world, tall=False):
        self.p = poses(world, tall); self.world = world; self.names = {q[0]: i for i, q in enumerate(self.p) if q[0][0] != '.'}

    def at(self, t):
        """(position, looks at, lens, cue) anywhere on the way."""
        pos, aim = (cat([q[k] for q in self.p], t) for k in (1, 2)); i = min(len(self.p) - 2, int(t)); u = t - i
        cue = None if self.p[i][4] is None else lerp(self.p[i][4], self.p[i + 1][4], u)
        return pos, aim, lerp(self.p[i][3], self.p[i + 1][3], u * u * (3 - 2 * u)), cue

    def keys(self, step=1.35, turn=9.0, cue_step=.08):
        """Close enough together that neighbours share almost everything they see. Every resting place is one."""
        def far(a, b):
            va, vb = ([q - r for q, r in zip(x[1], x[0])] for x in (a, b))
            ang = math.degrees(math.acos(max(-1, min(1, sum(p * q for p, q in zip(va, vb)) / math.hypot(*va) / math.hypot(*vb)))))
            return max(math.dist(a[0], b[0]) / step, ang / turn, abs((a[3] or 0) - (b[3] or 0)) / cue_step)
        if self.world == 'arrive': step = 5.0          # nothing near us but water
        out = [0.0]
        for i in range(len(self.p) - 1):
            fine = [self.at(i + k / 200) for k in range(201)]; acc = [0]
            for q, r in zip(fine, fine[1:]): acc.append(acc[-1] + far(q, r))
            m = 2 * max(1, math.ceil(acc[-1] / 2 - 1e-6))          # always even: the first pass is every second one
            for j in range(1, m + 1): out.append(i + next(x for x in range(201) if acc[x] >= acc[-1] * j / m - 1e-9) / 200)
        return out


def lit(y_now):
    """Which screens are awake, by how far down the hall we are: all of them at the entrance, then one at a time."""
    out = {}
    for i, pic in enumerate(SCREENS):
        d = y_now - (FIRST + i * GAP - 7.1); up = min(1, max(0, (d + 9.5) / 5)); down = 1 - min(1, max(0, (d - 5) / 5))
        out[pic] = max(up * down, min(1, max(0, (-2.5 - y_now) / 4)))
    out.update({k: min(1, max(0, (y_now - 58) / 7)) for k in ('web', 'decor', 'amore', 'studio')})
    return out
