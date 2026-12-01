#!/usr/bin/env python3
"""Generates BANK_EXAM (quiz-prep for the geometry mivdak, Fri 4.12.2026) and
injects it into ../index.html between /*EXAM_BANK_START*/ and /*EXAM_BANK_END*/.

Every figure is built from exact coordinates and the facts each question relies
on (parallel / perpendicular sides, right angles, equal sides, angle order,
shape family) are CHECKED here with asserts, so a wrong drawing cannot ship.
Vertices use Hebrew letters (א ב ג ד) as in Israeli elementary textbooks.
Exam-topic keys (et): sides, angles, par, special, family.
"""
import json, math, os, re

L = ["א", "ב", "ג", "ד"]
FILLS = ["#fff0cf", "#e8f7ff", "#eefaf6", "#ffe8f0", "#f1ecff"]
HL = "#e85f8e"      # highlighted side / angle
ARC = "#5aa9f7"
ITEMS = []

DEG = lambda n: "%d°" % n   # ° is a bidi "European terminator": renders right after the digits in RTL
def f(x): return ("%.1f" % x).rstrip("0").rstrip(".")

# ---------------------------------------------------------------- geometry
def vec(a, b): return (b[0]-a[0], b[1]-a[1])
def cross(u, v): return u[0]*v[1]-u[1]*v[0]
def dot(u, v): return u[0]*v[0]+u[1]*v[1]
def norm(u): return math.hypot(*u)
def side(P, i): return vec(P[i], P[(i+1) % 4])
def is_par(P, i, j): return abs(cross(side(P, i), side(P, j))) < 1e-6 * norm(side(P, i)) * norm(side(P, j))
def is_perp(P, i, j): return abs(dot(side(P, i), side(P, j))) < 1e-6 * norm(side(P, i)) * norm(side(P, j))
def angle(P, i):
    u, v = vec(P[i], P[i-1]), vec(P[i], P[(i+1) % 4])
    return math.degrees(math.acos(max(-1, min(1, dot(u, v)/(norm(u)*norm(v))))))
def convex(P):
    s = [cross(side(P, i), side(P, (i+1) % 4)) for i in range(4)]
    return all(x > 0 for x in s) or all(x < 0 for x in s)
def lengths(P): return [norm(side(P, i)) for i in range(4)]
def eq(a, b): return abs(a-b) < 1e-6*max(1, a, b)

def classify(P):
    assert convex(P), P
    pa, pb = is_par(P, 0, 2), is_par(P, 1, 3)
    ln = lengths(P)
    right = [i for i in range(4) if abs(angle(P, i)-90) < 1e-6]
    if pa and pb:
        allr, alle = len(right) == 4, all(eq(ln[0], x) for x in ln)
        if allr and alle: return "square"
        if allr: return "rect"
        if alle: return "rhombus"
        return "par"
    if pa or pb: return "trap"
    return "general"

def is_family(P, name):
    c = classify(P)
    return {"par": c in ("par", "rect", "rhombus", "square"),
            "rect": c in ("rect", "square"), "rhombus": c in ("rhombus", "square"),
            "square": c == "square", "trap": c == "trap", "general": c == "general"}[name]

def right_vertices(P): return [i for i in range(4) if abs(angle(P, i)-90) < 1e-6]
def side_name(i): return "".join(sorted([L[i], L[(i+1) % 4]], key=L.index))
def angle_name(i): return L[i-1] + L[i] + L[(i+1) % 4]

# ---------------------------------------------------------------- drawing
class Fig:
    """Draws one quadrilateral into a box (x0,y0,w,h). grid=True: integer
    lattice coords, drawn on square paper with integer px per unit."""
    def __init__(self, P, box, grid=False, flipy=False, pad=22):
        self.P0 = P; x0, y0, w, h = box
        xs = [p[0] for p in P]; ys = [p[1] for p in P]
        pad = pad if not grid else 0
        if grid:
            gx0, gx1 = math.floor(min(xs))-1, math.ceil(max(xs))+1
            gy0, gy1 = math.floor(min(ys))-1, math.ceil(max(ys))+1
            u = max(6, int(min(w/(gx1-gx0), h/(gy1-gy0))))
            ox = x0 + (w-(gx1-gx0)*u)/2 - gx0*u
            oy = y0 + (h-(gy1-gy0)*u)/2 - gy0*u
            self.grid = (gx0, gx1, gy0, gy1, u, ox, oy)
            self.tr = lambda p: (ox+p[0]*u, oy+p[1]*u)
        else:
            self.grid = None
            s = min((w-2*pad)/(max(xs)-min(xs)), (h-2*pad)/(max(ys)-min(ys)))
            cx, cy = (max(xs)+min(xs))/2, (max(ys)+min(ys))/2
            self.tr = lambda p: (x0+w/2+(p[0]-cx)*s, y0+h/2+(p[1]-cy)*s)
        self.p = [self.tr(q) for q in P]
        self.c = (sum(q[0] for q in self.p)/4, sum(q[1] for q in self.p)/4)
        self.out = []

    def gridlines(self):
        gx0, gx1, gy0, gy1, u, ox, oy = self.grid
        o = []
        for gx in range(gx0, gx1+1):
            o.append('<line x1="%s" y1="%s" x2="%s" y2="%s"/>' % (f(ox+gx*u), f(oy+gy0*u), f(ox+gx*u), f(oy+gy1*u)))
        for gy in range(gy0, gy1+1):
            o.append('<line x1="%s" y1="%s" x2="%s" y2="%s"/>' % (f(ox+gx0*u), f(oy+gy*u), f(ox+gx1*u), f(oy+gy*u)))
        return '<g stroke="#cfe3f5" stroke-width="1">' + "".join(o) + '</g>'

    def body(self, fill, sw=2.5):
        s = []
        if self.grid: s.append(self.gridlines())
        s.append('<polygon points="%s" fill="%s" fill-opacity="%s" stroke="#333" stroke-width="%s" stroke-linejoin="round"/>' % (
            " ".join(f(x)+","+f(y) for x, y in self.p), fill, "0.75" if self.grid else "1", sw))
        self.out = s + self.out
        return self

    def hl_side(self, i):
        a, b = self.p[i], self.p[(i+1) % 4]
        self.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="6" stroke-linecap="round"/>' % (f(a[0]), f(a[1]), f(b[0]), f(b[1]), HL))
        return self

    def letters(self, names=L, size=19):
        for i, q in enumerate(self.p):
            dx, dy = q[0]-self.c[0], q[1]-self.c[1]; d = math.hypot(dx, dy) or 1
            x, y = q[0]+dx/d*15, q[1]+dy/d*15+6
            self.out.append('<text x="%s" y="%s" font-size="%d" font-weight="700" text-anchor="middle" fill="#33303c">%s</text>' % (f(x), f(y), size, names[i]))
        return self

    def ticks(self, groups):
        for i, k in enumerate(groups):
            if not k: continue
            (x1, y1), (x2, y2) = self.p[i], self.p[(i+1) % 4]
            Ln = math.hypot(x2-x1, y2-y1); ux, uy = (x2-x1)/Ln, (y2-y1)/Ln; nx, ny = -uy, ux
            for t in range(k):
                off = (t-(k-1)/2)*6
                mx, my = (x1+x2)/2+ux*off, (y1+y2)/2+uy*off
                self.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#333" stroke-width="2"/>' % (f(mx-nx*7), f(my-ny*7), f(mx+nx*7), f(my+ny*7)))
        return self

    def right(self, idx, s=11):
        for i in idx:
            assert abs(angle(self.P0, i)-90) < 1e-6, ("right mark on non-right angle", self.P0, i)
            V = self.p[i]; a, b = self.p[i-1], self.p[(i+1) % 4]
            u = vec(V, a); v = vec(V, b); u = (u[0]/norm(u), u[1]/norm(u)); v = (v[0]/norm(v), v[1]/norm(v))
            pts = [(V[0]+u[0]*s, V[1]+u[1]*s), (V[0]+u[0]*s+v[0]*s, V[1]+u[1]*s+v[1]*s), (V[0]+v[0]*s, V[1]+v[1]*s)]
            self.out.append('<polyline points="%s" fill="none" stroke="#333" stroke-width="1.8"/>' % " ".join(f(x)+","+f(y) for x, y in pts))
        return self

    def arc(self, i, color=ARC, r=24, text=None, width=3):
        V = self.p[i]; a, b = self.p[i-1], self.p[(i+1) % 4]
        u = vec(V, a); v = vec(V, b); u = (u[0]/norm(u), u[1]/norm(u)); v = (v[0]/norm(v), v[1]/norm(v))
        s = 1 if cross(u, v) > 0 else 0
        p1 = (V[0]+u[0]*r, V[1]+u[1]*r); p2 = (V[0]+v[0]*r, V[1]+v[1]*r)
        self.out.append('<path d="M%s,%s A%d,%d 0 0 %d %s,%s" fill="none" stroke="%s" stroke-width="%s"/>' % (f(p1[0]), f(p1[1]), r, r, s, f(p2[0]), f(p2[1]), color, width))
        if text:
            bx, by = u[0]+v[0], u[1]+v[1]; d = math.hypot(bx, by) or 1
            tx, ty = V[0]+bx/d*(r+17), V[1]+by/d*(r+17)+5
            text = text.replace("\u2066", "").replace("\u2069", "")
            self.out.append('<text x="%s" y="%s" font-size="14" font-weight="700" text-anchor="middle" direction="ltr" fill="%s">%s</text>' % (f(tx), f(ty), "#2b5c99" if text != "?" else HL, text))
        return self

    def side_label(self, i, text, color="#8a3a5a"):
        (x1, y1), (x2, y2) = self.p[i], self.p[(i+1) % 4]
        mx, my = (x1+x2)/2, (y1+y2)/2
        Ln = math.hypot(x2-x1, y2-y1); nx, ny = -(y2-y1)/Ln, (x2-x1)/Ln
        if nx*(mx-self.c[0]) + ny*(my-self.c[1]) < 0: nx, ny = -nx, -ny   # outward normal
        off = 16 + 16*abs(nx)                                             # text is wide: more room beside steep sides
        x, y = mx+nx*off, my+ny*off+5
        self.out.append('<text x="%s" y="%s" font-size="14" font-weight="700" text-anchor="middle" fill="%s" direction="rtl">%s</text>' % (f(x), f(y), color, text))
        return self

    def svg(self): return "".join(self.out)

def wrap(inner, W=280, H=220, maxw=280):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="100%%" height="%d" style="max-width:%dpx;display:block;margin:0 auto">' % (W, H, H, maxw)) + inner + "</svg>"

def single(P, fill=0, grid=False, **kw):
    F = Fig(P, (0, 0, 280, 220), grid=grid)
    return F

def panels(figs, grid=True, marks=None):
    """2x2 (or 1x3) sketches labelled 1..n. figs: list of P; marks: list of callables(F)."""
    n = len(figs); cols = 2 if n == 4 else n; rows = 2 if n == 4 else 1
    W, H = 320, (250 if rows == 2 else 140)
    cw, ch = W/cols, H/rows
    o = []
    for k, P in enumerate(figs):
        r, c = divmod(k, cols)
        x0 = W - (c+1)*cw    # RTL: sketch 1 on the right
        F = Fig(P, (x0+6, r*ch+22, cw-12, ch-26), grid=grid)
        F.body(FILLS[k % len(FILLS)], sw=2.2)
        if marks and marks[k]: marks[k](F)
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="none" stroke="#efe7e0"/>' % (f(x0+2), f(r*ch+2), f(cw-4), f(ch-4)))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r*ch+15), f(x0+cw-16), f(r*ch+19.5), k+1))
        o.append(F.svg())
    return wrap("".join(o), W, H, 320)

def add(et, skill, prompt, options, answer, svg=""):
    assert answer in options, (prompt, answer, options)
    options = list(dict.fromkeys(options))[:4]   # drop accidental duplicate distractors
    assert answer in options
    assert len(set(options)) == len(options), options
    ITEMS.append({"id": "x%d" % (len(ITEMS)+1), "topic": "exam", "type": "exam", "et": et,
                  "skill": skill, "prompt": prompt, "svg": svg, "options": options, "answer": answer})

# ---------------------------------------------------------------- shapes
# lattice shapes (x right, y DOWN), vertices clockwise on screen from top-left
G = {
  "rect":    [(1,2),(10,2),(10,7),(1,7)],
  "square":  [(3,1),(9,1),(9,7),(3,7)],
  "rhombus": [(2,4),(6,1),(10,4),(6,7)],          # sides 5 (3-4-5)
  "rhombusH":[(5,2),(10,2),(6,5),(1,5)],          # sides 5, horizontal pair
  "par":     [(3,2),(11,2),(9,7),(1,7)],
  "parB":    [(1,2),(8,2),(11,6),(4,6)],
  "parV":    [(2,1),(6,3),(6,8),(2,6)],           # vertical sides
  "trap":    [(4,2),(9,2),(12,7),(1,7)],
  "trapR":   [(1,2),(7,2),(11,7),(1,7)],          # right angles at א, ד
  "trapV":   [(2,1),(8,3),(8,7),(2,8)],           # vertical parallel pair
  "general": [(2,2),(9,1),(11,7),(1,6)],
  "oneRight":[(1,1),(9,1),(11,7),(1,5)],          # exactly one right angle (א)
  "kite":    [(6,1),(9,3),(6,9),(3,3)],
  "ord1":    [(3,4),(7,4),(12,7),(2,8)],          # angles ~104,149,37,70
  "ord2":    [(1,1),(11,4),(11,9),(5,7)],         # ~40,107,72,142
  "ord3":    [(5,3),(10,2),(12,6),(1,8)],         # ~140,105,74,41
  "tilted":  [(4,1),(8,3),(6,7),(2,5)],           # tilted square, side sqrt20
  "tiltRect":[(3,1),(9,4),(7,8),(1,5)],           # tilted rectangle
}
EXPECT = {"rect":"rect","square":"square","rhombus":"rhombus","rhombusH":"rhombus","par":"par","parB":"par","parV":"par",
          "trap":"trap","trapR":"trap","trapV":"trap","general":"general","oneRight":"general","kite":"general",
          "tilted":"square","tiltRect":"rect","ord1":"general","ord2":"general","ord3":"general"}
for k, P in G.items():
    assert classify(P) == EXPECT[k], (k, classify(P))
assert right_vertices(G["oneRight"]) == [0]
assert right_vertices(G["trapR"]) == [0, 3]

def poly_angles(angles_deg, sides):
    """Free (non-lattice) quadrilateral from a start side direction 0 and side lengths, SVG y-down;
    turning by exterior angles. Used for parallelograms/rhombi with exact angles."""
    pts = [(0.0, 0.0)]; d = 0.0
    for k in range(3):
        pts.append((pts[-1][0]+sides[k]*math.cos(math.radians(d)), pts[-1][1]+sides[k]*math.sin(math.radians(d))))
        d += 180-angles_deg[(k+1) % 4]
    return pts

def para(a, b, acute):
    """parallelogram, top side a, slanted side b, acute angle at ד (bottom-left) — clockwise from top-left."""
    t = math.radians(acute); dx = b*math.cos(t); h = b*math.sin(t)
    return [(dx, 0), (dx+a, 0), (a, h), (0, h)]

# ================================================================ 1. sides
SK_OA = "מרובעים: סמוכות ונגדיות"
SK_PAR = "מרובעים: צלעות מקבילות"
SK_PERP = "מרובעים: צלעות מאונכות"
ALLS = [side_name(i) for i in range(4)]

for shape, i, fill in [("par", 0, 0), ("trap", 1, 1), ("general", 2, 2), ("rect", 3, 3), ("rhombus", 1, 4), ("trapR", 2, 0)]:
    P = G[shape]; F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[fill]).hl_side(i).letters()
    opp = side_name((i+2) % 4)
    opts = [s for s in ALLS if s != side_name(i)] + ["אג"]
    add("sides", SK_OA, "איזו צלע נגדית לצלע %s (הצלע הצבועה)?" % side_name(i), opts, opp, wrap(F.svg()))

for shape, i, fill in [("square", 0, 1), ("trap", 2, 2), ("general", 1, 3), ("parB", 3, 4), ("kite", 0, 0)]:
    P = G[shape]; F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[fill]).hl_side(i).letters()
    a, b = side_name((i+1) % 4), side_name((i+3) % 4)
    right_ans = "%s ו־%s" % tuple(sorted([a, b], key=ALLS.index))
    opp = side_name((i+2) % 4)
    wrong = ["%s ו־%s" % tuple(sorted([a, opp], key=ALLS.index)), "%s ו־%s" % tuple(sorted([b, opp], key=ALLS.index)), "%s בלבד" % opp]
    add("sides", SK_OA, "אילו צלעות סמוכות לצלע %s (הצלע הצבועה)?" % side_name(i), [right_ans] + wrong, right_ans, wrap(F.svg()))

add("sides", SK_OA, "מה נכון תמיד לגבי שתי צלעות סמוכות במרובע?",
    ["יש להן קודקוד משותף", "הן תמיד שוות באורכן", "הן תמיד מקבילות", "הן אף פעם לא נוגעות"], "יש להן קודקוד משותף")
add("sides", SK_OA, "מה נכון תמיד לגבי שתי צלעות נגדיות במרובע?",
    ["אין להן קודקוד משותף", "הן תמיד מאונכות", "הן תמיד נפגשות בקודקוד", "הן תמיד שוות באורכן"], "אין להן קודקוד משותף")
P = G["trap"]; F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[2]).letters()
add("sides", SK_OA, "במרובע אבגד, איזה זוג של צלעות הוא זוג של צלעות נגדיות?",
    ["אב ו־גד", "אב ו־בג", "בג ו־גד", "גד ו־אד"], "אב ו־גד", wrap(F.svg()))

# parallel — on square paper, no marks (count squares), as in משימה 2/3א
par_items = [("par", 0), ("par", 1), ("trap", 0), ("trapR", 1), ("general", 0), ("trapV", 3), ("parV", 0), ("kite", 1)]
for n, (shape, i) in enumerate(par_items):
    P = G[shape]; F = Fig(P, (0, 0, 280, 220), grid=True); F.body(FILLS[n % 5]).hl_side(i).letters()
    pars = [side_name(j) for j in range(4) if j != i and is_par(P, i, j)]
    assert len(pars) <= 1
    ans = pars[0] if pars else "אין צלע מקבילה"
    opts = [side_name(j) for j in range(4) if j != i] + ["אין צלע מקבילה"]
    add("sides", SK_PAR, "על דף משבצות: איזו צלע מקבילה לצלע %s (הצלע הצבועה)?" % side_name(i), opts, ans, wrap(F.svg()))

for n, shape in enumerate(["parB", "trap", "general", "rhombusH", "trapV"]):
    P = G[shape]; F = Fig(P, (0, 0, 280, 220), grid=True); F.body(FILLS[(n+2) % 5]).letters()
    k = int(is_par(P, 0, 2)) + int(is_par(P, 1, 3))
    add("sides", SK_PAR, "על דף משבצות: כמה זוגות של צלעות מקבילות יש במרובע?", ["0", "1", "2", "4"], str(k), wrap(F.svg()))

# 3א: which sketch has the parallel-side property
figs = [G["trap"], G["par"], G["general"], G["kite"]]
assert [int(is_par(P,0,2))+int(is_par(P,1,3)) for P in figs] == [1, 2, 0, 0]
add("sides", SK_PAR, "באיזה סרטוט יש בדיוק זוג אחד של צלעות מקבילות?", ["סרטוט 1", "סרטוט 2", "סרטוט 3", "סרטוט 4"], "סרטוט 1", panels(figs))
figs = [G["general"], G["trapR"], G["parB"], G["kite"]]
assert [int(is_par(P,0,2))+int(is_par(P,1,3)) for P in figs] == [0, 1, 2, 0]
add("sides", SK_PAR, "באיזה סרטוט יש 2 זוגות של צלעות מקבילות?", ["סרטוט 1", "סרטוט 2", "סרטוט 3", "סרטוט 4"], "סרטוט 3", panels(figs))

# perpendicular — right angles marked
for n, (shape, i) in enumerate([("trapR", 0), ("trapR", 2), ("rect", 1), ("oneRight", 3), ("par", 0), ("tiltRect", 0)]):
    P = G[shape]; F = Fig(P, (0, 0, 280, 220), grid=shape in ("tiltRect",)); F.body(FILLS[n % 5]).right(right_vertices(P)).hl_side(i).letters()
    perps = [side_name(j) for j in range(4) if j != i and is_perp(P, i, j)]
    if len(perps) == 2: ans = "%s ו־%s" % tuple(sorted(perps, key=ALLS.index))
    elif perps: ans = perps[0]
    else: ans = "אין צלע מאונכת"
    others = [side_name(j) for j in range(4) if j != i]
    if len(perps) == 2:
        opp = side_name((i+2) % 4)
        opts = [ans, opp, "%s ו־%s" % tuple(sorted([perps[0], opp], key=ALLS.index)), "אין צלע מאונכת"]
        q = "אילו צלעות מאונכות לצלע %s (הצלע הצבועה)?" % side_name(i)
    else:
        opts = others + ["אין צלע מאונכת"]
        q = "איזו צלע מאונכת לצלע %s (הצלע הצבועה)?" % side_name(i)
    add("sides", SK_PERP, q, opts, ans, wrap(F.svg()))

for n, (shape, k) in enumerate([("rect", 4), ("trapR", 2), ("rhombus", 0), ("oneRight", 1), ("square", 4)]):
    P = G[shape]; F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[(n+1) % 5]).right(right_vertices(P)).letters()
    if shape in ("rect", "square"): F.ticks([2, 1, 2, 1] if shape == "rect" else [1, 1, 1, 1])
    if shape == "rhombus": F.ticks([1, 1, 1, 1])
    cnt = sum(1 for i in range(4) if is_perp(P, i, (i+1) % 4))
    assert cnt == k, (shape, cnt)
    add("sides", SK_PERP, "כמה זוגות של צלעות מאונכות יש במרובע?", ["0", "1", "2", "4"], str(k), wrap(F.svg()))
add("sides", SK_PERP, "שתי צלעות מאונכות נפגשות בזווית…", ["ישרה", "חדה", "קהה", "שטוחה"], "ישרה")
add("sides", SK_PERP, "איזה סימן בסרטוט אומר שהצלעות מאונכות?", ["ריבוע קטן בפינה", "קו קטן על הצלע", "חץ על הצלע", "נקודה באמצע הצלע"], "ריבוע קטן בפינה")

# ================================================================ 2. angles
SK_NAME = "זוויות: שיום וזיהוי"
SK_ORD = "זוויות: סידור לפי גודל"
SK_DRAW = "סרטוט: מרובע לפי זוויות"
def name_opts(i):
    a, b, c = L[i-1], L[i], L[(i+1) % 4]
    d = [x for x in L if x not in (a, b, c)][0]
    return ["זווית " + a+b+c, "זווית " + b+a+c, "זווית " + a+c+b, "זווית " + a+d+c]
for n, (shape, i) in enumerate([("general", 1), ("trap", 3), ("par", 2), ("kite", 0), ("oneRight", 2), ("trapR", 1)]):
    P = G[shape]; F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[n % 5]).arc(i, HL, 26, None, 4).letters()
    opts = name_opts(i)
    add("angles", SK_NAME, "מה השם של הזווית המסומנת בקשת?", opts, opts[0], wrap(F.svg()))
for n, (i) in enumerate([0, 1, 2, 3]):
    P = G[["parB", "trap", "general", "rhombus"][n]]; F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[(n+2) % 5]).letters()
    nm = angle_name(i)
    add("angles", SK_NAME, "באיזה קודקוד נמצאת הזווית %s?" % nm, list(L), L[i], wrap(F.svg()))
def kind(a):
    if abs(a-90) < 1e-6: return "ישרה"
    return "חדה" if a < 90 else "קהה"
for n, (shape, i) in enumerate([("par", 0), ("par", 3), ("trapR", 0), ("trap", 2), ("general", 0), ("kite", 0)]):
    P = G[shape]; F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[(n+1) % 5])
    if abs(angle(P, i)-90) < 1e-6: F.right([i])
    a = angle(P, i); assert abs(a-90) < 1e-6 or abs(a-90) > 15, (shape, i, a)
    F.arc(i, HL, 26, None, 4).letters()
    add("angles", SK_NAME, "איזו זווית היא %s?" % angle_name(i), ["חדה", "ישרה", "קהה", "שטוחה"], kind(a), wrap(F.svg()))
add("angles", SK_NAME, "זווית שגדולה מזווית ישרה (אבל קטנה מזווית שטוחה) נקראת…", ["זווית קהה", "זווית חדה", "זווית ישרה", "זווית שטוחה"], "זווית קהה")
add("angles", SK_NAME, "זווית שקטנה מזווית ישרה נקראת…", ["זווית חדה", "זווית קהה", "זווית שטוחה", "זווית ישרה"], "זווית חדה")
add("angles", SK_NAME, "בשם הזווית «זווית אבג», איזו אות היא הקודקוד?", ["ב", "א", "ג", "כל אחת מהן"], "ב")

# ordering — four separate angles with clearly different sizes (≥ 25° apart)
def angle_svg(sizes, names):
    W, H = 320, 140; o = []
    for k, (deg, nm) in enumerate(zip(sizes, names)):
        cx = W - (k+0.5)*W/len(sizes) - 3; cy = 100; r = 40
        a2 = math.radians(deg)
        x2, y2 = cx+r*math.cos(a2), cy-r*math.sin(a2)
        o.append('<polyline points="%s,%s %s,%s %s,%s" fill="none" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>' % (f(cx+r), f(cy), f(cx), f(cy), f(x2), f(y2)))
        ar = 16
        o.append('<path d="M%s,%s A%d,%d 0 0 0 %s,%s" fill="none" stroke="%s" stroke-width="3"/>' % (f(cx+ar), f(cy), ar, ar, f(cx+ar*math.cos(a2)), f(cy-ar*math.sin(a2)), ARC))
        if abs(deg-90) < 1e-6:
            o.append('<polyline points="%s,%s %s,%s %s,%s" fill="none" stroke="#333" stroke-width="1.6"/>' % (f(cx+10), f(cy), f(cx+10), f(cy-10), f(cx), f(cy-10)))
        o.append('<text x="%s" y="%s" font-size="17" font-weight="700" text-anchor="middle" fill="#33303c">∢%s</text>' % (f(cx+14), f(cy+30), nm))
    return wrap("".join(o), W, H, 320)
ORD = [([40, 120, 75, 150], ["א", "ב", "ג", "ד"]), ([100, 30, 135, 60], ["ה", "ו", "ז", "ח"]),
       ([90, 145, 55, 115], ["א", "ב", "ג", "ד"]), ([65, 25, 160, 90], ["ק", "ל", "מ", "נ"])]
for sizes, names in ORD:
    assert min(abs(a-b) for i, a in enumerate(sizes) for b in sizes[i+1:]) >= 25
    srt = [nm for _, nm in sorted(zip(sizes, names))]
    right = ", ".join(srt)
    rev = ", ".join(reversed(srt))
    sw1 = srt[:]; sw1[0], sw1[1] = sw1[1], sw1[0]
    sw2 = srt[:]; sw2[2], sw2[3] = sw2[3], sw2[2]
    add("angles", SK_ORD, "סדרי את הזוויות מהקטנה לגדולה:", [right, rev, ", ".join(sw1), ", ".join(sw2)], right, angle_svg(sizes, names))
    big = names[sizes.index(max(sizes))]; small = names[sizes.index(min(sizes))]
    add("angles", SK_ORD, "איזו זווית היא הגדולה ביותר?", ["∢" + x for x in names], "∢" + big, angle_svg(sizes, names))
    add("angles", SK_ORD, "איזו זווית היא הקטנה ביותר?", ["∢" + x for x in names], "∢" + small, angle_svg(sizes, names))
# ordering inside a quadrilateral (angles clearly different)
for n, shape in enumerate(["ord1", "ord2", "ord3"]):
    P = G[shape]; A = [angle(P, i) for i in range(4)]
    F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[n % 5])
    for i in range(4): F.arc(i, ARC, 20, None, 3)
    F.letters()
    big, small = max(range(4), key=lambda i: A[i]), min(range(4), key=lambda i: A[i])
    s = sorted(A); assert min(s[k+1]-s[k] for k in range(3)) > 25, (shape, A)
    srt = sorted(range(4), key=lambda i: A[i])
    seq = ", ".join(L[i] for i in srt); rev = ", ".join(L[i] for i in reversed(srt))
    sw = srt[:]; sw[1], sw[2] = sw[2], sw[1]; sw2 = srt[:]; sw2[0], sw2[3] = sw2[3], sw2[0]
    add("angles", SK_ORD, "במרובע אבגד, סדרי את הזוויות מהקטנה לגדולה:", [seq, rev, ", ".join(L[i] for i in sw), ", ".join(L[i] for i in sw2)], seq, wrap(F.svg()))
    add("angles", SK_ORD, "במרובע אבגד, איזו זווית היא הגדולה ביותר?", ["זווית " + L[i] for i in range(4)], "זווית " + L[big], wrap(F.svg()))
    add("angles", SK_ORD, "במרובע אבגד, איזו זווית היא הקטנה ביותר?", ["זווית " + L[i] for i in range(4)], "זווית " + L[small], wrap(F.svg()))

# 3ב: sketch a quadrilateral from angle facts — choose the matching sketch (right angles marked)
def rmarks(P): return lambda F: F.right(right_vertices(P))
def nright(P): return len(right_vertices(P))
def kinds(P): return sorted(kind(angle(P, i)) for i in range(4))
OBT1 = [(1,7),(11,7),(9,2),(5,1)]   # one obtuse, three acute?
A1 = [angle(OBT1, i) for i in range(4)]
SETS = [
  ("איזה סרטוט מתאים: מרובע עם 4 זוויות ישרות?", [G["par"], G["rect"], G["trapR"], G["oneRight"]], 2),
  ("איזה סרטוט מתאים: מרובע עם בדיוק 2 זוויות ישרות?", [G["rect"], G["oneRight"], G["trapR"], G["par"]], 3),
  ("איזה סרטוט מתאים: מרובע עם בדיוק זווית ישרה אחת?", [G["trapR"], G["square"], G["general"], G["oneRight"]], 4),
  ("איזה סרטוט מתאים: מרובע בלי אף זווית ישרה?", [G["trapR"], G["parB"], G["oneRight"], G["tiltRect"]], 2),
]
for q, figs, ans in SETS:
    want = {"4 זוויות": 4, "2 זוויות": 2, "זווית ישרה אחת": 1, "בלי אף": 0}
    k = [v for key, v in want.items() if key in q][0]
    assert [nright(P) == k for P in figs].count(True) == 1 and nright(figs[ans-1]) == k, q
    add("angles", SK_DRAW, q, ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % ans, panels(figs, marks=[rmarks(P) for P in figs]))
# two acute + two obtuse (parallelogram / isosceles trapezoid) vs others
figs = [G["rect"], G["trapR"], G["parB"], G["oneRight"]]
assert [kinds(P) == ["חדה", "חדה", "קהה", "קהה"] for P in figs] == [False, False, True, False]
add("angles", SK_DRAW, "איזה סרטוט מתאים: מרובע עם 2 זוויות חדות ו־2 זוויות קהות?", ["סרטוט 1", "סרטוט 2", "סרטוט 3", "סרטוט 4"], "סרטוט 3", panels(figs, marks=[rmarks(P) for P in figs]))
add("angles", SK_DRAW, "דני רוצה לסרטט מרובע עם בדיוק 3 זוויות ישרות. מה נכון?",
    ["אי אפשר: אם 3 זוויות ישרות, גם הרביעית ישרה", "אפשר, זה ייראה כמו טרפז", "אפשר, זה ייראה כמו מעוין", "אפשר רק אם הצלעות שוות"],
    "אי אפשר: אם 3 זוויות ישרות, גם הרביעית ישרה")
add("angles", SK_DRAW, "מרובע עם 4 זוויות ישרות. איך הוא יכול להיראות?",
    ["מלבן או ריבוע", "רק ריבוע", "טרפז", "מעוין שאינו ריבוע"], "מלבן או ריבוע")
add("angles", SK_DRAW, "סרטטו מרובע עם זוויות ישרות בקודקודים א ו־ד בלבד. איזה מרובע יצא?",
    ["טרפז ישר־זווית", "מלבן", "מעוין", "מקבילית"], "טרפז ישר־זווית")

# ================================================================ 3. parallelogram
SK_PID = "מקביליות: זיהוי"
SK_PDATA = "מקבילית: השלמת נתונים"
SK_PDRAW = "סרטוט: מקבילית, מלבן, מעוין, ריבוע"
SETS = [
  ([G["trap"], G["par"], G["kite"], G["general"]], 2, "par"),
  ([G["parV"], G["trapR"], G["general"], G["trapV"]], 1, "par"),
  ([G["kite"], G["trap"], G["oneRight"], G["parB"]], 4, "par"),
]
for figs, ans, fam in SETS:
    assert [is_family(P, "par") for P in figs].count(True) == 1 and is_family(figs[ans-1], "par")
    add("par", SK_PID, "על דף משבצות: איזה סרטוט הוא מקבילית?", ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % ans, panels(figs))
for figs in ([G["square"], G["rect"], G["rhombus"], G["trap"]], [G["par"], G["kite"], G["tilted"], G["rhombusH"]], [G["general"], G["parB"], G["trapR"], G["tiltRect"]]):
    k = sum(is_family(P, "par") for P in figs)
    add("par", SK_PID, "על דף משבצות: כמה מהמרובעים הם מקביליות?", ["1", "2", "3", "4"], str(k), panels(figs))
add("par", SK_PID, "מהי מקבילית?", ["מרובע עם 2 זוגות של צלעות מקבילות", "מרובע עם זוג אחד בלבד של צלעות מקבילות", "מרובע שכל הצלעות שלו שוות", "מרובע עם 4 זוויות ישרות"], "מרובע עם 2 זוגות של צלעות מקבילות")
add("par", SK_PID, "האם ריבוע הוא מקבילית?", ["כן, יש לו 2 זוגות של צלעות מקבילות", "לא, כי כל הצלעות שלו שוות", "לא, כי יש לו זוויות ישרות", "רק אם מסובבים אותו"], "כן, יש לו 2 זוגות של צלעות מקבילות")

def data_fig(P, fill, labels_side={}, labels_angle={}, ticks=None, right=None, letters=True):
    F = Fig(P, (0, 0, 280, 220), pad=58 if labels_side else 30); F.body(FILLS[fill])
    if ticks: F.ticks(ticks)
    if right: F.right(right)
    for i, t in labels_angle.items(): F.arc(i, ARC if t != "?" else HL, 22, t, 3)
    for i, t in labels_side.items(): F.side_label(i, t, "#8a3a5a" if t != "?" else HL)
    if letters: F.letters()
    return wrap(F.svg())

CM = " ס״מ"
for n, (a, b, acute) in enumerate([(8, 5, 70), (9, 4, 60), (7, 6, 65)]):
    P = para(a*20, b*20, acute); assert classify(P) == "par"
    assert abs(angle(P, 3)-acute) < 1e-6 and abs(angle(P, 1)-acute) < 1e-6
    add("par", SK_PDATA, "במקבילית אבגד: אב = %d ס״מ, בג = %d ס״מ. מה אורך הצלע גד?" % (a, b),
        ["%d%s" % (a, CM), "%d%s" % (b, CM), "%d%s" % (a+b, CM), "%d%s" % (a-b, CM), "%d%s" % (2*a, CM)], "%d%s" % (a, CM),
        data_fig(P, n, {0: "%d%s" % (a, CM), 1: "%d%s" % (b, CM), 2: "?"}))
    add("par", SK_PDATA, "במקבילית אבגד: אב = %d ס״מ, בג = %d ס״מ. מה אורך הצלע אד?" % (a, b),
        ["%d%s" % (b, CM), "%d%s" % (a, CM), "%d%s" % (2*b, CM), "%d%s" % (a+b, CM)], "%d%s" % (b, CM),
        data_fig(P, (n+1) % 5, {0: "%d%s" % (a, CM), 1: "%d%s" % (b, CM), 3: "?"}))
    per = 2*(a+b)
    add("par", SK_PDATA, "במקבילית אבגד: אב = %d ס״מ, בג = %d ס״מ. מה ההיקף של המקבילית?" % (a, b),
        ["%d%s" % (per, CM), "%d%s" % (a+b, CM), "%d%s" % (a*b, CM), "%d%s" % (4*a, CM), "%d%s" % (per+2, CM)], "%d%s" % (per, CM),
        data_fig(P, (n+2) % 5, {0: "%d%s" % (a, CM), 1: "%d%s" % (b, CM)}))
    add("par", SK_PDATA, "במקבילית אבגד זווית ד היא %s. מה גודל זווית ב?" % DEG(acute),
        [DEG(acute), DEG((180-acute)), DEG(90), DEG((2*acute))], DEG(acute),
        data_fig(P, (n+3) % 5, {}, {3: DEG(acute), 1: "?"}))
    add("par", SK_PDATA, "במקבילית אבגד זווית ד היא %s. מה גודל זווית א? (שתי זוויות סמוכות במקבילית יחד %s)" % (DEG(acute), DEG(180)),
        [DEG((180-acute)), DEG(acute), DEG(90), DEG((360-acute))], DEG((180-acute)),
        data_fig(P, (n+4) % 5, {}, {3: DEG(acute), 0: "?"}))
add("par", SK_PDATA, "מה נכון תמיד בכל מקבילית?", ["הזוויות הנגדיות שוות זו לזו", "כל הזוויות ישרות", "כל הצלעות שוות", "יש בה זוג אחד בלבד של צלעות מקבילות"], "הזוויות הנגדיות שוות זו לזו")
P = para(160, 100, 70)
add("par", SK_PDATA, "היקף המקבילית הוא 30 ס״מ, ואב = 10 ס״מ. מה אורך הצלע בג?",
    ["5" + CM, "10" + CM, "20" + CM, "15" + CM], "5" + CM, data_fig(P, 1, {0: "10" + CM, 1: "?"}))

# sketch special parallelograms (7א) — on square paper, with marks
def mk_marks(P):
    c = classify(P); r = right_vertices(P)
    ln = lengths(P)
    if c in ("square", "rhombus"): t = [1, 1, 1, 1]
    elif c in ("rect", "par"): t = [1, 2, 1, 2]
    else: t = None
    return lambda F: (F.right(r), F.ticks(t) if t else None)
SETS = [
  ("איזה סרטוט הוא מעוין שאינו ריבוע?", [G["square"], G["rhombus"], G["rect"], G["par"]], 2, lambda P: classify(P) == "rhombus"),
  ("איזה סרטוט הוא מלבן שאינו ריבוע?", [G["rhombusH"], G["square"], G["parB"], G["rect"]], 4, lambda P: classify(P) == "rect"),
  ("איזה סרטוט הוא ריבוע?", [G["rhombus"], G["tiltRect"], G["tilted"], G["par"]], 3, lambda P: classify(P) == "square"),
  ("איזה סרטוט הוא מקבילית שאין בה זוויות ישרות וגם לא כל הצלעות שוות?", [G["parB"], G["rhombus"], G["rect"], G["trap"]], 1, lambda P: classify(P) == "par"),
  ("איזה סרטוט אינו מקבילית?", [G["square"], G["rhombusH"], G["trapR"], G["tiltRect"]], 3, lambda P: not is_family(P, "par")),
  ("איזה סרטוט הוא מלבן שאינו ריבוע?", [G["tiltRect"], G["tilted"], G["rhombus"], G["parV"]], 1, lambda P: classify(P) == "rect"),
]
for q, figs, ans, pred in SETS:
    assert [pred(P) for P in figs].count(True) == 1 and pred(figs[ans-1]), q
    add("par", SK_PDRAW, q, ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % ans, panels(figs, marks=[mk_marks(P) for P in figs]))
add("par", SK_PDRAW, "אמיליה סרטטה מקבילית ורוצה שתהיה גם מלבן. מה עליה לשנות?",
    ["לדאוג שכל הזוויות יהיו ישרות", "לדאוג שכל הצלעות יהיו שוות", "למחוק זוג אחד של צלעות מקבילות", "לעשות זווית קהה אחת"], "לדאוג שכל הזוויות יהיו ישרות")
add("par", SK_PDRAW, "אמיליה סרטטה מקבילית ורוצה שתהיה גם מעוין. מה עליה לשנות?",
    ["לדאוג שכל הצלעות יהיו שוות", "לדאוג שכל הזוויות יהיו ישרות", "לדאוג שיהיה רק זוג אחד של צלעות מקבילות", "להוסיף צלע חמישית"], "לדאוג שכל הצלעות יהיו שוות")

# ================================================================ 4-6. rectangle / rhombus / square
SK_R = "מלבן: השלמת נתונים"; SK_M = "מעוין: השלמת נתונים"; SK_S = "ריבוע: השלמת נתונים"
R4 = [0, 1, 2, 3]
for n, (a, b) in enumerate([(9, 4), (7, 3), (10, 6)]):
    P = [(0, 0), (a*20, 0), (a*20, b*20), (0, b*20)]; assert classify(P) == "rect"
    add("special", SK_R, "במלבן אבגד: אב = %d ס״מ, בג = %d ס״מ. מה אורך הצלע גד?" % (a, b),
        ["%d%s" % (a, CM), "%d%s" % (b, CM), "%d%s" % (a+b, CM), "%d%s" % (2*a, CM)], "%d%s" % (a, CM),
        data_fig(P, n, {0: "%d%s" % (a, CM), 1: "%d%s" % (b, CM), 2: "?"}, right=R4))
    per = 2*(a+b)
    add("special", SK_R, "במלבן אבגד: אב = %d ס״מ, בג = %d ס״מ. מה ההיקף של המלבן?" % (a, b),
        ["%d%s" % (per, CM), "%d%s" % (a+b, CM), "%d%s" % (a*b, CM), "%d%s" % (4*a, CM), "%d%s" % (per+2, CM)], "%d%s" % (per, CM),
        data_fig(P, (n+1) % 5, {0: "%d%s" % (a, CM), 1: "%d%s" % (b, CM)}, right=R4))
P = [(0, 0), (160, 0), (160, 80), (0, 80)]
add("special", SK_R, "במלבן אבגד, מה גודל זווית ג?", [DEG(90), DEG(45), DEG(180), DEG(60)], DEG(90), data_fig(P, 2, {}, {2: "?"}, right=[0, 1, 3]))
add("special", SK_R, "היקף מלבן הוא 20 ס״מ. אורך אחת הצלעות 6 ס״מ. מה אורך הצלע הסמוכה לה?",
    ["4" + CM, "6" + CM, "14" + CM, "8" + CM], "4" + CM, data_fig([(0, 0), (150, 0), (150, 100), (0, 100)], 3, {0: "6" + CM, 1: "?"}, right=R4))
add("special", SK_R, "מה נכון תמיד בכל מלבן?", ["הצלעות הנגדיות שוות ו־4 הזוויות ישרות", "כל 4 הצלעות שוות", "יש בו רק 2 זוויות ישרות", "יש בו זוג אחד בלבד של צלעות מקבילות"], "הצלעות הנגדיות שוות ו־4 הזוויות ישרות")
add("special", SK_R, "במלבן אבגד אד = 5 ס״מ. איזו צלע נוספת אורכה בטוח 5 ס״מ?", ["בג", "אב", "גד", "אין כזו"], "בג",
    data_fig([(0, 0), (170, 0), (170, 100), (0, 100)], 4, {3: "5" + CM}, right=R4))

def rhombus(s, acute):
    t = math.radians(acute); dx, h = s*math.cos(t), s*math.sin(t)
    return [(dx, 0), (dx+s, 0), (s, h), (0, h)]     # acute angles at ב and ד
for n, (s, ac) in enumerate([(6, 60), (7, 70), (5, 50)]):
    P = rhombus(s*20, ac); assert classify(P) == "rhombus" and abs(angle(P, 3)-ac) < 1e-6
    add("special", SK_M, "במעוין אבגד: אב = %d ס״מ. מה אורך הצלע בג?" % s,
        ["%d%s" % (s, CM), "%d%s" % (2*s, CM), "%d%s" % (4*s, CM), "%d%s" % (s+2, CM)], "%d%s" % (s, CM),
        data_fig(P, n, {0: "%d%s" % (s, CM), 1: "?"}, ticks=[1, 1, 1, 1]))
    add("special", SK_M, "במעוין אבגד: אב = %d ס״מ. מה ההיקף של המעוין?" % s,
        ["%d%s" % (4*s, CM), "%d%s" % (2*s, CM), "%d%s" % (s*s, CM), "%d%s" % (s+4, CM), "%d%s" % (3*s, CM)], "%d%s" % (4*s, CM),
        data_fig(P, (n+1) % 5, {0: "%d%s" % (s, CM)}, ticks=[1, 1, 1, 1]))
    add("special", SK_M, "במעוין אבגד זווית ד היא %s. מה גודל זווית ב?" % DEG(ac),
        [DEG(ac), DEG((180-ac)), DEG(90), DEG((2*ac))], DEG(ac),
        data_fig(P, (n+2) % 5, {}, {3: DEG(ac), 1: "?"}, ticks=[1, 1, 1, 1]))
P = rhombus(120, 60)
add("special", SK_M, "במעוין אבגד זווית ד היא " + DEG(60) + ". מה גודל זווית א? (שתי זוויות סמוכות יחד " + DEG(180) + ")",
    [DEG(120), DEG(60), DEG(90), DEG(300)], DEG(120), data_fig(P, 3, {}, {3: DEG(60), 0: "?"}, ticks=[1, 1, 1, 1]))
add("special", SK_M, "היקף מעוין הוא 24 ס״מ. מה אורך כל צלע?", ["6" + CM, "12" + CM, "4" + CM, "8" + CM], "6" + CM,
    data_fig(rhombus(120, 65), 4, {0: "?"}, ticks=[1, 1, 1, 1]))
add("special", SK_M, "מה נכון תמיד בכל מעוין?", ["כל הצלעות שוות והזוויות הנגדיות שוות", "כל הזוויות ישרות", "יש בו זוג אחד בלבד של צלעות מקבילות", "רק שתי צלעות שוות"], "כל הצלעות שוות והזוויות הנגדיות שוות")

for n, s in enumerate([5, 8, 7]):
    P = [(0, 0), (s*20, 0), (s*20, s*20), (0, s*20)]; assert classify(P) == "square"
    add("special", SK_S, "בריבוע אבגד: אב = %d ס״מ. מה אורך הצלע אד?" % s,
        ["%d%s" % (s, CM), "%d%s" % (2*s, CM), "%d%s" % (4*s, CM), "%d%s" % (s+1, CM)], "%d%s" % (s, CM),
        data_fig(P, n, {0: "%d%s" % (s, CM), 3: "?"}, ticks=[1, 1, 1, 1], right=R4))
    add("special", SK_S, "בריבוע אבגד: אב = %d ס״מ. מה ההיקף של הריבוע?" % s,
        ["%d%s" % (4*s, CM), "%d%s" % (2*s, CM), "%d%s" % (s*s, CM), "%d%s" % (s+4, CM), "%d%s" % (3*s, CM)], "%d%s" % (4*s, CM),
        data_fig(P, (n+1) % 5, {0: "%d%s" % (s, CM)}, ticks=[1, 1, 1, 1], right=R4))
P = [(0, 0), (120, 0), (120, 120), (0, 120)]
add("special", SK_S, "בריבוע אבגד, מה גודל זווית ב?", [DEG(90), DEG(45), DEG(180), DEG(360)], DEG(90), data_fig(P, 2, {}, {1: "?"}, ticks=[1, 1, 1, 1], right=[0, 2, 3]))
add("special", SK_S, "היקף ריבוע הוא 36 ס״מ. מה אורך כל צלע?", ["9" + CM, "18" + CM, "6" + CM, "12" + CM], "9" + CM, data_fig(P, 3, {0: "?"}, ticks=[1, 1, 1, 1], right=R4))
add("special", SK_S, "מה נכון תמיד בכל ריבוע?", ["כל הצלעות שוות וכל הזוויות ישרות", "רק הצלעות הנגדיות שוות, והזוויות לא ישרות", "יש בו 2 זוויות חדות", "יש בו זוג אחד בלבד של צלעות מקבילות"], "כל הצלעות שוות וכל הזוויות ישרות")

# ================================================================ 7. family
SK_FAM = "מרובעים: מי הוא גם מי"
FAM = [
  ("מקבילית שיש לה זווית ישרה היא תמיד…", ["מלבן", "מעוין", "טרפז", "ריבוע"], "מלבן"),
  ("מקבילית שכל הצלעות שלה שוות היא תמיד…", ["מעוין", "מלבן", "טרפז", "ריבוע"], "מעוין"),
  ("מלבן שכל הצלעות שלו שוות הוא…", ["ריבוע", "מעוין שאינו ריבוע", "טרפז", "מקבילית שאינה מלבן"], "ריבוע"),
  ("מעוין שיש לו זווית ישרה הוא…", ["ריבוע", "מלבן שאינו ריבוע", "טרפז", "מקבילית שאינה מעוין"], "ריבוע"),
  ("מה נכון לגבי ריבוע?", ["הוא גם מלבן וגם מעוין", "הוא מלבן, אבל לא מעוין", "הוא מעוין, אבל לא מלבן", "הוא לא מקבילית"], "הוא גם מלבן וגם מעוין"),
  ("איזה מרובע אינו מקבילית?", ["טרפז", "מעוין", "מלבן", "ריבוע"], "טרפז"),
  ("מה משותף לכל המקביליות (גם למלבן, למעוין ולריבוע)?", ["2 זוגות של צלעות מקבילות", "4 זוויות ישרות", "כל הצלעות שוות", "זוג אחד בלבד של צלעות מקבילות"], "2 זוגות של צלעות מקבילות"),
  ("איזו תכונה יש לריבוע ולמעוין, אבל לא תמיד למלבן?", ["כל הצלעות שוות", "4 זוויות ישרות", "2 זוגות של צלעות מקבילות", "הצלעות הנגדיות שוות"], "כל הצלעות שוות"),
  ("איזו תכונה יש לריבוע ולמלבן, אבל לא תמיד למעוין?", ["4 זוויות ישרות", "כל הצלעות שוות", "2 זוגות של צלעות מקבילות", "הזוויות הנגדיות שוות"], "4 זוויות ישרות"),
  ("איזה משפט לא נכון?", ["כל מלבן הוא ריבוע", "כל ריבוע הוא מעוין", "כל מעוין הוא מקבילית", "כל מלבן הוא מקבילית"], "כל מלבן הוא ריבוע"),
  ("איזה משפט לא נכון?", ["כל מעוין הוא ריבוע", "כל ריבוע הוא מלבן", "כל ריבוע הוא מקבילית", "כל מעוין הוא מקבילית"], "כל מעוין הוא ריבוע"),
  ("איזה משפט נכון?", ["יש מעוינים שהם גם מלבנים", "כל מעוין הוא מלבן", "אף מלבן אינו מעוין", "כל מקבילית היא מלבן"], "יש מעוינים שהם גם מלבנים"),
  ("איזה משפט נכון?", ["כל ריבוע הוא גם מלבן, גם מעוין וגם מקבילית", "כל מקבילית היא ריבוע", "כל טרפז הוא מקבילית", "מלבן אינו מקבילית"], "כל ריבוע הוא גם מלבן, גם מעוין וגם מקבילית"),
]
for q, o, a in FAM: add("family", SK_FAM, q, o, a)
for n, (shape, ans, opts) in enumerate([
    ("square", "ריבוע, מלבן, מעוין ומקבילית", ["ריבוע, מלבן, מעוין ומקבילית", "ריבוע ומלבן בלבד", "ריבוע בלבד", "ריבוע ומעוין בלבד"]),
    ("rect", "מלבן ומקבילית", ["מלבן ומקבילית", "מלבן, ריבוע ומקבילית", "מלבן בלבד", "מלבן ומעוין"]),
    ("rhombus", "מעוין ומקבילית", ["מעוין ומקבילית", "מעוין, ריבוע ומקבילית", "מעוין בלבד", "מעוין ומלבן"])]):
    P = G[shape]; F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[n]).right(right_vertices(P)).ticks([1, 1, 1, 1] if shape != "rect" else [1, 2, 1, 2])
    fam = [nm for nm, k in [("ריבוע", "square"), ("מלבן", "rect"), ("מעוין", "rhombus"), ("מקבילית", "par")] if is_family(P, k)]
    assert set(fam) == set(re.split(r", | ו", ans)), (shape, fam, ans)
    add("family", SK_FAM, "אילו שמות מתאימים לצורה הזו? בחרי את התשובה השלמה.", opts, ans, wrap(F.svg()))
for figs, fam, nm in ([G["square"], G["rect"], G["rhombus"], G["par"]], "rect", "מלבנים"), ([G["square"], G["rect"], G["rhombus"], G["par"]], "rhombus", "מעוינים"), \
                     ([G["tilted"], G["trapR"], G["rhombusH"], G["parB"]], "par", "מקביליות"), ([G["tiltRect"], G["tilted"], G["rhombus"], G["trap"]], "rect", "מלבנים"):
    k = sum(is_family(P, fam) for P in figs)
    add("family", SK_FAM, "כמה מהצורות בציור הן %s? (שימי לב לסימנים)" % nm, ["1", "2", "3", "4"], str(k), panels(figs, marks=[mk_marks(P) for P in figs]))

# family tree picture
tree = ('<rect x="100" y="8" width="120" height="34" rx="12" fill="#f1ecff" stroke="#333"/><text x="160" y="31" font-size="16" font-weight="700" text-anchor="middle">מקבילית</text>'
        '<rect x="20" y="78" width="110" height="34" rx="12" fill="#e8f7ff" stroke="#333"/><text x="75" y="101" font-size="16" font-weight="700" text-anchor="middle">מעוין</text>'
        '<rect x="190" y="78" width="110" height="34" rx="12" fill="#eefaf6" stroke="#333"/><text x="245" y="101" font-size="16" font-weight="700" text-anchor="middle">מלבן</text>'
        '<rect x="110" y="148" width="100" height="34" rx="12" fill="#fff0cf" stroke="#333"/><text x="160" y="171" font-size="16" font-weight="700" text-anchor="middle">?</text>'
        '<g stroke="#333" stroke-width="2"><line x1="140" y1="42" x2="85" y2="78"/><line x1="180" y1="42" x2="235" y2="78"/><line x1="85" y1="112" x2="140" y2="148"/><line x1="235" y1="112" x2="180" y2="148"/></g>')
add("family", SK_FAM, "בעץ המשפחה של המרובעים, מי נמצא גם מתחת למעוין וגם מתחת למלבן?", ["ריבוע", "טרפז", "מקבילית", "משולש"], "ריבוע", wrap(tree, 320, 190, 320))

# ================================================================ straight angle (זווית שטוחה) + angle kinds
SK_KIND = "זוויות: חדה, ישרה, קהה, שטוחה"
def kind4(d):
    if abs(d-180) < 1e-9: return "שטוחה"
    if abs(d-90) < 1e-9: return "ישרה"
    return "חדה" if d < 90 else "קהה"
def one_angle(deg, box, rot=0, arm=None):
    """a single angle (vertex dot, two rays, arc; right-angle square at 90) inside box."""
    x0, y0, w, h = box
    r = arm or min(w*0.42, h*0.8)
    t1, t2 = math.radians(rot), math.radians(rot+deg)
    cx = x0 + w/2 - r*(math.cos(t1)+math.cos(t2))/4
    cy = y0 + h*0.62 + r*(math.sin(t1)+math.sin(t2))/4
    if deg == 180: cy = y0 + h*0.62
    p1 = (cx+r*math.cos(t1), cy-r*math.sin(t1)); p2 = (cx+r*math.cos(t2), cy-r*math.sin(t2))
    o = ['<polyline points="%s,%s %s,%s %s,%s" fill="none" stroke="#333" stroke-width="2.6" stroke-linecap="round"/>' % (f(p1[0]), f(p1[1]), f(cx), f(cy), f(p2[0]), f(p2[1]))]
    if abs(deg-90) < 1e-9:
        s_ = 12; u = (math.cos(t1), -math.sin(t1)); v = (math.cos(t2), -math.sin(t2))
        o.append('<polyline points="%s,%s %s,%s %s,%s" fill="none" stroke="#333" stroke-width="1.8"/>' % (
            f(cx+u[0]*s_), f(cy+u[1]*s_), f(cx+u[0]*s_+v[0]*s_), f(cy+u[1]*s_+v[1]*s_), f(cx+v[0]*s_), f(cy+v[1]*s_)))
    else:
        ar = 18; a1 = (cx+ar*math.cos(t1), cy-ar*math.sin(t1)); a2 = (cx+ar*math.cos(t2), cy-ar*math.sin(t2))
        o.append('<path d="M%s,%s A%d,%d 0 %d 0 %s,%s" fill="none" stroke="%s" stroke-width="3"/>' % (f(a1[0]), f(a1[1]), ar, ar, 1 if deg > 180 else 0, f(a2[0]), f(a2[1]), ARC))
    o.append('<circle cx="%s" cy="%s" r="3.5" fill="#333"/>' % (f(cx), f(cy)))
    return "".join(o)
def angle_panels(degs, rots):
    W, H = 320, 220; cw, ch = W/2, H/2; o = []
    for k, (d, ro) in enumerate(zip(degs, rots)):
        r_, c = divmod(k, 2); x0 = W-(c+1)*cw
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="#fffdfa" stroke="#efe7e0"/>' % (f(x0+2), f(r_*ch+2), f(cw-4), f(ch-4)))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r_*ch+15), f(x0+cw-16), f(r_*ch+19.5), k+1))
        o.append(one_angle(d, (x0+10, r_*ch+18, cw-20, ch-26), ro, arm=52))
    return wrap("".join(o), W, H, 320)
KOPTS = ["חדה", "ישרה", "קהה", "שטוחה"]
for d, ro in [(180, 0), (180, 20), (180, -15), (150, 0), (90, 30), (40, 10), (120, -20), (180, 90)]:
    add("angles", SK_KIND, "מה סוג הזווית בציור?", KOPTS, kind4(d), wrap(one_angle(d, (20, 10, 240, 170), ro, arm=90), 280, 200))
for want, degs, rots in [("שטוחה", [150, 180, 90, 60], [0, 0, 10, 0]), ("שטוחה", [120, 90, 45, 180], [0, 20, 0, 25]),
                         ("קהה", [180, 130, 90, 30], [0, 0, 0, 20]), ("ישרה", [60, 150, 90, 180], [0, 0, 25, 0]),
                         ("חדה", [100, 180, 90, 35], [0, 0, 0, 15])]:
    assert [kind4(d) for d in degs].count(want) == 1
    ans = [kind4(d) for d in degs].index(want)+1
    add("angles", SK_KIND, "באיזה סרטוט יש זווית %s?" % want, ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % ans, angle_panels(degs, rots))
add("angles", SK_KIND, "כמה מעלות יש בזווית שטוחה?", [DEG(180), DEG(90), DEG(360), DEG(100)], DEG(180))
add("angles", SK_KIND, "כמה מעלות יש בזווית ישרה?", [DEG(90), DEG(180), DEG(45), DEG(100)], DEG(90))
add("angles", SK_KIND, "זווית שטוחה שווה ל…", ["2 זוויות ישרות", "זווית ישרה אחת", "3 זוויות ישרות", "זווית חדה"], "2 זוויות ישרות")
add("angles", SK_KIND, "איך נראית זווית שטוחה?", ["שתי השוקיים יוצרות קו ישר אחד", "יש ריבוע קטן בפינה", "היא צרה וחדה", "היא קצת יותר גדולה מזווית ישרה"], "שתי השוקיים יוצרות קו ישר אחד")
add("angles", SK_KIND, "זווית של %s היא זווית…" % DEG(120), ["קהה", "חדה", "ישרה", "שטוחה"], "קהה")
add("angles", SK_KIND, "זווית של %s היא זווית…" % DEG(30), ["חדה", "קהה", "ישרה", "שטוחה"], "חדה")
for sizes, names in [([180, 45, 120, 90], ["א", "ב", "ג", "ד"]), ([90, 180, 30, 135], ["ה", "ו", "ז", "ח"])]:
    srt = [nm for _, nm in sorted(zip(sizes, names))]
    right = ", ".join(srt); rev = ", ".join(reversed(srt))
    sw1 = srt[:]; sw1[2], sw1[3] = sw1[3], sw1[2]; sw2 = srt[:]; sw2[0], sw2[1] = sw2[1], sw2[0]
    add("angles", SK_ORD, "סדרי את הזוויות מהקטנה לגדולה:", [right, rev, ", ".join(sw1), ", ".join(sw2)], right, angle_svg(sizes, names))
    big = names[sizes.index(max(sizes))]
    add("angles", SK_ORD, "איזו זווית היא הגדולה ביותר?", ["∢" + x for x in names], "∢" + big, angle_svg(sizes, names))

# ================================================================ triangles (by angles + by sides, double naming)
SK_TA = "משולשים: לפי זוויות"; SK_TS = "משולשים: לפי צלעות"; SK_TD = "משולשים: שם לפי זוויות וצלעות"
def tri_angle(T, i):
    u, v = vec(T[i], T[i-1]), vec(T[i], T[(i+1) % 3])
    return math.degrees(math.acos(max(-1, min(1, dot(u, v)/(norm(u)*norm(v))))))
def tri_class(T):
    A = [tri_angle(T, i) for i in range(3)]; Ls = [norm(vec(T[i], T[(i+1) % 3])) for i in range(3)]
    mx = max(A)
    assert abs(mx-90) < 1e-6 or abs(mx-90) > 12, A           # never "almost right"
    ka = "ישר־זווית" if abs(mx-90) < 1e-6 else ("קהה־זווית" if mx > 90 else "חד־זווית")
    eqp = sum(eq(Ls[i], Ls[j]) for i in range(3) for j in range(i+1, 3))
    if eqp == 0: assert min(abs(Ls[i]-Ls[j]) for i in range(3) for j in range(i+1, 3)) > 0.09*max(Ls), Ls  # clearly different
    ks = "שווה צלעות" if eqp == 3 else ("שווה שוקיים" if eqp == 1 else "שונה צלעות")
    return ka, ks, A, Ls
def tri_from_angles(a, b, base=1.0, rot=0):
    """triangle with base angles a (left) and b (right), y-down; rotated by rot degrees."""
    c = 180-a-b; L1 = base*math.sin(math.radians(b))/math.sin(math.radians(c))
    P = [(0.0, 0.0), (base, 0.0), (L1*math.cos(math.radians(a)), -L1*math.sin(math.radians(a)))]
    t = math.radians(rot)
    return [(x*math.cos(t)-y*math.sin(t), x*math.sin(t)+y*math.cos(t)) for x, y in P]
def tri_svg(T, fill=0, box=(0, 0, 280, 210), W=280, H=210, inner=False):
    x0, y0, w, h = box; pad = 26
    xs = [p[0] for p in T]; ys = [p[1] for p in T]
    sc = min((w-2*pad)/(max(xs)-min(xs)), (h-2*pad)/(max(ys)-min(ys)))
    cx, cy = (max(xs)+min(xs))/2, (max(ys)+min(ys))/2
    p = [(x0+w/2+(x-cx)*sc, y0+h/2+(y-cy)*sc) for x, y in T]
    o = ['<polygon points="%s" fill="%s" stroke="#333" stroke-width="2.5" stroke-linejoin="round"/>' % (" ".join(f(a)+","+f(b) for a, b in p), FILLS[fill % 5])]
    ka, ks, A, Ls = tri_class(T)
    # equal-side ticks: group equal sides
    groups = [0, 0, 0]
    if ks == "שווה צלעות": groups = [1, 1, 1]
    elif ks == "שווה שוקיים":
        for i in range(3):
            for j in range(i+1, 3):
                if eq(Ls[i], Ls[j]): groups[i] = groups[j] = 1
    for i, k in enumerate(groups):
        if not k: continue
        (x1, y1), (x2, y2) = p[i], p[(i+1) % 3]
        Ln = math.hypot(x2-x1, y2-y1); nx, ny = -(y2-y1)/Ln, (x2-x1)/Ln; mx, my = (x1+x2)/2, (y1+y2)/2
        o.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#333" stroke-width="2"/>' % (f(mx-nx*7), f(my-ny*7), f(mx+nx*7), f(my+ny*7)))
    for i in range(3):
        if abs(A[i]-90) < 1e-6:
            V = p[i]; a, b = p[i-1], p[(i+1) % 3]
            u = vec(V, a); v = vec(V, b); u = (u[0]/norm(u), u[1]/norm(u)); v = (v[0]/norm(v), v[1]/norm(v)); s_ = 12
            o.append('<polyline points="%s,%s %s,%s %s,%s" fill="none" stroke="#333" stroke-width="1.8"/>' % (
                f(V[0]+u[0]*s_), f(V[1]+u[1]*s_), f(V[0]+u[0]*s_+v[0]*s_), f(V[1]+u[1]*s_+v[1]*s_), f(V[0]+v[0]*s_), f(V[1]+v[1]*s_)))
    return "".join(o) if inner else wrap("".join(o), W, H)
TRIS = [  # (base angles a, b, rotation) — intended class is verified by tri_class
    (60, 60, 0), (60, 60, 180), (60, 60, 15),                 # חד־זווית, שווה צלעות
    (70, 70, 0), (65, 65, 180), (75, 75, 90),                 # חד־זווית, שווה שוקיים
    (45, 45, 0), (45, 45, 180), (45, 45, 45),                 # ישר־זווית, שווה שוקיים
    (30, 30, 0), (25, 25, 180), (35, 35, 20),                 # קהה־זווית, שווה שוקיים
    (45, 75, 0), (60, 75, 160), (45, 60, 10),                 # חד־זווית, שונה צלעות
    (90, 35, 0), (90, 55, 180), (30, 60, 0),                  # ישר־זווית, שונה צלעות
    (20, 40, 0), (25, 50, 180), (110, 40, 0),                 # קהה־זווית, שונה צלעות
]
POSSIBLE = ["חד־זווית ושווה צלעות", "חד־זווית ושווה שוקיים", "ישר־זווית ושווה שוקיים", "קהה־זווית ושווה שוקיים",
            "חד־זווית ושונה צלעות", "ישר־זווית ושונה צלעות", "קהה־זווית ושונה צלעות"]
IMPOSSIBLE = ["ישר־זווית ושווה צלעות", "קהה־זווית ושווה צלעות"]
import random as _r
_rng = _r.Random(41)
seen_kind = {}
for n, (a, b, ro) in enumerate(TRIS):
    T = tri_from_angles(a, b, rot=ro); ka, ks, A, Ls = tri_class(T)
    full = ka + " ו" + ks
    assert full in POSSIBLE, full
    k = seen_kind.get(full, 0); seen_kind[full] = k+1
    svg = tri_svg(T, n)
    if k == 0:
        add("tri", SK_TA, "איך נקרא המשולש לפי הזוויות?", ["חד־זווית", "ישר־זווית", "קהה־זווית"], ka, svg)
    if k == 1:
        add("tri", SK_TS, "איך נקרא המשולש לפי הצלעות? (שימי לב לסימנים)", ["שווה צלעות", "שווה שוקיים", "שונה צלעות"], ks, svg)
    # double name on every figure; distractors: other POSSIBLE names, never an impossible one,
    # and for an equilateral never "שווה שוקיים" (not wrong, just not the exact name)
    pool = [x for x in POSSIBLE if x != full and not (ks == "שווה צלעות" and x == "חד־זווית ושווה שוקיים")]
    same_a = [x for x in pool if x.startswith(ka)]; same_s = [x for x in pool if x.endswith(ks)]
    d = (same_a[:1] + same_s[:1]); rest = [x for x in pool if x not in d]; _rng.shuffle(rest)
    opts = [full] + d + rest[:3-len(d)]
    add("tri", SK_TD, "כתבי את שם המשולש לפי הזוויות ולפי הצלעות. איזה שם מתאים?", opts, full, svg)
# facts / words
add("tri", SK_TD, "איזה משולש אי אפשר לסרטט?", ["ישר־זווית ושווה צלעות", "ישר־זווית ושווה שוקיים", "קהה־זווית ושווה שוקיים", "חד־זווית ושווה צלעות"], "ישר־זווית ושווה צלעות")
add("tri", SK_TD, "איזה משולש אי אפשר לסרטט?", ["קהה־זווית ושווה צלעות", "קהה־זווית ושונה צלעות", "ישר־זווית ושונה צלעות", "חד־זווית ושווה שוקיים"], "קהה־זווית ושווה צלעות")
add("tri", SK_TD, "במשולש יש זווית של %s ושתי צלעות שוות. מה שמו?" % DEG(90), ["ישר־זווית ושווה שוקיים", "ישר־זווית ושונה צלעות", "חד־זווית ושווה שוקיים", "קהה־זווית ושווה שוקיים"], "ישר־זווית ושווה שוקיים")
add("tri", SK_TD, "במשולש יש זווית קהה, וכל הצלעות באורכים שונים. מה שמו?", ["קהה־זווית ושונה צלעות", "קהה־זווית ושווה שוקיים", "חד־זווית ושונה צלעות", "ישר־זווית ושונה צלעות"], "קהה־זווית ושונה צלעות")
add("tri", SK_TD, "במשולש כל שלוש הצלעות שוות. מה שמו המלא?", ["חד־זווית ושווה צלעות", "ישר־זווית ושונה צלעות", "קהה־זווית ושווה שוקיים", "חד־זווית ושונה צלעות"], "חד־זווית ושווה צלעות")
add("tri", SK_TA, "במשולש שווה צלעות, כל הזוויות הן…", ["חדות", "ישרות", "קהות", "שטוחות"], "חדות")
add("tri", SK_TA, "כמה זוויות ישרות יכולות להיות במשולש?", ["לכל היותר אחת", "שתיים", "שלוש", "ארבע"], "לכל היותר אחת")
add("tri", SK_TA, "במשולש ישר־זווית, שתי הזוויות האחרות הן תמיד…", ["חדות", "ישרות", "קהות", "שטוחות"], "חדות")
add("tri", SK_TS, "משולש שיש בו בדיוק שתי צלעות שוות נקרא…", ["שווה שוקיים", "שווה צלעות", "שונה צלעות"], "שווה שוקיים")
add("tri", SK_TS, "משולש שכל הצלעות שלו באורכים שונים נקרא…", ["שונה צלעות", "שווה שוקיים", "שווה צלעות"], "שונה צלעות")
# which sketch
def tri_panels(Ts):
    W, H = 320, 230; cw, ch = W/2, H/2; o = []
    for k, T in enumerate(Ts):
        r_, c = divmod(k, 2); x0 = W-(c+1)*cw
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="none" stroke="#efe7e0"/>' % (f(x0+2), f(r_*ch+2), f(cw-4), f(ch-4)))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r_*ch+15), f(x0+cw-16), f(r_*ch+19.5), k+1))
        o.append(tri_svg(T, k, box=(x0+4, r_*ch+16, cw-8, ch-18), inner=True))
    return wrap("".join(o), W, H, 320)
for want, specs in [("ישר־זווית ושווה שוקיים", [(60, 60, 0), (45, 45, 0), (90, 35, 0), (30, 30, 0)]),
                    ("קהה־זווית ושווה שוקיים", [(30, 30, 0), (70, 70, 0), (20, 40, 0), (45, 45, 180)]),
                    ("חד־זווית ושווה צלעות", [(70, 70, 0), (45, 75, 0), (60, 60, 0), (45, 45, 0)]),
                    ("ישר־זווית ושונה צלעות", [(45, 45, 0), (45, 75, 0), (25, 25, 180), (90, 35, 0)])]:
    Ts = [tri_from_angles(a, b, rot=ro) for a, b, ro in specs]
    names = [tri_class(T)[0] + " ו" + tri_class(T)[1] for T in Ts]
    assert names.count(want) == 1, (want, names)
    add("tri", SK_TD, "איזה משולש הוא %s?" % want.replace(" ו", " ו"), ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % (names.index(want)+1), tri_panels(Ts))

# ================================================================ «מידע» box wording (board 30.11)
add("par", SK_PDATA, "מה נכון לגבי זוג צלעות נגדיות במקבילית?", ["הן שוות ומקבילות", "הן נפגשות בקודקוד", "הן מאונכות", "אחת תמיד ארוכה מהשנייה"], "הן שוות ומקבילות")
add("special", SK_S, "ריבוע – מה נכון לגבי הצלעות והזוויות?", ["כל הצלעות שוות וכל הזוויות ישרות (" + DEG(90) + ")", "רק הצלעות הנגדיות שוות", "כל הזוויות חדות", "יש בו זווית שטוחה"], "כל הצלעות שוות וכל הזוויות ישרות (" + DEG(90) + ")")
add("special", SK_M, "מעוין – כמה צלעות שוות יש בו?", ["4", "2", "3", "אין צלעות שוות"], "4")
add("sides", SK_OA, "צלעות סמוכות הן צלעות ש…", ["יש להן קודקוד משותף", "נמצאות זו מול זו", "תמיד מקבילות", "תמיד שוות"], "יש להן קודקוד משותף")

# ================================================================ Orly's worksheet 1.12 («צלעות וזוויות במרובעים», קלחשבון) — et "sheet"
SK_ABCD = "מרובעים: צלעות במרובע ABCD"
SK_NPAR = "מרובעים: כמה זוגות של צלעות מקבילות"
SK_PROT = "זוויות: מדידה במד זווית"
SK_CNT = "זוויות: כמה חדות, ישרות וקהות במרובע"
SK_TAB = "מרובעים: טבלת תכונות"
SK_TF = "מרובעים: נכון או לא נכון ותיקון"
SK_CLUE = "מרובעים: חידות לפי רמזים"
SK_CLAIM = "מרובעים: בודקים טענה"
SK_COND = "סרטוט: מרובע לפי תנאים"
SK_COMP = "סרטוט: משלימים מרובע משתי צלעות"
LAT = ["A", "B", "C", "D"]
def lat_side(i): return "".join(sorted([LAT[i], LAT[(i+1) % 4]]))
LS = [lat_side(i) for i in range(4)]
# sec 1 — the sheet's rectangle ABCD and other shapes, one correct option each
def abcd_item(P, fill, prompt_kind, i, grid=False, marks=True):
    F = Fig(P, (0, 0, 280, 220), grid=grid); F.body(FILLS[fill % 5])
    if marks: F.right(right_vertices(P))
    F.hl_side(i).letters(LAT)
    me = lat_side(i); others = [lat_side(j) for j in range(4) if j != i]
    adj = [lat_side((i+1) % 4), lat_side((i+3) % 4)]; opp = lat_side((i+2) % 4)
    par = [lat_side(j) for j in range(4) if j != i and is_par(P, i, j)]
    perp = [lat_side(j) for j in range(4) if j != i and is_perp(P, i, j)]
    diag = ["AC", "BD"]
    if prompt_kind == "adj":
        ans = adj[n_pick[0] % 2]; n_pick[0] += 1
        opts = [ans, opp] + diag; q = "איזו צלע סמוכה לצלע %s?" % me
    elif prompt_kind == "opp":
        ans = opp; opts = [ans] + adj + diag[:1]; q = "איזו צלע נגדית לצלע %s?" % me
    elif prompt_kind == "par":
        ans = par[0] if par else "אין צלע מקבילה"; opts = others + ["אין צלע מקבילה"]; q = "איזו צלע מקבילה לצלע %s?" % me
    else:
        assert perp, "perp"
        ans = perp[n_pick[0] % len(perp)]; n_pick[0] += 1
        opts = [ans] + [x for x in others if x not in perp] + diag
        q = "איזו צלע מאונכת לצלע %s?" % me
    opts = list(dict.fromkeys(opts))[:4]
    add("sheet", SK_ABCD, q + " (הצלע הצבועה)", opts, ans, wrap(F.svg()))
n_pick = [0]
R_ABCD = [(0, 0), (190, 0), (190, 120), (0, 120)]
for kind_, i in [("adj", 0), ("opp", 0), ("par", 1), ("perp", 2), ("adj", 2), ("perp", 0)]:
    abcd_item(R_ABCD, 2, kind_, i)
for shape, kind_, i in [("trapR", "perp", 0), ("trapR", "par", 0), ("par", "par", 1), ("general", "par", 1), ("parB", "opp", 3), ("trap", "adj", 1)]:
    abcd_item(G[shape], {"trapR": 0, "par": 1, "general": 3, "parB": 4, "trap": 1}[shape], kind_, i, grid=shape in ("general", "par"), marks=shape not in ("general", "par"))
F = Fig(R_ABCD, (0, 0, 280, 220)); F.body(FILLS[2]).right([0, 1, 2, 3]).letters(LAT)
add("sheet", SK_ABCD, "במלבן ABCD, אילו שתי צלעות סמוכות לצלע AB?", ["AD ו־BC", "CD בלבד", "BC ו־CD", "AC ו־BD"], "AD ו־BC", wrap(F.svg()))
add("sheet", SK_ABCD, "במלבן ABCD, אילו צלעות מאונכות לצלע CD?", ["BC ו־AD", "AB בלבד", "AB ו־BC", "אין צלע מאונכת"], "BC ו־AD", wrap(F.svg()))

# secs 2–3, 10ב — how many parallel pairs, with «אין»; exactly one pair = trapezoid
NP = ["אין", "זוג אחד", "שני זוגות", "ארבעה זוגות"]
def npar(P): return int(is_par(P, 0, 2)) + int(is_par(P, 1, 3))
for n, shape in enumerate(["rect", "par", "trap", "kite", "general", "trapR", "rhombus", "ord3"]):
    P = G[shape]; F = Fig(P, (0, 0, 280, 220), grid=True); F.body(FILLS[n % 5])
    add("sheet", SK_NPAR, "כמה זוגות של צלעות מקבילות יש במרובע? אם אין זוגות – «אין».", NP, NP[npar(P)], wrap(F.svg()))
for figs, want in [([G["kite"], G["par"], G["trapR"], G["rect"]], 1), ([G["parB"], G["ord1"], G["square"], G["trap"]], 1), ([G["trapV"], G["rhombusH"], G["general"], G["kite"]], 2)]:
    hits = [npar(P) == want for P in figs]; assert hits.count(True) == 1
    q = "באיזה מרובע יש בדיוק זוג אחד של צלעות מקבילות?" if want == 1 else "באיזה מרובע יש שני זוגות של צלעות מקבילות?"
    add("sheet", SK_NPAR, q, ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % (hits.index(True)+1), panels(figs))
add("sheet", SK_NPAR, "מרובע שיש בו בדיוק זוג אחד של צלעות מקבילות נקרא…", ["טרפז", "מקבילית", "מלבן", "מעוין"], "טרפז")
add("sheet", SK_NPAR, "כמה זוגות של צלעות מקבילות יש בכל מקבילית?", NP, "שני זוגות")

# sec 5 — protractor
def protractor_svg(deg, base_right=True):
    W, H = 300, 200; cx, cy, R = 150, 172, 118
    o = ['<path d="M%s,%s A%d,%d 0 0 1 %s,%s Z" fill="#fff8e6" stroke="#c9a24a" stroke-width="1.5"/>' % (f(cx-R), f(cy), R, R, f(cx+R), f(cy))]
    for t in range(0, 181, 5):
        pos = math.radians(t if base_right else 180-t)
        ln = 12 if t % 10 == 0 else 6
        x1, y1 = cx+R*math.cos(pos), cy-R*math.sin(pos); x2, y2 = cx+(R-ln)*math.cos(pos), cy-(R-ln)*math.sin(pos)
        o.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#8a6a20" stroke-width="%s"/>' % (f(x1), f(y1), f(x2), f(y2), "1.4" if t % 10 == 0 else "0.9"))
        if t % 20 == 0:
            tx, ty = cx+(R-24)*math.cos(pos), cy-(R-24)*math.sin(pos)+4
            o.append('<text x="%s" y="%s" font-size="10.5" font-weight="700" text-anchor="middle" direction="ltr" fill="#6b4f12">%d</text>' % (f(tx), f(ty), t))
    L = R+28
    b = 0 if base_right else 180
    for a in (b, (deg if base_right else 180-deg)):
        r_ = math.radians(a)
        o.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#333" stroke-width="2.6" stroke-linecap="round"/>' % (f(cx), f(cy), f(cx+L*math.cos(r_)), f(cy-L*math.sin(r_))))
    a1, a2 = math.radians(b), math.radians(deg if base_right else 180-deg); ar = 26
    sweep = 0 if base_right else 1
    o.append('<path d="M%s,%s A%d,%d 0 0 %d %s,%s" fill="none" stroke="%s" stroke-width="3"/>' % (f(cx+ar*math.cos(a1)), f(cy-ar*math.sin(a1)), ar, ar, sweep, f(cx+ar*math.cos(a2)), f(cy-ar*math.sin(a2)), HL))
    o.append('<circle cx="%s" cy="%s" r="3.5" fill="#333"/>' % (f(cx), f(cy)))
    return wrap("".join(o), W, H, 300)
for deg, right in [(30, True), (50, True), (70, True), (110, True), (130, True), (150, True), (40, False), (60, False), (120, False), (140, False), (45, True), (135, False)]:
    alt = 180-deg
    opts = [DEG(deg)] + ([DEG(alt)] if alt != deg else []) + [DEG(deg+10), DEG(deg-10)]
    add("sheet", SK_PROT, "מדדו בעזרת מד הזווית: מה המידה של הזווית במעלות? (מתחילים לספור מ־0 על השוק התחתונה)", opts, DEG(deg), protractor_svg(deg, right))
add("sheet", SK_PROT, "בחרי את המשפט הנכון על מדידה במד זווית:", ["שמים את מרכז מד הזווית על הקודקוד, ושוק אחת על 0", "שמים את מד הזווית באמצע אחת השוקיים", "מתחילים לספור מ־90", "לא משנה איפה שמים אותו"], "שמים את מרכז מד הזווית על הקודקוד, ושוק אחת על 0")

# sec 7 — how many acute / right / obtuse (on square paper; no marks — find the right angles yourselves)
G.update({"c112": [(1,1),(9,4),(9,8),(5,8)], "c121": [(3,1),(9,3),(9,7),(1,7)], "c211": [(2,2),(12,4),(9,7),(3,8)], "c301": [(5,2),(9,1),(8,9),(1,6)]})
def kcount(P):
    A = [angle(P, i) for i in range(4)]
    for a in A: assert abs(a-90) < 1e-6 or abs(a-90) >= 14, (P, A)
    return (sum(a < 90-1e-6 for a in A), sum(abs(a-90) < 1e-6 for a in A), sum(a > 90+1e-6 for a in A))
def kstr(t): return "חדות: %d · ישרות: %d · קהות: %d" % t
ALLT = [(a, r, 4-a-r) for a in range(5) for r in range(5) if a+r <= 4 and not (r == 3)]
for n, shape in enumerate(["square", "parB", "rhombus", "c112", "c301", "trapR", "rect", "ord3"]):
    P = G[shape]; t = kcount(P)
    cand = sorted([x for x in ALLT if x != t], key=lambda x: (sum(abs(x[i]-t[i]) for i in range(3)), x))
    opts = [kstr(t)] + [kstr(x) for x in cand[:3]]
    F = Fig(P, (0, 0, 280, 220), grid=True); F.body(FILLS[n % 5])
    add("sheet", SK_CNT, "חפשי את הזוויות הישרות (היעזרי במשבצות). כמה זוויות מכל סוג יש במרובע?", opts, kstr(t), wrap(F.svg()))

# sec 8 — properties table
TAB = [("ריבוע", 2, 4), ("מלבן", 2, 4), ("מקבילית שאינה מלבן", 2, 0), ("מעוין שאינו ריבוע", 2, 0)]
for nm, pp, rr in TAB:
    add("sheet", SK_TAB, "בטבלה: כמה זוגות של צלעות מקבילות יש ב%s?" % ("" + nm), ["0", "1", "2", "4"], str(pp))
    add("sheet", SK_TAB, "בטבלה: כמה זוויות ישרות יש ב%s?" % nm, ["0", "1", "2", "4"], str(rr))
    row = "%d זוגות מקבילים · %d זוויות ישרות" % (pp, rr)
    alts = ["%d זוגות מקבילים · %d זוויות ישרות" % (pp, 4-rr), "1 זוג מקביל · %d זוויות ישרות" % rr, "%d זוגות מקבילים · 2 זוויות ישרות" % pp]
    add("sheet", SK_TAB, "איזו שורה בטבלה מתאימה ל%s?" % nm, [row] + alts, row)

# sec 9 — true / false + the right correction
TF = [
  ("בכל ריבוע ארבע זוויות ישרות.", "נכון", ["לא נכון: בכל ריבוע שתי זוויות ישרות", "לא נכון: בריבוע אין זוויות ישרות", "לא נכון: רק בחלק מהריבועים"]),
  ("בכל מעוין ארבע זוויות ישרות.", "לא נכון: בכל מעוין ארבע צלעות שוות (זוויות ישרות יש רק במעוין שהוא ריבוע)",
       ["נכון", "לא נכון: בכל מעוין שלוש זוויות ישרות", "לא נכון: במעוין אין צלעות שוות"]),
  ("כל מלבן הוא גם מקבילית.", "נכון", ["לא נכון: מלבן הוא טרפז", "לא נכון: רק ריבוע הוא מקבילית", "לא נכון: במלבן אין צלעות מקבילות"]),
  ("בכל מרובע הצלעות הנגדיות מקבילות.", "לא נכון: הצלעות הנגדיות מקבילות בכל מקבילית, לא בכל מרובע",
       ["נכון", "לא נכון: בכל מרובע הצלעות הסמוכות מקבילות", "לא נכון: במרובע אף פעם אין צלעות מקבילות"]),
  ("כל מעוין הוא ריבוע.", "לא נכון: כל ריבוע הוא מעוין, אבל לא כל מעוין הוא ריבוע",
       ["נכון", "לא נכון: מעוין הוא מלבן", "לא נכון: מעוין הוא טרפז"]),
  ("בכל מקבילית כל הצלעות שוות.", "לא נכון: בכל מקבילית הצלעות הנגדיות שוות",
       ["נכון", "לא נכון: בכל מקבילית הצלעות הסמוכות שוות", "לא נכון: במקבילית אין צלעות שוות"]),
  ("בכל טרפז שני זוגות של צלעות מקבילות.", "לא נכון: בטרפז יש בדיוק זוג אחד של צלעות מקבילות",
       ["נכון", "לא נכון: בטרפז אין צלעות מקבילות", "לא נכון: בטרפז ארבעה זוגות"]),
  ("כל ריבוע הוא גם מלבן.", "נכון", ["לא נכון: ריבוע הוא רק מעוין", "לא נכון: במלבן אין זוויות ישרות", "לא נכון: ריבוע אינו מקבילית"]),
]
for st, ans, wr in TF:
    add("sheet", SK_TF, "«%s» נכון או לא נכון? ואם לא נכון – איזה תיקון מתאים?" % st, [ans] + wr, ans)

# sec 10 — riddles
CLUES = [("ארבע צלעות שוות וארבע זוויות ישרות.", "ריבוע", ["מעוין", "מלבן", "טרפז"]),
         ("בדיוק זוג אחד של צלעות מקבילות.", "טרפז", ["מקבילית", "מלבן", "ריבוע"]),
         ("ארבע זוויות ישרות, אך לא כל הצלעות שוות.", "מלבן", ["ריבוע", "מעוין", "טרפז"]),
         ("ארבע צלעות שוות, ללא זוויות ישרות.", "מעוין", ["ריבוע", "מלבן", "טרפז"]),
         ("שני זוגות של צלעות מקבילות, אין זוויות ישרות, ולא כל הצלעות שוות.", "מקבילית", ["מעוין", "מלבן", "טרפז"]),
         ("אין אף זוג של צלעות מקבילות.", "מרובע בלי שם מיוחד", ["טרפז", "מקבילית", "מעוין"]),
         ("שני זוגות של צלעות מקבילות וזווית ישרה אחת לפחות, וכל הצלעות שוות.", "ריבוע", ["מעוין שאינו ריבוע", "מלבן שאינו ריבוע", "טרפז"])]
for c, a, w in CLUES:
    add("sheet", SK_CLUE, "גלו את המרובע לפי הרמזים: " + c, [a] + w, a)

# sec 11 — check a claim (counterexample)
def ticks_marks(P, t=None):
    return lambda F: (F.right(right_vertices(P)), F.ticks(t) if t else None)
figs = [G["square"], G["rect"], G["tilted"], [(2,2),(8,2),(8,8),(2,8)]]
assert [classify(P) for P in figs] == ["square", "rect", "square", "square"]
add("sheet", SK_CLAIM, "הטענה: «אם למרובע שתי צלעות שוות, הוא בהכרח ריבוע». איזה סרטוט מראה שהטענה לא נכונה?",
    ["סרטוט %d" % i for i in range(1, 5)], "סרטוט 2", panels(figs, marks=[ticks_marks(figs[0], [1,1,1,1]), ticks_marks(figs[1], [1,0,1,0]), ticks_marks(figs[2], [1,1,1,1]), ticks_marks(figs[3], [1,1,1,1])]))
add("sheet", SK_CLAIM, "«אם למרובע שתי צלעות שוות, הוא בהכרח ריבוע». האם הטענה נכונה?",
    ["לא: למלבן יש שתי צלעות נגדיות שוות, והוא לא תמיד ריבוע", "כן: כל מרובע עם שתי צלעות שוות הוא ריבוע", "כן: רק לריבוע יש צלעות שוות", "לא: לריבוע אין צלעות שוות"],
    "לא: למלבן יש שתי צלעות נגדיות שוות, והוא לא תמיד ריבוע")
figs = [G["square"], G["tilted"], G["rhombus"], [(2,2),(8,2),(8,8),(2,8)]]
assert [classify(P) for P in figs] == ["square", "square", "rhombus", "square"]
add("sheet", SK_CLAIM, "הטענה: «אם למרובע ארבע צלעות שוות, הוא בהכרח ריבוע». איזה סרטוט מראה שהטענה לא נכונה?",
    ["סרטוט %d" % i for i in range(1, 5)], "סרטוט 3", panels(figs, marks=[ticks_marks(P, [1,1,1,1]) for P in figs]))
add("sheet", SK_CLAIM, "«אם למרובע שתי זוויות ישרות, הוא בהכרח מלבן». האם הטענה נכונה?",
    ["לא: בטרפז ישר־זווית יש שתי זוויות ישרות, והוא לא מלבן", "כן: תמיד", "כן: רק מלבן יש בו זוויות ישרות", "לא: במלבן אין זוויות ישרות"],
    "לא: בטרפז ישר־זווית יש שתי זוויות ישרות, והוא לא מלבן")
add("sheet", SK_CLAIM, "«אם למרובע זוג אחד של צלעות מקבילות, הוא בהכרח מקבילית». האם הטענה נכונה?",
    ["לא: לטרפז יש זוג אחד של צלעות מקבילות, והוא לא מקבילית", "כן: תמיד", "כן: כי צלעות מקבילות שוות", "לא: לטרפז אין צלעות מקבילות"],
    "לא: לטרפז יש זוג אחד של צלעות מקבילות, והוא לא מקבילית")
add("sheet", SK_CLAIM, "«אם למרובע ארבע זוויות ישרות, הוא בהכרח ריבוע». האם הטענה נכונה?",
    ["לא: למלבן יש ארבע זוויות ישרות, ולא כל הצלעות שלו שוות", "כן: תמיד", "כן: רק לריבוע יש זוויות ישרות", "לא: למעוין יש ארבע זוויות ישרות"],
    "לא: למלבן יש ארבע זוויות ישרות, ולא כל הצלעות שלו שוות")
add("sheet", SK_CLAIM, "«אם למרובע ארבע זוויות ישרות, הוא בהכרח מקבילית». האם הטענה נכונה?",
    ["כן: כל מלבן (וגם כל ריבוע) הוא מקבילית", "לא: טרפז ישר־זווית הוא דוגמה נגדית", "לא: מעוין הוא דוגמה נגדית", "לא: למקבילית אין זוויות ישרות"],
    "כן: כל מלבן (וגם כל ריבוע) הוא מקבילית")

# secs 12 — quadrilateral by conditions (sheet wording)
COND = [
  ("שתי זוויות חדות ושתי זוויות קהות.", [G["rect"], G["parB"], G["trapR"], G["c112"]], lambda P: kcount(P) == (2, 0, 2)),
  ("שתי זוויות ישרות בדיוק.", [G["square"], G["c301"], G["trapR"], G["parB"]], lambda P: kcount(P)[1] == 2),
  ("ארבע צלעות שוות, ללא זוויות ישרות.", [G["square"], G["rhombus"], G["rect"], G["par"]], lambda P: classify(P) == "rhombus"),
  ("ארבע זוויות ישרות ושני אורכי צלע שונים.", [G["square"], G["rhombusH"], G["rect"], G["trapR"]], lambda P: classify(P) == "rect"),
  ("ארבע צלעות שוות, ללא זוויות ישרות.", [G["rhombusH"], G["tilted"], G["parB"], G["trap"]], lambda P: classify(P) == "rhombus"),
  ("ארבע זוויות ישרות ושני אורכי צלע שונים.", [G["tilted"], G["tiltRect"], G["rhombus"], G["c121"]], lambda P: classify(P) == "rect"),
]
for c, figs, pred in COND:
    hits = [pred(P) for P in figs]; assert hits.count(True) == 1, c
    add("sheet", SK_COND, "איזה מרובע מתאים לתנאים: " + c, ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % (hits.index(True)+1), panels(figs, marks=[mk_marks(P) for P in figs]))

# sec 13 — two given adjacent sides, which completion gives …  (given sides dark, added sides pink)
GIVEN = [(1, 6), (5, 6), (7, 3)]   # like the sheet: horizontal side, then a slanted side up to the right
COMPS = {"par": [(1,6),(5,6),(7,3),(3,3)], "trap": [(1,6),(5,6),(7,3),(2,3)], "trapR": [(1,6),(5,6),(7,3),(1,3)], "gen": [(1,6),(5,6),(7,3),(2,1)]}
for k_, P in COMPS.items(): assert convex(P), k_
assert classify(COMPS["par"]) == "par" and classify(COMPS["trap"]) == "trap" and classify(COMPS["trapR"]) == "trap" and classify(COMPS["gen"]) == "general"
def comp_panels(keys):
    W, H = 320, 250; cw, ch = W/2, H/2; o = []
    for k, key in enumerate(keys):
        P = COMPS[key]; r_, c = divmod(k, 2); x0 = W-(c+1)*cw
        F = Fig(P, (x0+6, r_*ch+22, cw-12, ch-26), grid=True)
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="none" stroke="#efe7e0"/>' % (f(x0+2), f(r_*ch+2), f(cw-4), f(ch-4)))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r_*ch+15), f(x0+cw-16), f(r_*ch+19.5), k+1))
        o.append(F.gridlines())
        p = F.p
        o.append('<polygon points="%s" fill="%s" fill-opacity="0.6" stroke="none"/>' % (" ".join(f(a)+","+f(b) for a, b in p), FILLS[k % 5]))
        o.append('<polyline points="%s,%s %s,%s %s,%s" fill="none" stroke="%s" stroke-width="2.6" stroke-dasharray="6 4" stroke-linecap="round"/>' % (f(p[2][0]), f(p[2][1]), f(p[3][0]), f(p[3][1]), f(p[0][0]), f(p[0][1]), HL))
        o.append('<polyline points="%s,%s %s,%s %s,%s" fill="none" stroke="#1d2b4f" stroke-width="3.2" stroke-linecap="round"/>' % (f(p[0][0]), f(p[0][1]), f(p[1][0]), f(p[1][1]), f(p[2][0]), f(p[2][1])))
    return wrap("".join(o), W, H, 320)
COMP_Q = [("מקבילית", ["trap", "par", "gen", "trapR"], lambda P: classify(P) == "par"),
          ("מרובע בלי אף זוג של צלעות מקבילות", ["par", "trapR", "gen", "trap"], lambda P: classify(P) == "general"),
          ("מרובע עם בדיוק זוג אחד של צלעות מקבילות, בלי זוויות ישרות", ["gen", "par", "trapR", "trap"], lambda P: classify(P) == "trap" and not right_vertices(P))]
for nm, keys, pred in COMP_Q:
    hits = [pred(COMPS[k]) for k in keys]; assert hits.count(True) == 1, nm
    add("sheet", SK_COMP, "בכל רשת נתונות אותן שתי צלעות סמוכות (בכחול כהה). באיזו השלמה (בוורוד) יצא %s?" % nm,
        ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % (hits.index(True)+1), comp_panels(keys))
keys = ["par", "gen", "trapR", "trap"]
add("sheet", SK_COMP, "בכל רשת נתונות אותן שתי צלעות סמוכות (בכחול כהה). באיזו השלמה יצא מרובע עם שתי זוויות ישרות?",
    ["סרטוט %d" % i for i in range(1, 5)], "סרטוט 3", comp_panels(keys))
assert [len(right_vertices(COMPS[k])) for k in keys] == [0, 0, 2, 0]
keys = ["gen", "trapR", "par", "trap"]
assert [npar(COMPS[k]) for k in keys] == [0, 1, 2, 1]
add("sheet", SK_COMP, "בכל רשת נתונות אותן שתי צלעות סמוכות (בכחול כהה). באיזו השלמה יש שני זוגות של צלעות מקבילות?",
    ["סרטוט %d" % i for i in range(1, 5)], "סרטוט 3", comp_panels(keys))
# sec 14 — common property / different property
add("sheet", SK_COMP, "מקבילית וטרפז: מה תכונה משותפת לשניהם?", ["בשניהם יש לפחות זוג אחד של צלעות מקבילות", "בשניהם ארבע זוויות ישרות", "בשניהם כל הצלעות שוות", "בשניהם שני זוגות של צלעות מקבילות"], "בשניהם יש לפחות זוג אחד של צלעות מקבילות")
add("sheet", SK_COMP, "מקבילית וטרפז: מה תכונה שונה ביניהם?", ["במקבילית שני זוגות של צלעות מקבילות, ובטרפז זוג אחד", "במקבילית אין צלעות מקבילות", "בטרפז ארבע זוויות ישרות", "אין שום הבדל"], "במקבילית שני זוגות של צלעות מקבילות, ובטרפז זוג אחד")
add("sheet", SK_COMP, "ריבוע ומעוין: מה תכונה שונה ביניהם?", ["בריבוע ארבע זוויות ישרות, ובמעוין שאינו ריבוע אין זוויות ישרות", "בריבוע הצלעות שוות ובמעוין לא", "במעוין אין צלעות מקבילות", "אין שום הבדל"], "בריבוע ארבע זוויות ישרות, ובמעוין שאינו ריבוע אין זוויות ישרות")
add("sheet", SK_COMP, "ריבוע ומלבן: מה תכונה משותפת לשניהם?", ["בשניהם ארבע זוויות ישרות", "בשניהם כל הצלעות שוות", "בשניהם אין צלעות מקבילות", "בשניהם בדיוק זוג אחד של צלעות מקבילות"], "בשניהם ארבע זוויות ישרות")

# ---------------------------------------------------------------- checks + inject
for it in ITEMS:
    assert 3 <= len(it["options"]) <= 4, it
cnt = {}
for it in ITEMS: cnt[it["et"]] = cnt.get(it["et"], 0)+1
print("items:", len(ITEMS), cnt)
sk = {}
for it in ITEMS: sk[it["skill"]] = sk.get(it["skill"], 0)+1
for k, v in sk.items(): print("  ", v, k)

here = os.path.dirname(os.path.abspath(__file__))
idx = os.path.join(here, "..", "index.html")
src = open(idx, encoding="utf-8").read()
js = "/*EXAM_BANK_START*/\nvar BANK_EXAM = " + json.dumps(ITEMS, ensure_ascii=False, indent=0) + ";\n/*EXAM_BANK_END*/"
if "/*EXAM_BANK_START*/" in src:
    src = re.sub(r"/\*EXAM_BANK_START\*/.*?/\*EXAM_BANK_END\*/", lambda m: js, src, flags=re.S)
else:
    raise SystemExit("marker missing in index.html")
open(idx, "w", encoding="utf-8").write(src)
if os.environ.get("EXAM_JSON"):   # optional dump for previews
    json.dump(ITEMS, open(os.environ["EXAM_JSON"], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("injected")
