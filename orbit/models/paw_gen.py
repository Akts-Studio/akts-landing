"""Generate Sculta-Pipe 3D sculpted 3-fingered fox-explorer hand (paw.glb).
Sculta coordinates (Z-up):
  +Y = forward (becomes -Z forward in glTF/WebXR controller space)
  +Z = up / thumb side (becomes +Y up in glTF/WebXR controller space)
  -X = inward palm side (becomes -X inward for right hand in glTF/WebXR)
"""
import math
import pathlib

hide = ".28,.125,.067"
russet = ".77,.29,.079"
ivory = ".99,.81,.53"
gold = ".96,.63,.24"
bronze = ".61,.29,.10"
sea = ".08,.53,.53"


def oval(rx, rz, cx=0.0, cz=0.0, n=14, pinch=0.0):
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        c, s = math.cos(a), math.sin(a)
        # Subtle organic pinch on palm side (-X) so it looks sculpted, not a tube
        x = cx + rx * c * (1.0 - pinch * max(0.0, -c))
        z = cz + rz * s
        pts.append((round(x, 5), round(z, 5)))
    return pts


def loft_y(stations):
    """Loft along +Y by lofting along Z then rotating -90 deg around X (Z -> +Y, Y -> -Z)."""
    parts = []
    for y, pts in stations:
        # In local Z-loft before rot(-90,0,0): local (x, -z, y) -> world (x, y, z)
        ring = [(round(x, 5), round(-z, 5)) for x, z in pts]
        parts.append(f"({round(y, 5)},[{','.join(f'({a},{b})' for a, b in ring)}])")
    return f"loft([{','.join(parts)}]) | rot(-90,0,0)"


def finger_part(name, y0, length, rx0, rz0, rx1, rz1, z_center, x_center, col, tip_round=False):
    st = [
        (y0, oval(rx0 * 0.92, rz0 * 0.92, x_center, z_center, n=12)),
        (y0 + length * 0.18, oval(rx0, rz0, x_center, z_center, n=12)),
        (y0 + length * 0.65, oval((rx0 + rx1) * 0.5, (rz0 + rz1) * 0.5, x_center - 0.0008, z_center, n=12)),
        (y0 + length * (0.86 if tip_round else 1.0), oval(rx1, rz1, x_center - 0.0014, z_center, n=12)),
    ]
    if tip_round:
        st.append((y0 + length, oval(rx1 * 0.42, rz1 * 0.42, x_center - 0.0018, z_center, n=12)))
    return f"{name} = {loft_y(st)} | smooth(angle=55) | color({col})"


lines = []

# 1. Sculpted cloth sleeve cuff (team-colored dynamically in world.js)
sleeve_st = [
    (-0.105, oval(0.032, 0.036, 0.0, 0.0, n=14)),
    (-0.088, oval(0.035, 0.039, 0.0, 0.0, n=14)),
    (-0.068, oval(0.033, 0.037, 0.0, 0.0, n=14)),
]
lines.append(f"sleeve = {loft_y(sleeve_st)} | smooth(angle=55) | color({sea})")

# 2. Explorer leather bracer with flared silhouette + brass rims + diamond studs
bracer_st = [
    (-0.072, oval(0.036, 0.041, 0.0, 0.0, n=16)),
    (-0.056, oval(0.034, 0.039, 0.0, 0.0, n=16)),
    (-0.036, oval(0.031, 0.037, 0.0, 0.0, n=16)),
    (-0.024, oval(0.033, 0.040, 0.0, 0.0, n=16)),
]
lines.append(f"bracer = {loft_y(bracer_st)} | smooth(angle=50) | color({hide})")
lines.append(
    f"rim0 = torus(0.037,0.0042) | scale(0.92,1.04,1) | rot(90,0,0) | move(0,-0.070,0) | smooth() | color({gold})"
)
lines.append(
    f"rim1 = torus(0.035,0.0042) | scale(0.90,1.06,1) | rot(90,0,0) | move(0,-0.025,0) | smooth() | color({gold})"
)
# Decorative brass studs on outer side of bracer
for idx, ang in enumerate([-55, 0, 55]):
    rad = math.radians(ang)
    sx = 0.034 * math.cos(rad)
    sz = 0.039 * math.sin(rad)
    lines.append(
        f"stud{idx} = box(0.006,0.011,0.011) | rot(45,0,0) | move({sx:.4f},-0.048,{sz:.4f}) | color({gold})"
    )

# 3. Anatomically sculpted fox-explorer palm (slender wrist -> curved cupped palm -> 3-knuckle ridge)
palm_st = [
    (-0.026, oval(0.024, 0.034, 0.0, 0.0, n=16)),
    (-0.008, oval(0.021, 0.038, 0.001, 0.002, n=16, pinch=0.14)),
    (0.016, oval(0.019, 0.043, 0.002, 0.003, n=16, pinch=0.22)),
    (0.036, oval(0.017, 0.042, 0.001, 0.002, n=16, pinch=0.18)),
    (0.046, oval(0.012, 0.035, 0.0, 0.001, n=16)),
]
lines.append(f"palm = {loft_y(palm_st)} | smooth(angle=55) | color({hide})")

# Soft sculpted cream inner paw pad tucked smoothly on the -X palm surface
pad_st = [
    (-0.004, oval(0.005, 0.019, -0.015, 0.0, n=12)),
    (0.014, oval(0.006, 0.027, -0.016, 0.001, n=12)),
    (0.032, oval(0.0045, 0.022, -0.015, 0.001, n=12)),
]
lines.append(f"pad = {loft_y(pad_st)} | smooth(angle=55) | color({ivory})")

# 4. Three sculpted articulated fox fingers (Index=f0 top, Middle=f1 mid, Ring=f2 bottom)
# Each has proximal (f*a) and distal (f*b) segments in russet fox fur + ivory tips
finger_specs = [
    # (idx, z_pos, len_a, len_b, r_base)
    (0, 0.025, 0.034, 0.028, 0.0102),   # Index
    (1, 0.001, 0.039, 0.031, 0.0108),   # Middle (longest)
    (2, -0.023, 0.032, 0.026, 0.0098),  # Ring/Pinky
]
for idx, zp, la, lb, rb in finger_specs:
    y_knuckle = 0.041
    lines.append(
        finger_part(f"f{idx}a", y_knuckle, la, rb, rb * 1.05, rb * 0.88, rb * 0.92, zp, 0.0, russet, tip_round=False)
    )
    lines.append(
        finger_part(f"f{idx}b", y_knuckle + la - 0.003, lb, rb * 0.88, rb * 0.92, rb * 0.72, rb * 0.76, zp, -0.001, ivory, tip_round=True)
    )

# 5. Sculpted articulated thumb emerging organically at an upward-forward angle from the glove palm
thA_st = [
    (-0.004, oval(0.013, 0.014, -0.006, 0.028, n=12)),
    (0.008, oval(0.0115, 0.012, -0.009, 0.038, n=12)),
    (0.024, oval(0.0102, 0.0106, -0.011, 0.046, n=12)),
    (0.034, oval(0.0096, 0.010, -0.012, 0.049, n=12)),
]
lines.append(f"thA = {loft_y(thA_st)} | smooth(angle=55) | color({russet})")
thB_st = [
    (0.031, oval(0.0094, 0.0098, -0.012, 0.049, n=12)),
    (0.042, oval(0.0088, 0.0092, -0.013, 0.052, n=12)),
    (0.053, oval(0.0074, 0.0078, -0.014, 0.054, n=12)),
    (0.059, oval(0.0036, 0.0038, -0.0145, 0.0545, n=12)),
]
lines.append(f"thB = {loft_y(thB_st)} | smooth(angle=55) | color({ivory})")

out_path = pathlib.Path(__file__).with_name("paw.pipe")
out_path.write_text("\n".join(lines) + "\n")
print(f"Wrote {out_path} ({len(lines)} parts)")
