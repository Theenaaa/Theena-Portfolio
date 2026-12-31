"""3D cricket set, player rig, lighting, shadows, shots and camera paths.

The match uses metres, with positive Y pointing up. The striker is at the
positive Z end. Times passed to walk() and play() are seconds into a clip.
"""

from math import *
import moderngl as gl, numpy as np, os, sys, random, time, subprocess as sp
from functools import lru_cache

rand = random.Random(21)
r = rand.random
pick = rand.choice
v = lambda *a: np.array(a, dtype="f")
norm = lambda a: a / max(np.linalg.norm(a), 1e-8)
mix = lambda a, b, t: a + (b - a) * t
clip = lambda t: min(1, max(0, t))
smooth = lambda t: clip(t) ** 2 * (3 - 2 * clip(t))


def curve(t, pts):
    i = 0
    while i < len(pts) - 2 and t > pts[i + 1][0]:
        i += 1
    a, b = pts[i], pts[i + 1]
    return mix(v(*a[1:]), v(*b[1:]), clip((t - a[0]) / (b[0] - a[0])))


def ortho(x, y, z):
    return v((1 / x, 0, 0, 0), (0, 1 / y, 0, 0), (0, 0, -1 / z, 0), (0, 0, 0, 1))


def perspect(f, near=0.024, far=350):
    s = 1 / tan(f * pi / 360)
    return v(
        (s * H / W, 0, 0, 0),
        (0, s, 0, 0),
        (0, 0, -(far + near) / (far - near), -2 * far * near / (far - near)),
        (0, 0, -1, 0),
    )


U, X, Z = v(0, 1, 0), v(1, 0, 0), v(0, 0, 1)


def cross(a, b):
    return v(
        a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]
    )


def look(pos, to):
    b = norm(pos - to)
    x = norm(cross(U, b))
    y = cross(b, x)
    return v((*x, -x @ pos), (*y, -y @ pos), (*b, -b @ pos), (0, 0, 0, 1))


def ry(a):
    return v((cos(a), 0, sin(a)), (0, 1, 0), (-sin(a), 0, cos(a)))


def rx(a):
    return v((1, 0, 0), (0, cos(a), -sin(a)), (0, sin(a), cos(a)))


def rz(a):
    return v((cos(a), -sin(a), 0), (sin(a), cos(a), 0), (0, 0, 1))


I = ry(0)


def along(y, x=X):
    y = norm(y)
    z = norm(cross(x if abs(x @ y) < 0.975 else Z, y))
    return np.stack([cross(y, z), y, z], axis=1)


def mesh(kind):
    out = []

    def tri(a, b, c):
        n = norm(cross(b - a, c - a))
        for p in (a, b, c):
            out.append([*p, *n])

    if kind == "box":
        for axis in [X, U, Z]:
            for s in [-1, 1]:
                j = axis * s
                k = np.roll(axis, 1)
                l = np.roll(axis, 2) * s
                a, b, c, d = j - k - l, j + k - l, j + k + l, j - k + l
                tri(a, b, c)
                tri(a, c, d)
    else:
        n = {
            "orb": 14,
            "ball": 40,
            "low": 7,
            "cyl": 14,
            "cloth": 16,
            "round": 12,
            "log": 7,
            "hat": 22,
            "pill": 14,
            "pad": 10,
        }.get(kind, 12)
        prof = [(-1, 0), (-1, 1), (1, 1), (1, 0)]
        if kind in ("orb", "ball", "low", "hat"):
            m = {"orb": 9, "ball": 24, "low": 5, "hat": 9}[kind]
            prof = [
                (sin(a), cos(a))
                for a in np.linspace(-pi / 2 if kind != "hat" else -0.12, pi / 2, m)
            ]
            if kind == "hat":
                prof.insert(0, (-0.12, 0))
        if kind == "cloth":
            prof = [
                (-1, 0),
                (-0.97, 0.88),
                (-0.87, 1.04),
                (-0.81, 0.99),
                (-0.55, 0.985),
                (-0.50, 1.017),
                (-0.1, 0.97),
                (0.56, 1.04),
                (0.63, 1.07),
                (0.7, 1.02),
                (0.93, 0.93),
                (1, 0),
            ]
        if kind in ["pill", "pad"]:
            prof = [
                (-1, 0),
                (-0.98, 0.7),
                (-0.89, 0.95),
                (-0.70, 1),
                (0.72, 1),
                (0.93, 0.93),
                (0.99, 0.6),
                (1, 0),
            ]
        if kind == "round":
            prof = [(-1, 0), (-1, 0.95), (-0.9, 1), (0.9, 1), (1, 0.95), (1, 0)]

        def pt(i, y, w):
            a = (i + 0.5) * 2 * pi / n
            return v(cos(a) * w, y, sin(a) * w)

        for (h, a), (j, b) in zip(prof, prof[1:]):
            for i in range(n):
                p, q, l, m = pt(i, h, a), pt(i, j, b), pt(i + 1, j, b), pt(i + 1, h, a)
                if b > 0.0001:
                    tri(p, q, l)
                if a > 0.0001:
                    tri(l, m, p)
    return np.array(out, dtype="f")


W = int(os.getenv("W", "1280"))
H = int(W * 9 / 16)
# The headless EGL backend supports Linux rendering. Windows and macOS use
# the native backend by default. Set PAVILION_GL_BACKEND to force a backend.
backend = os.environ.get(
    "PAVILION_GL_BACKEND", "egl" if sys.platform.startswith("linux") else ""
)
ctx = gl.create_standalone_context(
    require=330, **({"backend": backend} if backend else {})
)
vs = """#version 330
in vec3 p,n,base,sx,sy,sz,col;
in float mat;
uniform mat4 vp;
out vec3 pos,N,color;
flat out int M;
void main(){pos=base+sx*p.x+sy*p.y+sz*p.z;
gl_Position=vp*vec4(pos,1.);
N=normalize(sx*n.x/max(dot(sx,sx),1.e-11)+sy*n.y/max(dot(sy,sy),1.e-11)+sz*n.z/max(dot(sz,sz),1.e-11));
color=col;M=int(mat);}
"""
fs = """#version 330
in vec3 pos,N,color;
flat in int M;
uniform vec3 eye,light;
uniform sampler2DShadow sh;
uniform sampler2D noiseT;
uniform mat4 shadowVP;
out vec4 frag;
float nr(vec2 p){return texture(noiseT,p/256.).r;}
void main(){
 vec3 a=color,d=pos-eye;
 vec3 L=normalize(d);
 float dist=length(d);
 float glow=max(dot(L,light),0.);
 float sun=glow*glow;sun*=sun;sun*=sun;sun*=sun;sun*=sun;sun*=sun;
 if(M==9){
 vec3 sky=mix(vec3(1.,.887,.669),vec3(.25,.578,.636),smoothstep(-.04,.58,L.y));
 vec2 uv=L.xz/max(.04,L.y+.023)*2.4;
 float cloud=nr(uv)*.54+nr(uv*2.6)*.27+nr(uv*5.)*.14+nr(uv*11.)*.05;
 sky=mix(sky,vec3(1.,.926,.8),smoothstep(-.015,.106,L.y)*smoothstep(.5,.76,cloud)*(.38+max(.0,.6-L.y)));
 frag=vec4(sky+vec3(1.,.72,.35)*(pow(glow,650.)*.48+sun*.24+.3*pow(glow,8.)),1.);return;
 }
 vec3 normal=normalize(N);
 if(M==1){
 float edge=length(pos.xz);
 if(edge>62.)a*=.68;
 else{
 float stripe=.935+.096*smoothstep(-.035,.035,sin(pos.x*.65));
 float speck=(nr(pos.xz*75.)-.5)*.26+(nr(pos.xz*14.)-.5)*.145+(nr(pos.xz*1.8)-.5)*.085;
 a=a*(stripe+speck)+vec3(.032,.024,.001)*sin(pos.z*.6);
 if(abs(pos.x)<1.53&&abs(pos.z)<12.3){
 float wear=smoothstep(.35,1.,nr(pos.xz*6.)*.65+nr(pos.xz*24.)*.35);
 a=mix(vec3(.86,.704,.459),vec3(.485,.30,.17),wear*smoothstep(3.,9.,abs(pos.z)))+speck;
 }
 if(abs(edge-55.)<.075)a=vec3(1.,.99,.88);
 }}
 if(M==2) a*=.95+.075*nr(pos.xz*vec2(140,2));
 float nl=dot(normal,light);
 vec4 q=shadowVP*vec4(pos+normal*.0035,1.);
 vec3 sc=q.xyz*.5+.5; sc.z-=.00006;
 float occ=1.;
 if(min(sc.x,sc.y)>.0&&max(sc.x,sc.y)<1.)occ=texture(sh,sc);
 float sky=normal.y*.5+.5;
 vec3 diffuse=vec3(.39,.415,.425)+sky*vec3(.26,.245,.225)+max(0.,nl)*occ*vec3(.67,.551,.34);
 float rim=pow(1.-abs(dot(L,normal)),3.)*max(.0,nl+.26);
 float spec=pow(max(.0,dot(normal,normalize(light-L))),M==3?46.:21.)*occ;
 vec3 outc=a*diffuse+(spec*(M==3?.5:.095)+rim*.32)*vec3(1.,.8,.5);
 if(M==1)outc*=1.11;
 if(M==4)outc*=.77;
 float fog=1.-exp(-max(dist-2.,0.)*.0049);
 outc=mix(outc,vec3(.87,.82,.675)+vec3(.23,.1,.03)*pow(glow,6.),fog);
 outc+=vec3(1.,.618,.233)*(.21*sun+.082*pow(glow,10.));
 frag=vec4(outc,1.);
}"""
prog = ctx.program(vertex_shader=vs, fragment_shader=fs)
depth = ctx.program(vertex_shader=vs, fragment_shader="#version 330\nvoid main(){}")
S = 2048
depthtex = ctx.depth_texture((S, S))
depthtex.repeat_x = depthtex.repeat_y = False
sbuf = ctx.framebuffer(depth_attachment=depthtex)
noise = ctx.texture(
    (256, 256),
    1,
    np.random.default_rng(1).integers(0, 255, (256, 256), dtype="u1").tobytes(),
)
multi = ctx.simple_framebuffer((W, H), components=3, samples=int(os.getenv("SS", 4)))
buf = ctx.simple_framebuffer((W, H), components=3)
sun = norm(v(0.76, 0.48, -0.65))
prog["light"].value = tuple(sun)
prog["sh"].value = 0
prog["noiseT"].value = 1
cached = {}


def add(key, t):
    name = t[0]
    data = t[1]
    if name not in cached:
        cached[name] = ctx.buffer(mesh(name).tobytes())
    ins = ctx.buffer(np.array(data, dtype="f").tobytes())
    return (
        ins,
        ctx.vertex_array(
            prog,
            [
                (cached[name], "3f 3f", "p", "n"),
                (ins, "3f 3f 3f 3f 3f 1f /i", "base", "sx", "sy", "sz", "col", "mat"),
            ],
        ),
        ctx.vertex_array(
            depth,
            [
                (cached[name], "3f 12x", "p"),
                (ins, "3f 3f 3f 3f 16x /i", "base", "sx", "sy", "sz"),
            ],
        ),
    )


@lru_cache(None)
def rgb(c):
    return tuple(int(c[i : i + 2], 16) / 255 for i in (0, 2, 4))


def obj(k, p, d, c, R=I, m=0):
    a, b, f = R.T
    objects.setdefault(k, []).append(
        [*p, *(a * d[0]), *(b * d[1]), *(f * d[2]), *rgb(c), m]
    )


def box(p, d, c, R=I, m=0):
    obj("box", p, d, c, R, m)


def egg(p, d, c, R=I, m=0):
    obj("orb", p, d, c, R, m)


def rod(a, b, w, c, k="cyl", x=X, ratio=1, m=0):
    ab = b - a
    obj(k, (a + b) * 0.5, (w, np.linalg.norm(ab) * 0.5, w * ratio), c, along(ab, x), m)


iv = "fff4dd"
white = "fffbee"
green = "0d463a"
pine = "102f2d"
gold = "cd943d"
red = "aa2f29"
wood = "6a3e29"
objects = {}


def stadium():
    box(v(0, -0.11, 0), (144, 0.11, 144), "578739", m=1)
    box(v(0, 0, 0), (172, 111, 172), white, m=9)
    for s in [-1, 1]:
        z = 10.06 * s
        for x in [-0.112, 0, 0.112]:
            rod(v(x, 0.001, z), v(x, 0.712, z), 0.019, "e5ab59")
            for h in [0.11, 0.39, 0.58, 0.69]:
                rod(v(x, h, z), v(x, h + 0.043, z), 0.0197, green)
        for x in [-0.056, 0.056]:
            rod(v(x - 0.055, 0.722, z), v(x + 0.055, 0.722, z), 0.014, "dcc28c")
        box(v(0, 0.003, z), (1.32, 0.002, 0.022), white)
        box(v(0, 0.003, z - 1.22 * s), (1.72, 0.003, 0.024), white)
        for x in [-1.32, 1.32]:
            box(v(x, 0.004, z), (0.024, 0.002, 1.22), white)
    for j in range(1, 40):
        R = ry(j * pi / 20)
        a, b, c = R.T

        def piece(x, y, z, w, h, d, col, K=I, m=0):
            box(a * x + b * y + c * (64 + z), (w, h, d), col, R @ K, m)

        piece(0, 0.51, -6, 4.56, 0.51, 0.072, green if j % 4 else "8d2924")
        piece(0, 1.02, -6, 4.57, 0.042, 0.078, iv)
        for i in range(-4, 5, 2):
            piece(i, 0.5, -6.09, 0.76, 0.028, 0.03, "d6aa59")
        if j == 0:
            continue
        if j in [6, 7, 8, 9, 12, 16, 23, 24, 31, 32, 35, 36]:
            for i in range(4):
                p = c * (64 + 8 * r()) + a * (r() * 9 - 4)
                obj(
                    "low",
                    p + U * 4,
                    (4 + r() * 4, 3 + r() * 5, 5),
                    pick(["174939", "49734a", "2c5b3c", "244c38"]),
                )
                if i % 2 == 0:
                    top = p + U * (10 + 7 * r()) + a * (2 * r() - 1)
                    rod(p, top, 0.21, wood, "log")
                    for k in range(10):
                        t = ry(k * 0.628) @ Z
                        mid = top + t * (1.6 + r()) + U * r()
                        rod(top, mid, 0.32, "2a5c38", "low")
                        rod(mid, mid + t * 1.56 - U * (1 + r()), 0.34, "285738", "low")
            continue
        high = j in (1, 2, 38, 39, 18, 19, 20, 21, 22, 27, 28)
        tiers = 2 if high else 1
        piece(0, 2.5, 2.85, 5.27, 2.5, 1.1, "ad845b")
        for t in range(tiers):
            y = 5 * t
            piece(0, y + 3.3, 3.8, 5.34, 2.9, 0.6, "12352e")
            piece(0, y + 1.5, -1.9, 4.96, 0.48, 2.4, "23453b", rx(-0.40))
            for i in range(55):
                x = r() * 9.3 - 4.65
                z = r() * 4.2 - 3.7
                h = y + 3.48 + z * 0.4
                piece(
                    x,
                    h,
                    z,
                    0.21,
                    0.34,
                    0.18,
                    pick(
                        [
                            "edd6a7",
                            "dbb37e",
                            "593e32",
                            "b7c5bb",
                            "49736f",
                            "c87839",
                            "fbf9e0",
                            "1d352e",
                            "5d845d",
                        ]
                    ),
                )
                if i >= 0:
                    obj(
                        "low",
                        a * x + b * (h + 0.46) + c * (64 + z),
                        (0.175, 0.185, 0.177),
                        "855340",
                    )
            piece(0, y + 0.84, -3.98, 4.78, 0.74, 0.1, "faf2dd")
            piece(0, y + 1.58, -3.98, 4.79, 0.06, 0.12, green)
            piece(0, y + 5.9, -3.88, 4.87, 0.27, 0.19, iv)
            piece(0, y + 5.7, -3.92, 4.8, 0.065, 0.22, green)
            for x in [-4.7, 0, 4.7]:
                piece(x, y + 3.6, -3.98, 0.098, 2.2, 0.098, "faeac8")
                piece(x, y + 5.25, -3.98, 0.185, 0.28, 0.175, iv)
                for sg in (-1, 1):
                    piece(
                        x + 0.42 * sg,
                        y + 5.08,
                        -3.98,
                        0.07,
                        0.7,
                        0.07,
                        "e0cea3",
                        rz(-0.76 * sg),
                    )
        y = tiers * 5 + 1.1
        for sg in [-1, 1]:
            piece(
                0,
                y + 1.04,
                sg * 2.47,
                5.29,
                0.16,
                2.83,
                pick(["a5482a", "ab5037", "9d4931"]),
                rx(0.38 * sg),
            )
            piece(0, y, sg * 5.06, 5.3, 0.106, 0.12, "e4cb9b")
        if j % 3 == 1 or high:
            piece(0, y + 3, 0, 0.053, 2.1, 0.05, iv)
            piece(0.85, y + 4.45, 0.0, 0.8, 0.48, 0.05, green if j % 2 else red)
        if j in [20, 2, 38, 28, 14]:
            piece(0, y + 2.7, -1, 1.78, 1.66, 1.74, iv)
            piece(0, y + 3, -2.77, 0.75, 0.66, 0.04, green)
            for sg in [-1, 1]:
                piece(
                    0.91 * sg, y + 4.82, -1, 1.28, 0.12, 2.22, "963323", rz(-sg * 0.54)
                )
            piece(0, y + 6, -1, 0.055, 1.05, 0.055, iv)
    for i in range(48):
        t = ry(i * pi / 24) @ Z
        if abs(t[0]) > 0.13:
            obj(
                "low",
                t * 84 + v(0, r() * 3, 0),
                (6 + r() * 9, 12 + r() * 6, 8),
                "537553",
            )
    # the members' entrance
    for s in (-1, 1):
        box(v(s * 4.1, 2.3, 60), (2.35, 2.5, 6.4), pine)
        for j in range(6):
            x, z = s * 1.69, 53.56 + j * 1.39
            box(v(x, 1.7, z), (0.135, 1.95, 0.12), "663924")
            for h in [0, 0.28, 3.12, 3.38]:
                box(v(x, h, z), (0.18, 0.089, 0.185), "ae7846")
        for j in range(4):
            box(v(s * 1.707, 0.31 * j, 57), (0.059, 0.045, 3.47), "885432")
        for j in range(8):
            pos = v(s * (1.58 + j * 0.33), 0.44, 52.8)
            box(pos, (0.093, 0.512, 0.073), "efd6a9")
        box(v(s * 2.78, 0.99, 52.8), (1.29, 0.077, 0.089), "63422a")
        for x in range(7):
            q = v(s * (1.6 + x * 0.42), 0.5, 53)
            box(q, (0.17, 0.42, 0.2), green)
            for k in range(9):
                obj(
                    "low",
                    q + v(r() * 0.45 - 0.225, r() * 0.46 + 0.26, r() * 0.35),
                    (0.15, 0.15, 0.15),
                    pick(["30553d", "255336", "597536", "a63c29", "eed29c"]),
                )
    box(v(0, 3.58, 60), (4.56, 0.22, 6.6), "43291d")
    for j in range(19):
        box(
            v(0.2 * (j - 9), 0.009, 59),
            (0.098, 0.008, 6.0),
            pick(["9e6b4b", "b07546", "a96b47"]),
            m=2,
        )


stadium()
static = [add("s", t) for t in objects.items()]
objects = {}
skin = "98502e"
hair = "2b1d16"
leather = "8e151f"


def joint(p, q, a, b, bend):
    d = q - p
    length = np.linalg.norm(d)
    n = norm(d)
    dx = (length * length + a * a - b * b) / (2 * max(0.001, length))
    return (
        p + n * min(a, dx) + sqrt(max(0, a * a - dx * dx)) * norm(bend - n * (n @ bend))
    )


def boots(hip, foot, front, batsman, lift=0):
    knee = joint(hip, foot, 0.449, 0.454, front)
    for i, (p, q, w) in enumerate([(hip, knee, 0.101), (knee, foot, 0.074)]):
        d = q - p
        rod(p - 0.12 * d, q + 0.12 * d, w, iv, "cloth", ratio=1.06)
    egg(knee, (0.081, 0.088, 0.084), iv)
    B = along(knee - foot, cross(U, -front))
    ac = foot - U * 0.025
    shoe = ry(atan2(-front[0], -front[2])) @ rx(-lift)

    def pt(x, y, z):
        return ac + shoe @ v(x, y, z)

    obj("pill", pt(0, -0.009, -0.046), (0.063, 0.15, 0.055), white, shoe @ rx(pi / 2))
    obj("pill", pt(0, -0.044, -0.048), (0.065, 0.155, 0.023), pine, shoe @ rx(pi / 2))
    egg(pt(0, 0.021, 0.016), (0.06, 0.064, 0.08), white, shoe)
    for k in range(3):
        box(pt(0, 0.043, -0.078 + k * 0.021), (0.042, 0.005, 0.006), green, shoe)
    if not batsman:
        return
    p = foot * 0.45 + knee * 0.55

    def loc(x, y, z):
        return p + B @ v(x, y, z)

    obj("pad", loc(0, 0.018, -0.082), (0.108, 0.305, 0.052), "e5d5b8", B)
    obj("pad", loc(0, 0.195, -0.102), (0.109, 0.127, 0.052), white, B)
    for k in range(-3, 4):
        obj(
            "pad",
            loc(k * 0.027, -0.079, -0.128 + 0.0036 * k * k),
            (0.016, 0.187, 0.023),
            white,
            B,
        )
    for k in [-0.17, 0.001, 0.17]:
        obj("round", loc(0, k, -0.013), (0.104, 0.021, 0.124), "bca783", B)
        obj("round", loc(0, k, -0.012), (0.106, 0.014, 0.124), "f5ebd3", B)
        box(loc(0.102, k, 0.006), (0.007, 0.023, 0.033), pine, B)
    for k in [0.097, 0.144, 0.191]:
        obj("pad", loc(0, k, -0.153), (0.106, 0.021, 0.018), iv, B)


def face(p, R, helm):
    def pt(x, y, z):
        return p + R @ v(x, y, z)

    egg(p, (0.105, 0.134, 0.113), skin, R)
    egg(pt(0, -0.065, -0.029), (0.082, 0.082, 0.083), skin, R)
    egg(pt(0, -0.02, -0.115), (0.021, 0.033, 0.025), skin, R)
    egg(pt(0, 0.005, 0.036), (0.109, 0.128, 0.104), hair, R)
    egg(pt(0, -0.096, -0.034), (0.085, 0.061, 0.085), hair, R)
    for s in (-1, 1):
        egg(pt(s * 0.104, -0.02, 0), (0.019, 0.033, 0.026), skin, R)
        egg(pt(s * 0.045, 0.001, -0.105), (0.018, 0.006, 0.008), hair, R)
        box(pt(s * 0.047, 0.024, -0.101), (0.032, 0.006, 0.005), hair, R @ rz(s * 0.12))
    if not helm:
        for i in range(9):
            a = i * 0.69
            egg(
                pt(0.07 * sin(a), 0.106 + 0.011 * cos(a), 0.08 * cos(a)),
                (0.059, 0.05, 0.055),
                hair,
                R,
            )
        return
    obj("hat", pt(0, 0.046, 0.003), (0.139, 0.143, 0.159), "073b32", R, m=3)
    obj("round", pt(0, 0.029, 0.003), (0.141, 0.01, 0.159), pine, R)
    obj("round", pt(0, 0.027, -0.121), (0.142, 0.009, 0.102), green, R @ rx(-0.054))
    obj("round", pt(0, 0.19, 0.003), (0.013, 0.006, 0.013), pine, R)
    egg(pt(0, 0.08, -0.15), (0.022, 0.022, 0.006), gold, R)
    for s in (-1, 1):
        egg(pt(s * 0.11, -0.021, 0.001), (0.036, 0.073, 0.056), pine, R)
        egg(pt(s * 0.144, -0.007, 0.005), (0.005, 0.009, 0.009), gold, R)
        for i in range(3):
            y = -0.059 - i * 0.038
            rod(
                pt(0.141 * s, y + 0.053, 0.013),
                pt(0.106 * s, y, -0.149),
                0.0044,
                "574f42",
            )
            rod(pt(0.106 * s, y, -0.149), pt(0, y, -0.196), 0.004, "574f42")
        rod(
            pt(0.105 * s, -0.057, -0.148),
            pt(0.105 * s, -0.142, -0.148),
            0.004,
            "50483b",
        )
        rod(pt(0.14 * s, 0.008, -0.019), pt(0.113 * s, -0.099, -0.02), 0.005, "463f38")
    rod(pt(0, -0.056, -0.196), pt(0, -0.14, -0.196), 0.004, "554d40")


def nameplate(pt, R):
    glyphs = {
        "T": [(0, 0, 4, 0), (2, 0, 2, 6)],
        "H": [(0, 0, 0, 6), (4, 0, 4, 6), (0, 3, 4, 3)],
        "E": [(0, 0, 4, 0), (0, 3, 3, 3), (0, 6, 4, 6), (0, 0, 0, 6)],
        "N": [(0, 6, 0, 0), (0, 0, 4, 6), (4, 6, 4, 0)],
        "A": [(0, 6, 1.6, 0), (1.6, 0, 2.4, 0), (2.4, 0, 4, 6), (0.7, 4, 3.3, 4)],
        "0": [
            (0, 1, 1, 0),
            (1, 0, 3, 0),
            (3, 0, 4, 1),
            (4, 1, 4, 6),
            (4, 6, 3, 7),
            (3, 7, 1, 7),
            (1, 7, 0, 6),
            (0, 6, 0, 1),
        ],
        "8": [
            (0, 1, 1, 0),
            (1, 0, 3, 0),
            (3, 0, 4, 1),
            (4, 1, 4, 2.5),
            (4, 2.5, 3, 3.5),
            (3, 3.5, 1, 3.5),
            (1, 3.5, 0, 2.5),
            (0, 2.5, 0, 1),
            (1, 3.5, 0, 4.5),
            (0, 4.5, 0, 6),
            (0, 6, 1, 7),
            (1, 7, 3, 7),
            (3, 7, 4, 6),
            (4, 6, 4, 4.5),
            (4, 4.5, 3, 3.5),
        ],
    }
    for text, line, scale in [("THEENA", 0.495, 0.0065), ("8", 0.422, 0.021)]:
        for i, ch in enumerate(text):

            def g(x, y):
                a = (i * 6.1 + x - (len(text) - 1) * 3.05 - 2) * scale
                return pt(a, line - y * scale, 0.132 - 0.86 * a * a)

            for x, y, l, m in glyphs[ch]:
                rod(g(x, y), g(l, m), scale * 0.56, pine, "log")


def torso(p, R, head, bat=True, printname=False):
    def pt(x, y, z):
        return p + R @ v(x, y, z)

    egg(pt(0, 0.002, 0), (0.197, 0.129, 0.136), iv, R)
    # knit vest tailored in cross sections
    for y, w, h, d in [
        (0.137, 0.178, 0.17, 0.128),
        (0.306, 0.192, 0.13, 0.127),
        (0.438, 0.218, 0.105, 0.133),
        (0.536, 0.223, 0.072, 0.118),
    ]:
        obj("round", pt(0, y, 0), (w, h, d), iv if bat else white, R)
    egg(pt(0, 0.555, 0), (0.241, 0.084, 0.116), iv if bat else white, R)
    for y, h, color in [
        (0.02, 0.029, iv),
        (0.061, 0.011, green),
        (0.081, 0.006, gold),
        (0.093, 0.005, green),
    ]:
        obj("round", pt(0, y, 0), (0.187, h, 0.134), color if bat else iv, R)
    if bat:
        for s in [-1, 1]:
            rod(pt(0.097 * s, 0.587, -0.091), pt(0, 0.436, -0.133), 0.012, green)
            egg(pt(0.113 * s, 0.445, -0.111), (0.023, 0.028, 0.012), green, R)
            egg(pt(0.113 * s, 0.445, -0.123), (0.012, 0.014, 0.004), gold, R)
    if printname:
        nameplate(pt, R)
    neck = pt(0, 0.681, -0.015)
    rod(pt(0, 0.57, 0), neck, 0.081, skin)
    for y, w, h, c in [
        (0.6, 0.124, 0.019, green),
        (0.62, 0.12, 0.008, gold),
        (0.641, 0.105, 0.02, white),
    ]:
        obj("cyl", pt(0, y, -0.008), (w, h, w * 0.85), c, R)
    face(neck + head @ v(0, 0.087, -0.032), head, bat)
    return [pt(s * 0.218, 0.537, 0.0) for s in [-1, 1]]


def arm(p, q, hint, gloves=True, e=None):
    if e is None:
        e = joint(p, q, 0.309, 0.321, hint)
    egg(p, (0.093, 0.095, 0.098), white)
    a = mix(p, e, 0.67)
    d = norm(e - p)
    rod(p - d * 0.044, a, 0.085, white, "cloth")
    rod(a - d * 0.012, a + d * 0.009, 0.087, "f9ecd8")
    rod(a - d * 0.036, e, 0.057, skin, "pill")
    egg(e, (0.057, 0.056, 0.054), skin)
    rod(e, q, 0.048, skin, "pill")
    rod(e, mix(e, q, 0.68), 0.054, skin, "pill")
    if gloves:
        d = norm(q - e)
        R = along(d)
        for u, w, c in [
            (0.113, 0.024, white),
            (0.084, 0.008, green),
            (0.068, 0.008, gold),
            (0.053, 0.008, green),
        ]:
            obj("round", q - d * u, (0.058, w, 0.055), c, R)
        egg(q, (0.067, 0.083, 0.059), white, R)
        for k in range(4):
            obj(
                "pad",
                q + R @ v(0, 0.004 + k * 0.02, 0.035),
                (0.051, 0.0095, 0.024),
                iv,
                R,
            )
        egg(q + R @ v(0.044, 0.011, -0.013), (0.028, 0.047, 0.028), iv, R)
    else:
        egg(q, (0.045, 0.057, 0.042), skin, along(q - e))
        rod(mix(e, q, 0.63), mix(e, q, 0.78), 0.052, iv)


def bat(q, d, side=X):
    d = norm(d)
    R = along(d, side)

    def pt(x, y, z):
        return q + R @ v(x, y, z)

    rod(q - d * 0.145, q + d * 0.234, 0.021, green)
    for i in range(8):
        obj("cyl", pt(0, 0.117 + i * 0.012, 0), (0.0217, 0.0025, 0.0217), pine, R)
    obj("cyl", pt(0, -0.144, 0), (0.024, 0.007, 0.024), gold, R)
    obj("box", pt(0, 0.465, 0), (0.059, 0.266, 0.022), "e9b474", R, 2)
    obj("box", pt(0, 0.448, 0.017), (0.043, 0.265, 0.011), "edc38a", R, 2)
    obj("box", pt(0, 0.728, 0), (0.058, 0.004, 0.023), "ac7640", R)
    for s in [-1, 1]:
        box(pt(0, 0.248, s * 0.029), (0.049, 0.039, 0.005), green, R)
        box(pt(0, 0.294, s * 0.029), (0.049, 0.004, 0.005), gold, R)
        box(pt(0, 0.258, s * 0.034), (0.018, 0.018, 0.003), gold, R @ rz(0.785))


def walk(t):
    step = t * 5.25
    pos = v(0.022 * sin(step), 0.943 + 0.019 * cos(2 * step), 56.35 - 1.185 * t)
    R = ry(-0.105 * sin(step)) @ rx(-0.055)
    shoulders = torso(pos, R, ry(0.09 * sin(step)) @ rx(-0.033), True, True)
    for k, s in enumerate([-1, 1]):
        a = step + k * pi
        foot = v(
            s * 0.115, 0.096 + 0.13 * max(0, sin(a)) ** 1.7, pos[2] + 0.313 * cos(a)
        )
        boots(
            pos + v(0.093 * s, 0, 0),
            foot,
            norm(v(s * 0.09, 0, -1)),
            True,
            max(0, sin(a + 0.69)) * 0.34,
        )
        glove = shoulders[k] + v(
            0.089 * s, -0.596 + 0.023 * cos(a * 2), -0.139 * cos(a) - 0.062
        )
        arm(shoulders[k], glove, v(0.29 * s, -0.1, 1))
        if k:
            bat(glove, v(0.202, -0.94, 0.23 - 0.117 * cos(a)), X)


def bowler(t):
    # delivery at zero, right arm over
    z = -8.78 + min(0, t) * 4.16 + max(0, t) * (3.74 - max(t, 0) * 1.08)
    phase = 11.55 * t
    leap = exp(-(((t + 0.365) / 0.134) ** 2)) * 0.195
    delivery = smooth((t + 0.56) / 0.41)
    follow = smooth((t - 0.04) / 0.4)
    pos = v(
        -0.585 + 0.08 * sin(phase),
        0.901 + 0.056 * sin(phase * 2) * (1 - delivery) + leap - 0.07 * follow,
        z,
    )
    R = ry(pi + 0.34 * sin(phase) * (1 - delivery) + 0.51 * sin(6 * t) * delivery) @ rx(
        -0.17 + 0.27 * delivery - 0.72 * follow
    )
    shoulders = torso(pos, R, ry(pi) @ rx(-0.081), False)
    for i, s in enumerate([-1, 1]):
        a = phase + i * pi
        foot = v(
            pos[0] - 0.115 * s,
            0.105 + 0.31 * max(0, sin(a)) ** 1.35 + leap,
            z - 0.44 * cos(a),
        )
        foot = mix(
            foot,
            v(
                pos[0] - 0.124 * s,
                0.091 + (0.22 + 0.25 * follow if s == 1 else 0),
                z + (0.33 - 0.7 * follow if s == -1 else -0.44),
            ),
            delivery,
        )
        boots(pos - v(0.092 * s, 0, 0), foot, Z, False, 0.53 * max(0, sin(a)))
        sh = shoulders[i]
        e = sh + v(-0.047 * s, -0.302 * cos(0.76 * cos(a)), -0.302 * sin(0.76 * cos(a)))
        wrist = e + v(
            -0.019 * s, 0.283 * sin(0.86 * cos(a)), 0.301 * cos(0.86 * cos(a))
        )
        if s == 1:
            theta = clip((t + 0.505) / 0.84) * (pi * 1.842) - 3.36
            off = norm(v(-0.115, cos(theta), sin(theta)))
        else:
            theta = clip((t + 0.38) / 0.54) * 4.3 - 0.55
            off = norm(v(-0.028, cos(theta), sin(theta)))
        blend = smooth((t + 0.76) / 0.32)
        e = mix(e, sh + off * 0.306, blend)
        wrist = mix(wrist, sh + off * 0.619, blend)
        arm(sh, wrist, v(-s * 0.42, -0.64, -0.21), False, e)
        if s == 1:
            ball = wrist + 0.051 * off
    return ball


def striker(t, style):
    pull = style == 2
    step = smooth((t + 0.8) / 0.72)
    hit = smooth((t + 0.32) / 0.64)
    finish = smooth(t / 0.66)
    pos = v(
        -0.101 + 0.069 * step,
        0.906 - 0.078 * step + 0.087 * finish,
        9.025 - 0.149 * step,
    )
    lean = -0.292 + 0.155 * finish
    R = (
        ry(-1.43 + 1.8 * hit + (0.36 * hit if pull else 0))
        @ rx(lean)
        @ rz(0.07 - 0.263 * finish)
    )
    head = ry(-0.54 + 0.31 * step + (0.67 if pull else -0.21) * finish) @ rx(
        -0.14 - 0.186 * step + 0.71 * finish
    )
    sh = torso(pos, R, head, True, True)
    boots(
        pos - R @ v(0.09, 0, 0),
        v(0.0 + 0.07 * step, 0.093, 8.825 - 0.434 * step),
        norm(v(0.38, 0, -1)),
        True,
    )
    boots(
        pos + R @ v(0.09, 0, 0),
        v(-0.09, 0.094 + 0.098 * finish, 9.258 - 0.049 * finish),
        norm(v(1 - 0.72 * finish, 0, -0.38 - 0.56 * finish)),
        True,
        0.86 * finish,
    )
    # hand centre and blade axis in world space
    if not pull:
        wrist = curve(
            t,
            [
                (-3, 0.407, 0.897, 8.98),
                (-1, 0.41, 0.899, 8.91),
                (-0.42, 0.462, 1.153, 9.14),
                (-0.27, 0.491, 1.119, 9.14),
                (-0.143, 0.494, 0.967, 8.85),
                (-0.05, 0.405, 0.88, 8.586),
                (0, 0.32, 0.924, 8.458),
                (0.126, 0.182, 1.15, 8.231),
                (0.249, -0.091, 1.46, 8.293),
                (0.47, -0.318, 1.745, 8.61),
                (0.69, -0.452, 1.864, 8.823),
                (1.29, -0.51, 1.769, 8.922),
            ],
        )
        d = curve(
            t,
            [
                (-3, 0.14, -0.96, 0.251),
                (-1, 0.15, -0.86, 0.51),
                (-0.42, 0.31, 0.25, 0.97),
                (-0.27, 0.245, 0.154, 1),
                (-0.143, 0.182, -0.62, 0.82),
                (-0.05, 0.104, -0.998, 0.01),
                (0, 0.06, -0.867, -0.499),
                (0.126, 0.017, -0.21, -1),
                (0.249, -0.129, 0.47, -0.898),
                (0.47, -0.096, 0.98, -0.27),
                (0.69, 0.12, 0.76, 0.64),
                (1.29, 0.2, 0.312, 0.939),
            ],
        )
    else:
        wrist = curve(
            t,
            [
                (-3, 0.402, 0.907, 8.9),
                (-0.92, 0.441, 1.03, 8.95),
                (-0.44, 0.416, 1.361, 9.06),
                (-0.26, 0.519, 1.33, 8.94),
                (-0.12, 0.501, 1.234, 8.63),
                (0, 0.267, 1.158, 8.374),
                (0.18, -0.203, 1.269, 8.257),
                (0.42, -0.446, 1.486, 8.576),
                (0.74, -0.544, 1.657, 8.897),
                (1.28, -0.46, 1.571, 9.024),
            ],
        )
        d = curve(
            t,
            [
                (-3, 0.15, -0.94, 0.33),
                (-0.92, 0.36, -0.516, 0.76),
                (-0.44, 0.28, 0.692, 0.81),
                (-0.26, 0.626, 0.531, 0.61),
                (-0.12, 0.949, 0.005, 0.317),
                (0, 0.848, -0.253, -0.513),
                (0.18, -0.101, 0.19, -0.97),
                (0.42, -0.863, 0.5, -0.29),
                (0.74, -0.34, 0.48, 0.811),
                (1.28, 0.256, 0.24, 0.99),
            ],
        )
    d = norm(d)
    for i, s in enumerate([-1, 1]):
        dest = wrist + s * d * 0.06
        arm(sh[i], dest, R @ v(s, -0.56, -0.04))
    bat(wrist, d, U if pull else X)
    return wrist + d * 0.562


def redball(p, t, close=False, rad=0.046):
    R = ry(t * 6 + 0.8) @ rz(t * 3) @ rx(t * 4.73)
    obj("ball" if close else "orb", p, (rad,) * 3, "9c1117", R, 3)
    if close:
        for k in [-0.09, -0.051, 0.051, 0.09]:
            for i in range(42):
                a = i * pi / 21

                def q(a):
                    return p + R @ v(sin(a) * 0.997, k, cos(a) * 0.997) * rad

                rod(q(a), q(a + 0.086), rad * 0.012, "e8c092", "log")
        obj("cyl", p, (rad * 1.006, rad * 0.021, rad * 1.006), "63111a", R)


def play(style, t):
    alt = style == 2
    rel = t - 1.835
    contact = t - 3.43
    release = v(-0.882, 2.207, -8.728)
    meet = v(0.743, 1.016, 8.085) if alt else v(0.354, 0.436, 8.178)
    p = bowler(min(1.17, rel))
    actual = striker(contact, style)
    if rel < 0:
        ball = p
    elif contact <= 0:
        f = clip(rel / 1.595)
        u = 1 - (1 - f) ** 1.56
        bounce = 0.68 if alt else 0.828
        ball = mix(release, meet, u)
        if u < bounce:
            a = u / bounce
            ball[1] = mix(release[1], 0.048, a) + a * (1 - a) * 0.851
        else:
            a = (u - bounce) / (1 - bounce)
            ball[1] = mix(0.048, meet[1], a) + a * (1 - a) * 0.175
    else:
        k = contact
        # slight pause at contact, then carry the ball beyond the rope
        dt = (
            (0.32 * k + 1.61 * k * k)
            if k < 0.76
            else 1.173 + (0.723 if alt else 0.77) * (k - 0.76)
        )
        vel = norm(v(-0.899, 0, -0.422) if alt else v(0.284, 0, -0.958))
        ball = meet + vel * 22.61 * dt + U * (dt * (18.19 - dt * 4.905))
    if rel < 0.02:
        center = v(-0.55, 0.97, -8.78 + rel * 4.16)
        camera = center + v(
            2.69 if alt else -1.84, 0.12 if alt else -0.52, 3.64 + 0.76 * cos(t * 1.19)
        )
        target = center + v(0, 0.097 + 0.16 * smooth(t - 0.93), 0)
        vf = 35.9 + 13 * smooth(t - 1.01)
        scale = 6.6
    elif contact < -0.61:
        center = ball
        camera = ball + v(
            (-1 if alt else 1) * (0.321 + 0.73 * rel),
            0.152 + 0.22 * rel,
            -1.31 - rel * 0.18,
        )
        target = ball + v(0, 0.01, 0.264)
        vf = 37
        scale = 5
    elif contact < 0.67:
        center = v(0, 1.0, 8.75)
        a = -0.78 + 0.93 * (contact + 0.61) if alt else -0.26 - 0.682 * (contact + 0.61)
        camera = center + v(3.69 * cos(a), -0.54 + 0.27 * contact, 3.69 * sin(a))
        target = center + v(0, 0.076 + 0.073 * contact, -0.239)
        vf = 40.3
        scale = 5
    else:
        center = ball
        f = clip((contact - 0.67) / 2.37)
        a = 2.89 * f - 0.93
        dist = 0.338 + 0.045 * sin(8 * f) + smooth((f - 0.53) / 0.44) * 1.31
        side = cross(vel, U)
        camera = ball + dist * (
            side * sin(a)
            - vel * cos(a)
            + U * (0.14 + 0.23 * sin(4 * f) + 1.04 * smooth((f - 0.60) / 0.4))
        )
        target = ball + v(0, 0.033 * dist, 0)
        vf = 47
        scale = 6
    redball(
        ball,
        t,
        (0.02 < rel and contact < -0.61) or contact >= 0.67,
        0.041 if contact > 0.67 else 0.051,
    )
    return camera, target, vf, center, scale
