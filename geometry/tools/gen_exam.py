#!/usr/bin/env python3
"""Generates BANK_EXAM (quiz-prep for the geometry mivdak, Fri 4.12.2026) and
injects it into ../index.html between /*EXAM_BANK_START*/ and /*EXAM_BANK_END*/.

Every figure is built from exact coordinates and the facts each question relies
on (parallel / perpendicular sides, right angles, equal sides, angle order,
shape family) are CHECKED here with asserts, so a wrong drawing cannot ship.
Vertices use Hebrew letters (א ב ג ד) as in Israeli elementary textbooks.
Exam-topic keys (et): sides, angles, par, special, family, sheet, tri.
Midyear (23.12) items use topic "midyear" and et msides/mwho/mdiag/mnames/mperi.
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

def midpt(a, b): return ((a[0]+b[0])/2.0, (a[1]+b[1])/2.0)
def diag_lens(P): return (norm(vec(P[0], P[2])), norm(vec(P[1], P[3])))
def diags_equal(P):
    a, b = diag_lens(P); return eq(a, b)
def diags_perp(P):
    u, v = vec(P[0], P[2]), vec(P[1], P[3])
    return abs(dot(u, v)) < 1e-6 * norm(u) * norm(v)
def diag_intersect(P):
    A, C, B, D = P[0], P[2], P[1], P[3]
    r, s = vec(A, C), vec(B, D)
    den = cross(r, s)
    assert abs(den) > 1e-9, ("diagonals do not meet", P)
    t = cross(vec(A, B), s) / den
    return (A[0]+t*r[0], A[1]+t*r[1])
def diags_bisect(P):
    I = diag_intersect(P)
    def halves(a, b):
        return eq(norm(vec(a, I)), norm(vec(b, I)))
    return halves(P[0], P[2]) and halves(P[1], P[3])
def is_kite(P):
    ln = lengths(P)
    a = eq(ln[0], ln[1]) and eq(ln[2], ln[3]) and not eq(ln[0], ln[2])
    b = eq(ln[1], ln[2]) and eq(ln[3], ln[0]) and not eq(ln[1], ln[3])
    return (a or b) and not is_family(P, "par")

def right_vertices(P): return [i for i in range(4) if abs(angle(P, i)-90) < 1e-6]
def side_name(i): return "".join(sorted([L[i], L[(i+1) % 4]], key=L.index))
def angle_name(i): return L[i-1] + L[i] + L[(i+1) % 4]

# ---------------------------------------------------------------- drawing
class Fig:
    """Draws one quadrilateral into a box (x0,y0,w,h). grid=True: integer
    lattice coords, drawn on square paper with integer px per unit."""
    def __init__(self, P, box, grid=False, flipy=False, pad=22, extent=None):
        self.P0 = P; x0, y0, w, h = box
        xs = [p[0] for p in P]; ys = [p[1] for p in P]
        pad = pad if not grid else 0
        if grid:
            if extent:
                gx0, gx1, gy0, gy1 = extent
            else:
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

    def draw_diags(self, color="#5a4a8a", sw=2.3, hl=None):
        for k, (i, j) in enumerate(((0, 2), (1, 3))):
            a, b = self.p[i], self.p[j]
            col, w = (HL, 5.5) if hl == k else (color, sw)
            self.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="%s" stroke-linecap="round"/>' % (f(a[0]), f(a[1]), f(b[0]), f(b[1]), col, w))
        return self

    def dots(self, r=4.5, color="#333"):
        for q in self.p:
            self.out.append('<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (f(q[0]), f(q[1]), f(r), color))
        return self

    def x_mark(self, s=11):
        """Right-angle mark at the diagonal intersection; only if the diagonals are perpendicular."""
        assert diags_perp(self.P0), self.P0
        I = diag_intersect(self.P0)
        V = self.tr(I)
        u = vec(self.P0[0], self.P0[2]); v = vec(self.P0[1], self.P0[3])
        u = (u[0]/norm(u), u[1]/norm(u)); v = (v[0]/norm(v), v[1]/norm(v))
        pts = [(V[0]+u[0]*s, V[1]+u[1]*s), (V[0]+u[0]*s+v[0]*s, V[1]+u[1]*s+v[1]*s), (V[0]+v[0]*s, V[1]+v[1]*s)]
        self.out.append('<polyline points="%s" fill="none" stroke="#333" stroke-width="1.8"/>' % " ".join(f(x)+","+f(y) for x, y in pts))
        return self

    def diag_ticks(self, kind="equal"):
        """kind='equal': one tick in the middle of each diagonal.
           kind='bisect': the same tick on all four half-diagonals (they bisect each other)."""
        I = diag_intersect(self.P0)
        Vi = self.tr(I)
        segs = [((0, 2), self.p[0], self.p[2]), ((1, 3), self.p[1], self.p[3])]
        def tick(mx, my, ux, uy, k=1):
            nx, ny = -uy, ux
            for t in range(k):
                off = (t-(k-1)/2)*6
                x, y = mx+ux*off, my+uy*off
                self.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#333" stroke-width="2"/>' % (f(x-nx*6), f(y-ny*6), f(x+nx*6), f(y+ny*6)))
        if kind == "equal":
            for _, a, b in segs:
                Ln = math.hypot(b[0]-a[0], b[1]-a[1]); ux, uy = (b[0]-a[0])/Ln, (b[1]-a[1])/Ln
                tick((a[0]+b[0])/2, (a[1]+b[1])/2, ux, uy, 1)
        elif kind == "bisect":
            for _, a, b in segs:
                for end in (a, b):
                    Ln = math.hypot(end[0]-Vi[0], end[1]-Vi[1]) or 1
                    ux, uy = (end[0]-Vi[0])/Ln, (end[1]-Vi[1])/Ln
                    tick((Vi[0]+end[0])/2, (Vi[1]+end[1])/2, ux, uy, 1)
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

def add(et, skill, prompt, options, answer, svg="", topic="exam"):
    assert answer in options, (prompt, answer, options)
    options = list(dict.fromkeys(options))[:4]   # drop accidental duplicate distractors
    assert answer in options
    assert len(set(options)) == len(options), options
    ITEMS.append({"id": "x%d" % (len(ITEMS)+1), "topic": topic, "type": "exam", "et": et,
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

# ================================================================ midyear 23.12 — Orly part ד׳
# topic "midyear"; ets: msides, mwho, mdiag, mnames, mperi
# sheet wording + variants; new content: diagonals, trapezoid by name, grid perimeter.

def madd(et, skill, prompt, options, answer, svg=""):
    add(et, skill, prompt, options, answer, svg, topic="midyear")

def body_only(P, fill=0, grid=False, letters=False, marks=None, extent=None, box=(0, 0, 280, 220)):
    F = Fig(P, box, grid=grid, extent=extent)
    F.body(FILLS[fill % 5])
    if marks: marks(F)
    if letters: F.letters()
    return F

def diag_body(P, fill=0, letters=True, hl=None, grid=False, ticks=None, perp_mark=False, rights=False):
    F = Fig(P, (0, 0, 280, 220), grid=grid)
    F.body(FILLS[fill % 5])
    if rights: F.right(right_vertices(P))
    F.draw_diags(hl=hl)
    if ticks: F.diag_ticks(ticks)
    if perp_mark: F.x_mark()
    if letters: F.letters()
    return F

def diag_only(P, letters=False, fill_hint=False):
    """Like the review sheet: only the two diagonals, endpoints marked."""
    F = Fig(P, (0, 0, 280, 220), pad=28)
    if fill_hint:
        F.out.append('<polygon points="%s" fill="%s" fill-opacity="0.18" stroke="none"/>' % (
            " ".join(f(x)+","+f(y) for x, y in F.p), FILLS[0]))
    F.draw_diags(color="#1d2b4f", sw=3)
    F.dots(5, "#1d2b4f")
    if letters: F.letters()
    return F

def named_best(c):
    """Most specific name, and uniquely-correct option lists."""
    return {
        "square":  ("ריבוע", ["ריבוע", "מלבן שאינו ריבוע", "מעוין שאינו ריבוע", "טרפז"]),
        "rect":    ("מלבן", ["מלבן", "ריבוע", "מעוין", "טרפז"]),
        "rhombus": ("מעוין", ["מעוין", "ריבוע", "מלבן", "טרפז"]),
        "par":     ("מקבילית", ["מקבילית", "מלבן", "מעוין", "ריבוע"]),
        "trap":    ("טרפז", ["טרפז", "מקבילית", "מלבן", "דלתון"]),
        "kite":    ("דלתון", ["דלתון", "מעוין", "טרפז", "מלבן"]),
        "general": ("מרובע כללי", ["מרובע כללי (לא מקבילית ולא טרפז)", "מקבילית", "טרפז", "ריבוע"]),
    }[c]

# sheet Q19 figures: square from the PDF (exact); parallelogram cleaned
# to a true parallelogram that keeps the same diagonal directions (PDF ink is slightly thick).
SHEET_SQ  = [(416, 93), (678, 163), (608, 425), (346, 355)]
_raw = [(551, 121), (741, 199), (472, 397), (283, 320)]
_I = (sum(p[0] for p in _raw)/4.0, sum(p[1] for p in _raw)/4.0)
_v1 = ((_raw[0][0]-_raw[2][0])/2.0, (_raw[0][1]-_raw[2][1])/2.0)
_v2 = ((_raw[1][0]-_raw[3][0])/2.0, (_raw[1][1]-_raw[3][1])/2.0)
SHEET_PAR = [(_I[0]+_v1[0], _I[1]+_v1[1]), (_I[0]+_v2[0], _I[1]+_v2[1]),
             (_I[0]-_v1[0], _I[1]-_v1[1]), (_I[0]-_v2[0], _I[1]-_v2[1])]
assert classify(SHEET_PAR) == "par" and diags_bisect(SHEET_PAR) and not diags_equal(SHEET_PAR) and not diags_perp(SHEET_PAR)
assert classify(SHEET_SQ) == "square" and diags_bisect(SHEET_SQ) and diags_equal(SHEET_SQ) and diags_perp(SHEET_SQ)

# extra free-form shapes (clear diagonal pictures)
RH_PLUS = [(0, 3), (2, 0), (0, -3), (-2, 0)]          # rhombus, axis-aligned diagonals 6 and 4
assert classify(RH_PLUS) == "rhombus" and diags_perp(RH_PLUS) and not diags_equal(RH_PLUS)
RECT_WIDE = [(0, 0), (8, 0), (8, 3), (0, 3)]
assert classify(RECT_WIDE) == "rect" and diags_equal(RECT_WIDE) and not diags_perp(RECT_WIDE)
SQ_ROT = [(0, -2), (2, 0), (0, 2), (-2, 0)]
assert classify(SQ_ROT) == "square"
PAR_FLAT = [(0, 0), (7, 0), (9, 3), (2, 3)]
assert classify(PAR_FLAT) == "par" and not diags_equal(PAR_FLAT) and not diags_perp(PAR_FLAT)
TRAP_ISO = [(2, 0), (6, 0), (8, 3), (0, 3)]
assert classify(TRAP_ISO) == "trap"
KITE_UP = [(0, 0), (2, 3), (0, 7), (-2, 3)]
assert is_kite(KITE_UP) and diags_perp(KITE_UP) and not diags_bisect(KITE_UP)

# ---- Q17 adjacent / opposite, sheet wording (msides)
SK_OA = "מרובעים: סמוכות ונגדיות"  # already defined; rebind is the same string
# a sheet-like tilted parallelogram, bottom side highlighted, no letters
SHEET_OA = [(0.2, 3.2), (3.6, 2.7), (4.0, 0.3), (0.6, 0.8)]  # clockwise from bottom-left? y down in lattice...
# use free coords y-down: top-left, top-right, bottom-right, bottom-left
SHEET_OA = [(0.6, 0.5), (4.2, 0.2), (3.7, 3.0), (0.1, 3.3)]
assert convex(SHEET_OA)
# highlight bottom (side 2) like the sheet
F = Fig(SHEET_OA, (0, 0, 280, 220), pad=30); F.body(FILLS[3]).hl_side(2)
madd("msides", SK_OA, "איזו צלע נגדית לצלע המודגשת?",
     ["הצלע העליונה", "הצלע הימנית", "הצלע השמאלית", "אין צלע נגדית"], "הצלע העליונה", wrap(F.svg()))
F = Fig(SHEET_OA, (0, 0, 280, 220), pad=30); F.body(FILLS[3]).hl_side(2)
madd("msides", SK_OA, "איזו צלע סמוכה לצלע המודגשת?",
     ["הצלע הימנית או הצלע השמאלית", "רק הצלע העליונה", "שתי הצלעות העליונה והתחתונה", "אין צלע סמוכה"],
     "הצלע הימנית או הצלע השמאלית", wrap(F.svg()))

# panels: same shape, given side stays pink; a second side marked in dark blue
def oa_panels(P, given, marked_list):
    W, H = 320, 250; cw, ch = W/2, H/2; o = []
    for k, m in enumerate(marked_list):
        r, c = divmod(k, 2); x0 = W-(c+1)*cw
        F = Fig(P, (x0+6, r*ch+22, cw-12, ch-26), pad=16)
        F.body(FILLS[k % 5], sw=2.2)
        F.hl_side(given)
        a, b = F.p[m], F.p[(m+1) % 4]
        F.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#1d2b4f" stroke-width="5" stroke-linecap="round"/>' % (f(a[0]), f(a[1]), f(b[0]), f(b[1])))
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="none" stroke="#efe7e0"/>' % (f(x0+2), f(r*ch+2), f(cw-4), f(ch-4)))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r*ch+15), f(x0+cw-16), f(r*ch+19.5), k+1))
        o.append(F.svg())
    return wrap("".join(o), W, H, 320)

OA_SHAPES = [SHEET_OA, G["par"], G["rect"], G["trap"], G["rhombusH"], G["general"], para(5, 3.5, 70)]
for n, P in enumerate(OA_SHAPES):
    given = n % 4
    # opposite is (given+2)%4; adjacent given+1 and given-1
    order = [(given+2) % 4, (given+1) % 4, (given+3) % 4, given]  # last marks the same side (not a second side)
    # for "opposite" the first is correct; for "adjacent" use a list starting with an adjacent
    madd("msides", SK_OA, "בכל סרטוט הצלע הוורודה נתונה. באיזה סרטוט מסומנת בכחול הצלע הנגדית לה?",
         ["סרטוט %d" % i for i in range(1, 5)], "סרטוט 1", oa_panels(P, given, order))
    order_a = [(given+1) % 4, (given+2) % 4, given, (given+2) % 4]
    # wait, duplicate given+2; add() dedupes options not panels. Two panels could look similar (both opposite).
    order_a = [(given+1) % 4, (given+2) % 4, given, (given+3) % 4]
    # two adjacents: 1 and 4. Question asks for ONE adjacent — both 1 and 4 would be correct! Don't do that.
    order_a = [(given+1) % 4, (given+2) % 4, given, given]  # two "same side" bad
    # third panel: highlight a diagonal instead? Can't use hl_side for diagonal.
    # Use three wrongs: opposite, same side (skip - looks odd), and... only 3 other sides.
    # Only 4 sides: given, two adj, one opp. If I show given as a "second mark" it's the same pink+blue on one side.
    # That's a valid wrong. The two adj would BOTH be correct if both shown.
    # So show only ONE adjacent as correct, and don't show the other adjacent — but I have 4 panels and only 3 distinct side choices + maybe a diagonal mark.
    # Panel 4: mark a diagonal in blue (not a side).
    pass

# rebuild adjacent panels properly
def oa_panels_mixed(P, given, marks, kinds):
    """marks: list of ('side', i) or ('diag', k) with k in 0,1."""
    W, H = 320, 250; cw, ch = W/2, H/2; o = []
    for k, (kind, i) in enumerate(marks):
        r, c = divmod(k, 2); x0 = W-(c+1)*cw
        F = Fig(P, (x0+6, r*ch+22, cw-12, ch-26), pad=16)
        F.body(FILLS[k % 5], sw=2.2)
        F.hl_side(given)
        if kind == "side":
            a, b = F.p[i], F.p[(i+1) % 4]
        else:
            a, b = F.p[i], F.p[(i+2) % 4]
        F.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#1d2b4f" stroke-width="5" stroke-linecap="round"/>' % (f(a[0]), f(a[1]), f(b[0]), f(b[1])))
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="none" stroke="#efe7e0"/>' % (f(x0+2), f(r*ch+2), f(cw-4), f(ch-4)))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r*ch+15), f(x0+cw-16), f(r*ch+19.5), k+1))
        o.append(F.svg())
    return wrap("".join(o), W, H, 320)

# remove the sloppy first panel loop's adjacent part by not having added broken adjacent yet.
# I already added opposite panels in the loop. Good.
# Now adjacent:
for n, P in enumerate(OA_SHAPES):
    given = (n+1) % 4
    marks = [("side", (given+1) % 4), ("side", (given+2) % 4), ("side", given), ("diag", 0 if given % 2 == 0 else 1)]
    madd("msides", SK_OA, "בכל סרטוט הצלע הוורודה נתונה. באיזה סרטוט מסומנת בכחול צלע סמוכה לה?",
         ["סרטוט %d" % i for i in range(1, 5)], "סרטוט 1", oa_panels_mixed(P, given, marks, None))

# lettered variants (sheet also works with אבגד)
for n, (shape, i) in enumerate((("parB", 0), ("trap", 1), ("rect", 2), ("rhombus", 3), ("general", 0), ("par", 1))):
    P = G[shape]; F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[n % 5]).hl_side(i).letters()
    opp, adj = side_name((i+2) % 4), side_name((i+1) % 4)
    opts = [side_name(j) for j in range(4)]
    madd("msides", SK_OA, "איזו צלע נגדית לצלע המודגשת?", opts, opp, wrap(F.svg()))
    F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[(n+2) % 5]).hl_side(i).letters()
    opts2 = [side_name((i+1)%4), side_name((i+2)%4), "אג", "בד"]
    madd("msides", SK_OA, "איזו צלע סמוכה לצלע המודגשת?", opts2, side_name((i+1)%4), wrap(F.svg()))

madd("msides", SK_OA, "צלע סמוכה לצלע מודגשת במרובע היא צלע ש…",
     ["נוגעת בה בקודקוד משותף", "נמצאת מולה ולא נוגעת בה", "תמיד מקבילה לה", "תמיד שווה לה באורך"],
     "נוגעת בה בקודקוד משותף")
madd("msides", SK_OA, "צלע נגדית לצלע מודגשת במרובע היא צלע ש…",
     ["נמצאת מולה ולא נוגעת בה", "נוגעת בה בקודקוד משותף", "תמיד מאונכת לה", "תמיד קצרה ממנה"],
     "נמצאת מולה ולא נוגעת בה")

# ---- Q18 who is right (mwho)
SK_WHO = "מרובעים: מי צודק?"
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מרובע שכל צלעותיו שוות. דנה סרטטה מעוין, ורון סרטט ריבוע. מי צודק?",
     ["שניהם צודקים", "רק דנה צודקת", "רק רון צודק", "שניהם אינם צודקים"], "שניהם צודקים")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מרובע עם ארבע זוויות ישרות. נועה סרטטה מלבן, ויונתן סרטט ריבוע. מי צודק?",
     ["שניהם צודקים", "רק נועה צודקת", "רק יונתן צודק", "שניהם אינם צודקים"], "שניהם צודקים")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מרובע עם שני זוגות של צלעות מקבילות. תמר סרטטה מקבילית, ויעל סרטטה מלבן. מי צודק?",
     ["שניהם צודקים", "רק תמר צודקת", "רק יעל צודקת", "שניהם אינם צודקים"], "שניהם צודקים")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מרובע שכל צלעותיו שוות וכל זוויותיו ישרות. דנה סרטטה מעוין שאינו ריבוע, ורון סרטט ריבוע. מי צודק?",
     ["רק רון צודק", "רק דנה צודקת", "שניהם צודקים", "שניהם אינם צודקים"], "רק רון צודק")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מרובע עם ארבע זוויות ישרות, בלי לדרוש שכל הצלעות שוות. עמית סרטט מלבן שאינו ריבוע, וגיל סרטט מעוין שאינו ריבוע. מי צודק?",
     ["רק עמית צודק", "רק גיל צודק", "שניהם צודקים", "שניהם אינם צודקים"], "רק עמית צודק")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מרובע שיש לו רק זוג אחד של צלעות מקבילות. דנה סרטטה טרפז, ורון סרטט מקבילית. מי צודק?",
     ["רק דנה צודקת", "רק רון צודק", "שניהם צודקים", "שניהם אינם צודקים"], "רק דנה צודקת")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מרובע שכל צלעותיו שוות אבל זוויותיו אינן ישרות. נועה סרטטה מעוין שאינו ריבוע, ויונתן סרטט ריבוע. מי צודק?",
     ["רק נועה צודקת", "רק יונתן צודק", "שניהם צודקים", "שניהם אינם צודקים"], "רק נועה צודקת")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מקבילית. תמר סרטטה ריבוע, ויעל סרטטה מלבן. מי צודק?",
     ["שניהם צודקים", "רק תמר צודקת", "רק יעל צודקת", "שניהם אינם צודקים"], "שניהם צודקים")
madd("mwho", SK_WHO, "האם ריבוע הוא גם מעוין?",
     ["כן: בריבוע כל הצלעות שוות, לכן הוא מעוין", "לא: למעוין אין זוויות ישרות", "לא: ריבוע הוא רק מלבן", "כן: אבל רק אם מסובבים אותו"],
     "כן: בריבוע כל הצלעות שוות, לכן הוא מעוין")
madd("mwho", SK_WHO, "האם מעוין הוא תמיד ריבוע?",
     ["לא: רק מעוין עם זוויות ישרות הוא ריבוע", "כן: לכל מעוין יש זוויות ישרות", "כן: כל הצלעות שוות ולכן זה ריבוע", "לא: מעוין הוא תמיד טרפז"],
     "לא: רק מעוין עם זוויות ישרות הוא ריבוע")
madd("mwho", SK_WHO, "האם ריבוע הוא גם מלבן?",
     ["כן: בריבוע ארבע זוויות ישרות, לכן הוא מלבן", "לא: למלבן לא כל הצלעות שוות", "לא: ריבוע הוא רק מעוין", "כן: אבל רק אם הוא גדול"],
     "כן: בריבוע ארבע זוויות ישרות, לכן הוא מלבן")
madd("mwho", SK_WHO, "האם מלבן הוא תמיד ריבוע?",
     ["לא: רק מלבן שכל צלעותיו שוות הוא ריבוע", "כן: לכל מלבן כל הצלעות שוות", "כן: לכל מלבן יש אלכסונים מאונכים", "לא: מלבן הוא תמיד טרפז"],
     "לא: רק מלבן שכל צלעותיו שוות הוא ריבוע")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מעוין. עמית סרטט ריבוע, וגיל סרטט מעוין שאינו ריבוע. מי צודק?",
     ["שניהם צודקים", "רק עמית צודק", "רק גיל צודק", "שניהם אינם צודקים"], "שניהם צודקים")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מלבן. דנה סרטטה ריבוע, ורון סרטט מעוין שאינו ריבוע. מי צודק?",
     ["רק דנה צודקת", "רק רון צודק", "שניהם צודקים", "שניהם אינם צודקים"], "רק דנה צודקת")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט מרובע שכל זוויותיו ישרות וכל צלעותיו שוות. נועה סרטטה מלבן שאינו ריבוע, ויונתן סרטט ריבוע. מי צודק?",
     ["רק יונתן צודק", "רק נועה צודקת", "שניהם צודקים", "שניהם אינם צודקים"], "רק יונתן צודק")
madd("mwho", SK_WHO, "המורה ביקשה לסרטט טרפז. תמר סרטטה מלבן, ויעל סרטטה טרפז שאינו מקבילית. מי צודק?",
     ["רק יעל צודקת", "רק תמר צודקת", "שניהם צודקים", "שניהם אינם צודקים"], "רק יעל צודקת")
madd("mwho", SK_WHO, "האם ריבוע הוא גם מקבילית?",
     ["כן: בריבוע שני זוגות של צלעות מקבילות", "לא: לריבוע יש זוויות ישרות", "לא: ריבוע אינו מעוין", "כן: רק אם מסובבים אותו"],
     "כן: בריבוע שני זוגות של צלעות מקבילות")

# ---- Q19 / diagonals (mdiag)
SK_D1 = "מרובעים: אלכסונים"
SK_D2 = "מרובעים: מהאלכסונים אל המרובע"
SK_D3 = "מרובעים: תכונות של אלכסונים"

# count + identify
for n, (nm, P, grid) in enumerate((("ריבוע", G["square"], True), ("מלבן", G["rect"], True),
        ("מעוין", G["rhombus"], True), ("מקבילית", G["parB"], True), ("טרפז", G["trap"], True),
        ("מרובע", G["general"], True), ("ריבוע", G["tilted"], False), ("מלבן", G["tiltRect"], False))):
    F = Fig(P, (0, 0, 280, 220), grid=grid); F.body(FILLS[n % 5])
    if grid or nm != "מרובע":
        pass
    if classify(P) in ("square", "rect"): F.right(right_vertices(P))
    F.letters()
    madd("mdiag", SK_D1, "כמה אלכסונים יש ל%s אבגד?" % nm, ["2", "1", "3", "4"], "2", wrap(F.svg()))

# with diagonals already drawn, count them
for n, P in enumerate((G["square"], G["par"], G["rhombusH"], G["trapR"], SHEET_PAR, SQ_ROT)):
    F = diag_body(P, n, letters=True)
    madd("mdiag", SK_D1, "בסרטוט שורטטו גם הצלעות וגם האלכסונים. כמה אלכסונים יש במרובע?",
         ["2", "1", "4", "6"], "2", wrap(F.svg()))

# which segment is a diagonal
for n, (P, hl) in enumerate(((G["rect"], 0), (G["parB"], 1), (G["rhombus"], 0), (G["trap"], 1), (G["square"], 1), (G["general"], 0))):
    F = diag_body(P, n, letters=True, hl=hl)
    ans = "אג" if hl == 0 else "בד"
    opts = ["אג", "בד", "אב", "בג"]
    madd("mdiag", SK_D1, "איזה קטע מסומן בורוד — האלכסון?", opts, ans, wrap(F.svg()))

madd("mdiag", SK_D1, "אלכסון במרובע אבגד הוא קטע שמחבר…",
     ["שני קודקודים שאינם סמוכים, למשל א עם ג", "שני קודקודים סמוכים, למשל א עם ב", "אמצעי שתי צלעות נגדיות", "קודקוד עם אמצע הצלע שמולו"],
     "שני קודקודים שאינם סמוכים, למשל א עם ג")
madd("mdiag", SK_D1, "במרובע אבגד, איזה זוג קודקודים מחברים באלכסון?",
     ["א ו־ג", "א ו־ב", "ב ו־ג", "ג ו־ד"], "א ו־ג")
madd("mdiag", SK_D1, "במרובע אבגד יש שני אלכסונים. מהם?",
     ["אג ו־בד", "אב ו־גד", "אד ו־בג", "אב ו־בג"], "אג ו־בד")

# which sketch shows both diagonals
def diag_id_panels(P, modes):
    """modes: 'both', 'sides-only', 'one', 'sides-and-one' etc."""
    W, H = 320, 250; cw, ch = W/2, H/2; o = []
    for k, mode in enumerate(modes):
        r, c = divmod(k, 2); x0 = W-(c+1)*cw
        F = Fig(P, (x0+6, r*ch+22, cw-12, ch-26), pad=14)
        F.body(FILLS[k % 5], sw=2.2)
        if mode == "both":
            F.draw_diags()
        elif mode == "one":
            F.draw_diags(hl=0)
            # only first: draw_diags always draws both; do manual one
            F.out = [x for x in F.out if "stroke-width=\"2.3\"" not in x and "stroke-width=\"5.5\"" not in x]
            a, b = F.p[0], F.p[2]
            F.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#5a4a8a" stroke-width="2.3" stroke-linecap="round"/>' % (f(a[0]), f(a[1]), f(b[0]), f(b[1])))
        elif mode == "none":
            pass
        elif mode == "ext":  # an extra side-to-side midlines (not diagonals)
            m01 = midpt(F.p[0], F.p[1]); m23 = midpt(F.p[2], F.p[3])
            m12 = midpt(F.p[1], F.p[2]); m30 = midpt(F.p[3], F.p[0])
            F.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#5a4a8a" stroke-width="2.3"/>' % (f(m01[0]), f(m01[1]), f(m23[0]), f(m23[1])))
            F.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#5a4a8a" stroke-width="2.3"/>' % (f(m12[0]), f(m12[1]), f(m30[0]), f(m30[1])))
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="none" stroke="#efe7e0"/>' % (f(x0+2), f(r*ch+2), f(cw-4), f(ch-4)))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r*ch+15), f(x0+cw-16), f(r*ch+19.5), k+1))
        o.append(F.svg())
    return wrap("".join(o), W, H, 320)

for n, P in enumerate((G["parB"], G["rect"], G["rhombus"], G["trap"], SQ_ROT, G["general"])):
    modes = ["both", "none", "one", "ext"]
    # rotate so correct isn't always 1 — actually keep 1 for simplicity of answer, panels are RTL so 1 is on the right
    madd("mdiag", SK_D1, "באיזה סרטוט שורטטו שני האלכסונים של המרובע?",
         ["סרטוט %d" % i for i in range(1, 5)], "סרטוט 1", diag_id_panels(P, modes))

# Q19 style: from diagonals to the name
FROM = [
    (SHEET_SQ, "square", "לפניכם האלכסונים של מרובע (כמו בדף החזרה). אם מחברים בסרגל את קצות האלכסונים, מה שם המרובע שיתקבל?"),
    (SHEET_PAR, "par", "לפניכם האלכסונים של מרובע (כמו בדף החזרה). אם מחברים בסרגל את קצות האלכסונים, מה שם המרובע שיתקבל?"),
    (SQ_ROT, "square", "לפניכם אלכסונים של מרובע. אם מחברים את קצות האלכסונים, מה שם המרובע שיתקבל?"),
    (RH_PLUS, "rhombus", "לפניכם אלכסונים של מרובע. אם מחברים את קצות האלכסונים, מה שם המרובע שיתקבל?"),
    (RECT_WIDE, "rect", "לפניכם אלכסונים של מרובע. אם מחברים את קצות האלכסונים, מה שם המרובע שיתקבל?"),
    (PAR_FLAT, "par", "לפניכם אלכסונים של מרובע. אם מחברים את קצות האלכסונים, מה שם המרובע שיתקבל?"),
    (G["tilted"], "square", "לפניכם אלכסונים של מרובע. אם מחברים את קצות האלכסונים, מה שם המרובע שיתקבל?"),
    (G["tiltRect"], "rect", "לפניכם אלכסונים של מרובע. אם מחברים את קצות האלכסונים, מה שם המרובע שיתקבל?"),
    (G["rhombusH"], "rhombus", "לפניכם אלכסונים של מרובע. אם מחברים את קצות האלכסונים, מה שם המרובע שיתקבל?"),
    (G["parV"], "par", "לפניכם אלכסונים של מרובע. אם מחברים את קצות האלכסונים, מה שם המרובע שיתקבל?"),
]
for n, (P, c, prompt) in enumerate(FROM):
    assert classify(P) == c, (c, classify(P))
    ans, opts = named_best(c)
    madd("mdiag", SK_D2, prompt, opts, ans, wrap(diag_only(P).svg()))

# same idea but with completed faint outline as a second wave (still "connect")
for n, (P, c) in enumerate(((G["square"], "square"), (G["rect"], "rect"), (G["rhombus"], "rhombus"),
                             (G["par"], "par"), (KITE_UP, "kite"), (TRAP_ISO, "trap"))):
    if c == "kite":
        assert is_kite(P)
    else:
        assert classify(P) == c
    ans, opts = named_best(c)
    F = diag_body(P, n, letters=False, rights=(c in ("square", "rect")))
    madd("mdiag", SK_D2, "בסרטוט שורטטו מרובע ואלכסוניו. מה השם המתאים ביותר למרובע?", opts, ans, wrap(F.svg()))

# properties
# text facts at grade 5
madd("mdiag", SK_D3, "במקבילית, האלכסונים…",
     ["חוצים זה את זה (כל אלכסון נחלק לשני חלקים שווים)", "תמיד שווים זה לזה", "תמיד מאונכים זה לזה", "לא נפגשים"],
     "חוצים זה את זה (כל אלכסון נחלק לשני חלקים שווים)")
madd("mdiag", SK_D3, "במלבן, האלכסונים…",
     ["שווים זה לזה (וגם חוצים זה את זה)", "מאונכים זה לזה, אבל לא שווים", "לא חוצים זה את זה", "יש רק אלכסון אחד"],
     "שווים זה לזה (וגם חוצים זה את זה)")
madd("mdiag", SK_D3, "במעוין, האלכסונים…",
     ["מאונכים זה לזה (וגם חוצים זה את זה)", "שווים תמיד, אבל לא מאונכים", "לא נפגשים בתוך המעוין", "מקבילים זה לזה"],
     "מאונכים זה לזה (וגם חוצים זה את זה)")
madd("mdiag", SK_D3, "בריבוע, האלכסונים…",
     ["שווים זה לזה וגם מאונכים זה לזה", "שווים, אבל לא מאונכים", "מאונכים, אבל לא שווים", "לא חוצים זה את זה"],
     "שווים זה לזה וגם מאונכים זה לזה")
madd("mdiag", SK_D3, "אם האלכסונים של מרובע שווים ומאונכים זה לזה וחוצים זה את זה, המרובע הוא…",
     ["ריבוע", "מלבן שאינו ריבוע", "מעוין שאינו ריבוע", "טרפז"], "ריבוע")
madd("mdiag", SK_D3, "אם האלכסונים חוצים זה את זה, מאונכים, אבל אינם שווים, המרובע הוא…",
     ["מעוין שאינו ריבוע", "ריבוע", "מלבן שאינו ריבוע", "טרפז"], "מעוין שאינו ריבוע")
madd("mdiag", SK_D3, "אם האלכסונים שווים וחוצים זה את זה, אבל אינם מאונכים, המרובע הוא…",
     ["מלבן שאינו ריבוע", "ריבוע", "מעוין שאינו ריבוע", "דלתון"], "מלבן שאינו ריבוע")

# look at a figure: are the diagonals equal / perpendicular / bisecting?
PROP_FIGS = [
    (SQ_ROT, "square"), (RH_PLUS, "rhombus"), (RECT_WIDE, "rect"), (PAR_FLAT, "par"),
    (G["tilted"], "square"), (G["rhombusH"], "rhombus"), (G["tiltRect"], "rect"), (G["parB"], "par"),
    (SHEET_SQ, "square"), (SHEET_PAR, "par"),
]
for n, (P, c) in enumerate(PROP_FIGS):
    assert classify(P) == c
    F = diag_body(P, n, letters=False, rights=(c in ("square", "rect") and not (min(p[1] for p in P) < -0.1)))
    # right() asserts exact 90; tilted square has 90 so OK; skip if we want clean X for rot square - rights on rotated is fine
    yes, no = "כן", "לא"
    madd("mdiag", SK_D3, "האם האלכסונים בסרטוט שווים זה לזה?",
         [yes, no, "אי אפשר לדעת", "רק אחד מהם"], yes if diags_equal(P) else no, wrap(F.svg()))
    F = diag_body(P, (n+1) % 5, letters=False)
    madd("mdiag", SK_D3, "האם האלכסונים בסרטוט מאונכים זה לזה?",
         [yes, no, "אי אפשר לדעת", "רק בקודקודים"], yes if diags_perp(P) else no, wrap(F.svg()))

# panels: which sketch has perpendicular / equal diagonals
def diag_prop_panels(figs, marks=None):
    W, H = 320, 250; cw, ch = W/2, H/2; o = []
    for k, P in enumerate(figs):
        r, c = divmod(k, 2); x0 = W-(c+1)*cw
        F = Fig(P, (x0+6, r*ch+22, cw-12, ch-26), pad=14)
        F.body(FILLS[k % 5], sw=2.2)
        F.draw_diags()
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="none" stroke="#efe7e0"/>' % (f(x0+2), f(r*ch+2), f(cw-4), f(ch-4)))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r*ch+15), f(x0+cw-16), f(r*ch+19.5), k+1))
        o.append(F.svg())
    return wrap("".join(o), W, H, 320)

DP = [
    ("באיזה סרטוט האלכסונים מאונכים זה לזה?", [PAR_FLAT, RECT_WIDE, RH_PLUS, TRAP_ISO], lambda P: diags_perp(P)),
    ("באיזה סרטוט האלכסונים מאונכים זה לזה?", [G["par"], G["tiltRect"], G["trap"], G["rhombus"]], lambda P: diags_perp(P)),
    ("באיזה סרטוט האלכסונים שווים, אבל לא מאונכים?", [RH_PLUS, RECT_WIDE, SQ_ROT, PAR_FLAT], lambda P: diags_equal(P) and not diags_perp(P)),
    ("באיזה סרטוט האלכסונים שווים וגם מאונכים?", [RECT_WIDE, PAR_FLAT, RH_PLUS, SQ_ROT], lambda P: diags_equal(P) and diags_perp(P)),
    ("באיזה סרטוט האלכסונים חוצים זה את זה, אבל אינם שווים ואינם מאונכים?", [RECT_WIDE, SHEET_PAR, SQ_ROT, KITE_UP], lambda P: diags_bisect(P) and not diags_equal(P) and not diags_perp(P)),
]
for prompt, figs, pred in DP:
    hits = [pred(P) for P in figs]
    assert hits.count(True) == 1, (prompt, hits, [classify(P) for P in figs])
    madd("mdiag", SK_D3, prompt, ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % (hits.index(True)+1), diag_prop_panels(figs))

# ---- Q20 which quadrilateral by properties (mnames)
SK_NM = "מרובעים: איזה מרובע לפי תכונות"
madd("mnames", SK_NM, "סמנו את המרובע שיש לו רק זוג אחד של צלעות מקבילות.",
     ["טרפז", "מלבן", "מקבילית", "דלתון"], "טרפז")
madd("mnames", SK_NM, "סמנו את המרובע שכל צלעותיו שוות אבל זוויותיו אינן ישרות.",
     ["מעוין", "ריבוע", "מלבן", "טרפז"], "מעוין")
madd("mnames", SK_NM, "איזה מרובע יש לו ארבע זוויות ישרות, אבל לא כל צלעותיו שוות?",
     ["מלבן", "ריבוע", "מעוין", "טרפז"], "מלבן")
madd("mnames", SK_NM, "איזה מרובע יש לו ארבע צלעות שוות וארבע זוויות ישרות?",
     ["ריבוע", "מלבן", "מעוין", "טרפז"], "ריבוע")
madd("mnames", SK_NM, "איזה מרובע יש לו שני זוגות של צלעות מקבילות, בלי זוויות ישרות ובלי שכל הצלעות שוות?",
     ["מקבילית", "מלבן", "מעוין", "טרפז"], "מקבילית")
madd("mnames", SK_NM, "מה התכונה שמבדילה טרפז ממקבילית?",
     ["בטרפז יש רק זוג אחד של צלעות מקבילות, ובמקבילית שני זוגות", "בטרפז כל הצלעות שוות", "במקבילית אין צלעות מקבילות", "אין הבדל"],
     "בטרפז יש רק זוג אחד של צלעות מקבילות, ובמקבילית שני זוגות")
madd("mnames", SK_NM, "מה התכונה שמבדילה מעוין שאינו ריבוע מריבוע?",
     ["במעוין שאינו ריבוע הזוויות אינן ישרות, ובריבוע הן ישרות", "במעוין הצלעות אינן שוות", "בריבוע אין צלעות מקבילות", "אין הבדל"],
     "במעוין שאינו ריבוע הזוויות אינן ישרות, ובריבוע הן ישרות")
madd("mnames", SK_NM, "איזה מרובע הוא תמיד גם מעוין וגם מלבן?",
     ["ריבוע", "מלבן שאינו ריבוע", "מעוין שאינו ריבוע", "טרפז"], "ריבוע")
madd("mnames", SK_NM, "סמנו את המרובע שיש לו שני זוגות של צלעות מקבילות וארבע זוויות ישרות.",
     ["מלבן (או ריבוע)", "טרפז", "מעוין שאינו ריבוע", "דלתון"], "מלבן (או ריבוע)")
madd("mnames", SK_NM, "סמנו את המרובע שיש לו רק זוג אחד של צלעות מקבילות, ואולי גם זוויות ישרות.",
     ["טרפז", "מקבילית", "מלבן", "ריבוע"], "טרפז")

# panels: which sketch is a trapezoid / rhombus-not-square
NM_PANELS = [
    ("איזה סרטוט הוא טרפז (רק זוג אחד של צלעות מקבילות)?", [G["rect"], G["par"], G["trap"], G["rhombus"]], lambda P: classify(P) == "trap"),
    ("איזה סרטוט הוא טרפז (רק זוג אחד של צלעות מקבילות)?", [G["square"], G["trapR"], G["parB"], G["kite"]], lambda P: classify(P) == "trap"),
    ("איזה סרטוט הוא טרפז (רק זוג אחד של צלעות מקבילות)?", [G["trapV"], G["tilted"], G["parV"], G["general"]], lambda P: classify(P) == "trap"),
    ("איזה סרטוט הוא מעוין שאינו ריבוע (כל הצלעות שוות, הזוויות אינן ישרות)?", [G["square"], G["rect"], G["rhombus"], G["trap"]], lambda P: classify(P) == "rhombus"),
    ("איזה סרטוט הוא מעוין שאינו ריבוע?", [G["rhombusH"], G["tilted"], G["parB"], G["tiltRect"]], lambda P: classify(P) == "rhombus"),
    ("איזה סרטוט הוא מלבן שאינו ריבוע?", [G["square"], G["rhombus"], G["rect"], G["trapR"]], lambda P: classify(P) == "rect"),
    ("איזה סרטוט הוא ריבוע?", [G["rhombus"], G["tiltRect"], G["par"], G["tilted"]], lambda P: classify(P) == "square"),
    ("איזה סרטוט הוא טרפז (רק זוג אחד של צלעות מקבילות)?", [G["parB"], G["square"], G["kite"], G["trap"]], lambda P: classify(P) == "trap"),
    ("איזה סרטוט הוא מעוין שאינו ריבוע?", [G["rect"], G["trapR"], G["rhombus"], G["square"]], lambda P: classify(P) == "rhombus"),
]
for prompt, figs, pred in NM_PANELS:
    hits = [pred(P) for P in figs]
    assert hits.count(True) == 1, (prompt, hits)
    madd("mnames", SK_NM, prompt, ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % (hits.index(True)+1),
         panels(figs, grid=True, marks=[(lambda F, P=P: F.right(right_vertices(P)) if right_vertices(P) else None) for P in figs]))

# ---- Q21 perimeter on a grid (mperi)
SK_PE = "מרובעים: היקף מלבן על רשת"
CM = "ס״מ"

def aarect(w, h, x=1, y=1):
    return [(x, y), (x+w, y), (x+w, y+h), (x, y+h)]

def perim(w, h):
    return 2*(w+h)

# compute perimeter from a drawing
COMPUTE = [(6, 4), (5, 5), (7, 3), (8, 2), (4, 4), (9, 1), (3, 5), (2, 8), (6, 2), (7, 1), (3, 3), (10, 2), (4, 6), (5, 3)]
for n, (w, h) in enumerate(COMPUTE):
    P = aarect(w, h, 1, 1)
    assert classify(P) in ("rect", "square")
    F = Fig(P, (0, 0, 280, 240), grid=True)
    F.body(FILLS[n % 5])
    p = perim(w, h)
    # distractors: area, half (sum of two sides), wrong walk (w+h+w or 2w+h)
    d1, d2, d3 = w*h, w+h, 2*w+h
    opts = ["%d %s" % (x, CM) for x in [p, d1, d2, d3]]
    # if area equals perimeter (e.g. 4x4: 16=16) or other collision, replace
    uniq = []
    for x in [p, d1, d2, d3, p+2, p-2, 2*h+w, w*h+2]:
        lab = "%d %s" % (x, CM)
        if x > 0 and lab not in uniq:
            uniq.append(lab)
        if len(uniq) == 4: break
    assert uniq[0] == "%d %s" % (p, CM)
    nm = "הריבוע" if w == h else "המלבן"
    madd("mperi", SK_PE, "מה ההיקף של %s? כל משבצת היא 1 %s על 1 %s." % (nm, CM, CM),
         uniq, uniq[0], wrap(F.svg(), 280, 240, 280))

# identify a rectangle with a given perimeter (especially 20, like the sheet)
def peri_panels(rects, extent):
    W, H = 320, 250; cw, ch = W/2, H/2; o = []
    for k, P in enumerate(rects):
        r, c = divmod(k, 2); x0 = W-(c+1)*cw
        F = Fig(P, (x0+6, r*ch+22, cw-12, ch-26), grid=True, extent=extent)
        F.body(FILLS[k % 5], sw=2.2)
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="none" stroke="#efe7e0"/>' % (f(x0+2), f(r*ch+2), f(cw-4), f(ch-4)))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r*ch+15), f(x0+cw-16), f(r*ch+19.5), k+1))
        o.append(F.svg())
    return wrap("".join(o), W, H, 320)

def place(wh_list, extent):
    gx0, gx1, gy0, gy1 = extent
    out = []
    for i, (w, h) in enumerate(wh_list):
        # place with 1-cell margin, stagger a bit so they don't all sit in the corner
        maxw, maxh = (gx1-1) - (gx0+1), (gy1-1) - (gy0+1)
        assert w <= maxw and h <= maxh, (w, h, extent)
        ox = gx0 + 1 + (i % 2)
        oy = gy0 + 1 + (i // 2)
        if ox+w > gx1-1: ox = gx0+1
        if oy+h > gy1-1: oy = gy0+1
        P = aarect(w, h, ox, oy)
        assert classify(P) in ("rect", "square")
        out.append(P)
    return out

EXT = (0, 12, 0, 10)  # shared cell size in all 4 panels
# (want_p, four (w,h) pairs, of which exactly one has that perimeter)
IDSETS = [
    (20, [(4, 6), (4, 5), (6, 6), (3, 5)]),          # 20, 18, 24, 16
    (20, [(5, 5), (4, 4), (2, 7), (8, 3)]),          # 20, 16, 18, 22
    (20, [(2, 8), (5, 4), (3, 6), (7, 4)]),          # 20, 18, 18, 22
    (20, [(3, 7), (3, 3), (10, 2), (1, 8)]),         # 20, 12, 24, 18
    (16, [(4, 4), (5, 5), (3, 6), (2, 8)]),          # 16, 20, 18, 20  WAIT two 20s and want 16 — OK only one 16
    (16, [(3, 5), (4, 6), (2, 4), (5, 4)]),          # 16, 20, 12, 18
    (18, [(4, 5), (4, 6), (5, 5), (3, 3)]),          # 18, 20, 20 — TWO 20s, one 18, one 12. OK
    (18, [(3, 6), (2, 8), (6, 4), (7, 2)]),          # 18, 20, 20, 18 — TWO 18s! bad
    (24, [(6, 6), (4, 6), (5, 5), (3, 7)]),          # 24, 20, 20, 20 — three 20s, OK unique 24
    (12, [(3, 3), (2, 5), (4, 4), (1, 6)]),          # 12, 14, 16, 14
    (14, [(2, 5), (3, 3), (4, 4), (3, 5)]),          # 14, 12, 16, 16
]
# fix the bad set
IDSETS[7] = (18, [(3, 6), (2, 8), (6, 2), (5, 5)])   # 18, 20, 16, 20

for want, whs in IDSETS:
    pers = [perim(w, h) for w, h in whs]
    assert pers.count(want) == 1, (want, pers, whs)
    figs = place(whs, EXT)
    # also assert no non-rect
    madd("mperi", SK_PE, "באיזה סרטוט יש מלבן שההיקף שלו %d %s? כל משבצת היא 1 %s על 1 %s." % (want, CM, CM, CM),
         ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % (pers.index(want)+1), peri_panels(figs, EXT))

# one set with a non-rectangle distractor (parallelogram that looks similar)
P20 = aarect(4, 6, 2, 2)
P18 = aarect(4, 5, 2, 2)
PSQ = aarect(5, 5, 2, 2)
PPAR = [(2, 3), (8, 3), (10, 7), (4, 7)]  # par, sides 6 and ~5, not a rectangle
assert classify(PPAR) == "par"
figs = [P18, PPAR, P20, PSQ]
pers_ok = [18, None, 20, 20]
# want 20 — TWO rectangles with 20 (4x6 and 5x5)! bad
# use 3x5 = 16 instead of 5x5
PSM = aarect(3, 3, 3, 3)
figs = [P18, PPAR, P20, PSM]  # 18, par, 20, 12
madd("mperi", SK_PE, "באיזה סרטוט יש מלבן שההיקף שלו 20 %s? כל משבצת היא 1 %s על 1 %s." % (CM, CM, CM),
     ["סרטוט 1", "סרטוט 2", "סרטוט 3", "סרטוט 4"], "סרטוט 3", peri_panels(figs, EXT))

madd("mperi", SK_PE, "סרטטו על רשת מלבן שההיקף שלו 20 %s. כל משבצת היא 1 %s. איזה מלבן מתאים?" % (CM, CM),
     ["מלבן באורך 6 %s ורוחב 4 %s" % (CM, CM), "מלבן באורך 6 %s ורוחב 5 %s" % (CM, CM),
      "מלבן באורך 8 %s ורוחב 8 %s" % (CM, CM), "מלבן באורך 10 %s ורוחב 2 %s, היקף 24 %s" % (CM, CM, CM)],
     "מלבן באורך 6 %s ורוחב 4 %s" % (CM, CM))
madd("mperi", SK_PE, "אילו ממדים מתאימים למלבן שההיקף שלו 20 %s? כל משבצת היא 1 %s." % (CM, CM),
     ["5 על 5", "4 על 5", "3 על 6", "8 על 3"], "5 על 5")
# 4+5=9*2=18, 3+6=18, 8+3=22, 5+5=10*2=20. Good. 5x5 is a square, which is a rectangle.
madd("mperi", SK_PE, "גם ריבוע הוא מלבן. איזה ריבוע היקפו 20 %s? כל משבצת היא 1 %s." % (CM, CM),
     ["ריבוע שצלעו 5 %s" % CM, "ריבוע שצלעו 4 %s" % CM, "ריבוע שצלעו 10 %s" % CM, "ריבוע שצלעו 20 %s" % CM],
     "ריבוע שצלעו 5 %s" % CM)
madd("mperi", SK_PE, "איך מחשבים היקף של מלבן על רשת, כשכל משבצת היא 1 %s?" % CM,
     ["מחברים את ארבע הצלעות: 2 × (אורך + רוחב)", "מכפילים אורך ברוחב", "מחברים רק שתי צלעות סמוכות", "סופרים את כל המשבצות שבפנים"],
     "מחברים את ארבע הצלעות: 2 × (אורך + רוחב)")

# ================================================================ sample midyear test (14.12) — geometry Q14–18, Q39–40 — et "msample"
import itertools
ET_S = "msample"
SK_EST = "זוויות: גודל ביחס ל־90° ול־150°"
SK_HLP = "מרובעים: צלעות מודגשות מאונכות"
SK_TWO = "משולשים: שני שמות מתאימים"
SK_PP = "מרובעים: זוג צלעות מקבילות"
SK_TFR = "מרובעים: נכון או לא נכון על מעוין"
SK_SHP = "צורות על רשת: היקף ושטח"
SK_SAP = "מלבן: היקף ושטח על רשת"
CM = "ס״מ"
DARK = "#1d2b4f"
GRIDC = "#cfe3f5"

def g_lines(xs, ys, x0, x1, y0, y1):
    o = []
    for x in xs: o.append('<line x1="%s" y1="%s" x2="%s" y2="%s"/>' % (f(x), f(y0), f(x), f(y1)))
    for y in ys: o.append('<line x1="%s" y1="%s" x2="%s" y2="%s"/>' % (f(x0), f(y), f(x1), f(y)))
    return '<g stroke="%s" stroke-width="1.4">' % GRIDC + "".join(o) + '</g>'

def poly_cells(cells):
    S = set(cells); assert len(S) == len(cells)
    # connected
    seen = {cells[0]}; st = [cells[0]]
    while st:
        x, y = st.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x+dx, y+dy)
            if n in S and n not in seen: seen.add(n); st.append(n)
    assert seen == S, ("not connected", cells)
    edges = []
    for x, y in cells:
        for dx, dy, e in ((0, -1, ((x, y), (x+1, y))), (0, 1, ((x, y+1), (x+1, y+1))),
                          (-1, 0, ((x, y), (x, y+1))), (1, 0, ((x+1, y), (x+1, y+1)))):
            if (x+dx, y+dy) not in S: edges.append(e)
    # boundary is a single loop: every corner has exactly 2 boundary edges
    deg = {}
    for a, b in edges: deg[a] = deg.get(a, 0)+1; deg[b] = deg.get(b, 0)+1
    assert all(v == 2 for v in deg.values()), ("holes or touching corners", cells)
    return len(cells), len(edges)

def shape_svg(cells, box, unit_note=False, fill="#ffe8a8", extent=None):
    """polyomino outline on a square grid; y grows downward in cells."""
    x0, y0, w, h = box
    xs_c = [c[0] for c in cells]; ys_c = [c[1] for c in cells]
    if extent: gx0, gx1, gy0, gy1 = extent
    else: gx0, gx1, gy0, gy1 = min(xs_c)-1, max(xs_c)+2, min(ys_c)-1, max(ys_c)+2
    u = max(6, int(min(w/(gx1-gx0), h/(gy1-gy0))))
    ox = x0 + (w-(gx1-gx0)*u)/2 - gx0*u
    oy = y0 + (h-(gy1-gy0)*u)/2 - gy0*u
    o = [g_lines([ox+g*u for g in range(gx0, gx1+1)], [oy+g*u for g in range(gy0, gy1+1)],
                 ox+gx0*u, ox+gx1*u, oy+gy0*u, oy+gy1*u)]
    for x, y in cells:
        o.append('<rect x="%s" y="%s" width="%s" height="%s" fill="%s" fill-opacity="0.55"/>' % (f(ox+x*u), f(oy+y*u), f(u), f(u), fill))
    S = set(cells)
    for x, y in cells:
        for dx, dy, (a, b) in ((0, -1, ((x, y), (x+1, y))), (0, 1, ((x, y+1), (x+1, y+1))),
                               (-1, 0, ((x, y), (x, y+1))), (1, 0, ((x+1, y), (x+1, y+1)))):
            if (x+dx, y+dy) not in S:
                o.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#222" stroke-width="3" stroke-linecap="square"/>' % (
                    f(ox+a[0]*u), f(oy+a[1]*u), f(ox+b[0]*u), f(oy+b[1]*u)))
    return "".join(o)

def rect_cells(w, h, x=0, y=0): return [(x+i, y+j) for i in range(w) for j in range(h)]

# ---------------------------------------------------------------- Q14: angle size vs 90° / 150°
def est_label(d):
    if d < 90: return "קטן מ־90°"
    if d == 90: return "בדיוק 90°"
    if d <= 150: return "גדול מ־90°"
    return "גדול מ־150°"
EST_OPTS = ["קטן מ־90°", "גדול מ־150°", "גדול מ־90°", "בדיוק 90°"]   # order as on the sample test

def grid_angle_svg(base_deg, d, W=280, H=220):
    """Angle on a square grid like Q14: rays from a lattice vertex, the marked angle is d degrees.
    Directions are math angles (counter-clockwise from +x); SVG y is down."""
    u = 34; cx, cy = 4, 3            # vertex at grid (4,3) in a 8x6 grid
    cols, rows = 8, 6
    ox = (W-cols*u)/2; oy = (H-rows*u)/2
    vx, vy = ox+cx*u, oy+cy*u
    o = [g_lines([ox+i*u for i in range(cols+1)], [oy+j*u for j in range(rows+1)], ox, ox+cols*u, oy, oy+rows*u)]
    L = 2.6*u
    def pt(a, r): return (vx + r*math.cos(math.radians(a)), vy - r*math.sin(math.radians(a)))
    a1, a2 = base_deg, base_deg + d
    p1, p2 = pt(a1, L), pt(a2, L)
    for p in (p1, p2):
        assert ox-1 <= p[0] <= ox+cols*u+1 and oy-1 <= p[1] <= oy+rows*u+1, (d, base_deg, p)
    o.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#222" stroke-width="4.5" stroke-linecap="round"/>' % (f(vx), f(vy), f(p1[0]), f(p1[1])))
    o.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#222" stroke-width="4.5" stroke-linecap="round"/>' % (f(vx), f(vy), f(p2[0]), f(p2[1])))
    if d == 90:
        s_ = 16
        q1, q2 = pt(a1, s_), pt(a2, s_)
        q3 = (q1[0]+q2[0]-vx, q1[1]+q2[1]-vy)
        o.append('<polyline points="%s,%s %s,%s %s,%s" fill="none" stroke="#222" stroke-width="2.4"/>' % (f(q1[0]), f(q1[1]), f(q3[0]), f(q3[1]), f(q2[0]), f(q2[1])))
    else:
        r = 24
        q1, q2 = pt(a1, r), pt(a2, r)
        # SVG arc: from a1 to a2 counter-clockwise in math = sweep 0
        o.append('<path d="M%s,%s A%d,%d 0 %d 0 %s,%s" fill="none" stroke="#222" stroke-width="3"/>' % (
            f(q1[0]), f(q1[1]), r, r, 1 if d > 180 else 0, f(q2[0]), f(q2[1])))
    o.append('<circle cx="%s" cy="%s" r="3.5" fill="#222"/>' % (f(vx), f(vy)))
    return wrap("".join(o), W, H)

# (marked angle, base direction). Near-90 and near-150 angles are avoided so the estimate is unambiguous.
EST = [(117, 180), (63, 180), (90, 180), (162, 180), (125, 0), (45, 20), (90, 90), (165, 10),
       (75, 180), (135, 180), (30, 0), (105, 200), (163, 180), (90, 30), (50, 250), (140, 170), (110, 0), (20, 10)]
for d, b in EST:
    assert d in (90,) or (min(abs(d-90), abs(d-150)) >= 10 and d < 175), d
    add(ET_S, SK_EST, "גודלה של הזווית שבסרטוט: (הקיפו את התשובה הנכונה)", EST_OPTS, est_label(d), grid_angle_svg(b, d), topic="midyear")
# panels: which drawing shows an angle …
def est_panels(specs):
    W, H = 320, 250; cw, ch = W/2, H/2; o = []
    for k, (d, bdeg) in enumerate(specs):
        r_, c = divmod(k, 2); x0 = W-(c+1)*cw
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="#fffdfa" stroke="#efe7e0"/>' % (f(x0+2), f(r_*ch+2), f(cw-4), f(ch-4)))
        u = 15; cols, rows = 8, 6
        bx, by = x0+6, r_*ch+20
        bw, bh = cw-12, ch-26
        ox = bx + (bw-cols*u)/2; oy = by + (bh-rows*u)/2
        vx, vy = ox+4*u, oy+3*u
        o.append(g_lines([ox+i*u for i in range(cols+1)], [oy+j*u for j in range(rows+1)], ox, ox+cols*u, oy, oy+rows*u))
        L = 2.5*u
        def pt(ang, r): return (vx + r*math.cos(math.radians(ang)), vy - r*math.sin(math.radians(ang)))
        p1, p2 = pt(bdeg, L), pt(bdeg+d, L)
        o.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#222" stroke-width="3.6" stroke-linecap="round"/>' % (f(vx), f(vy), f(p1[0]), f(p1[1])))
        o.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#222" stroke-width="3.6" stroke-linecap="round"/>' % (f(vx), f(vy), f(p2[0]), f(p2[1])))
        if d == 90:
            s_ = 10; q1, q2 = pt(bdeg, s_), pt(bdeg+d, s_); q3 = (q1[0]+q2[0]-vx, q1[1]+q2[1]-vy)
            o.append('<polyline points="%s,%s %s,%s %s,%s" fill="none" stroke="#222" stroke-width="2"/>' % (f(q1[0]), f(q1[1]), f(q3[0]), f(q3[1]), f(q2[0]), f(q2[1])))
        else:
            rr = 15; q1, q2 = pt(bdeg, rr), pt(bdeg+d, rr)
            o.append('<path d="M%s,%s A%d,%d 0 0 0 %s,%s" fill="none" stroke="#222" stroke-width="2.4"/>' % (f(q1[0]), f(q1[1]), rr, rr, f(q2[0]), f(q2[1])))
        o.append('<circle cx="%s" cy="%s" r="9" fill="#33303c"/><text x="%s" y="%s" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-15), f(r_*ch+14), f(x0+cw-15), f(r_*ch+18), k+1))
    return wrap("".join(o), W, H, 320)

for want, specs in [("גדול מ־150°", [(120, 180), (60, 0), (160, 180), (90, 180)]),
                    ("קטן מ־90°", [(110, 180), (45, 20), (130, 0), (90, 90)]),
                    ("בדיוק 90°", [(75, 180), (90, 30), (120, 0), (160, 10)]),
                    ("גדול מ־90°", [(90, 180), (163, 180), (118, 180), (40, 10)])]:
    hits = [est_label(d) == want for d, _ in specs]; assert hits.count(True) == 1, want
    add(ET_S, SK_EST, "באיזה סרטוט גודל הזווית המסומנת %s?" % want, ["סרטוט %d" % i for i in range(1, 5)],
        "סרטוט %d" % (hits.index(True)+1), est_panels(specs), topic="midyear")
add(ET_S, SK_EST, "זווית שגדולה מ־90° וגם קטנה מ־150° היא זווית…", ["קהה", "חדה", "ישרה", "שטוחה"], "קהה", topic="midyear")
add(ET_S, SK_EST, "איך אפשר לבדוק בלי מד זווית אם זווית גדולה מ־90°?",
    ["להשוות אותה לפינה של דף (זווית ישרה)", "למדוד את אורך השוקיים", "לספור את המשבצות שמתחת לזווית", "לבדוק אם השוקיים שוות"],
    "להשוות אותה לפינה של דף (זווית ישרה)", topic="midyear")

# ---------------------------------------------------------------- Q15: highlighted sides perpendicular
def hl_fig(P, sides, box, grid=False, fill=0, sw_hl=6.5):
    F = Fig(P, box, grid=grid, pad=18)
    F.body(FILLS[fill % 5], sw=2.2)
    for i in sides:
        a, b = F.p[i], F.p[(i+1) % 4]
        F.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#111" stroke-width="%s" stroke-linecap="butt"/>' % (f(a[0]), f(a[1]), f(b[0]), f(b[1]), f(sw_hl)))
    return F.svg()

def sides_perp(P, i, j): return is_perp(P, i, j)
def sides_par(P, i, j): return is_par(P, i, j)

KITE = [(0, 2), (3, 0), (7, 2), (3, 5)]        # left, top, right, bottom
assert convex(KITE)
# kite highlighted: upper-left side (0) and lower-right side (2) — opposite sides, like the sample
assert not is_perp(KITE, 0, 2)
PARA = para(6, 3.6, 62); assert classify(PARA) == "par"
TRAPZ = [(1.2, 0), (5.2, 0), (6.4, 3), (0, 3)]; assert classify(TRAPZ) == "trap" and is_par(TRAPZ, 0, 2)
RECTS = [(0, 0), (6, 0), (6, 3.4), (0, 3.4)]; assert classify(RECTS) == "rect"

def hl_panels(items, grid=False):
    """items: list of (P, [side indexes highlighted])."""
    n = len(items); W, H = 320, 170; cw = W/n; o = []
    for k, (P, sd) in enumerate(items):
        x0 = W-(k+1)*cw
        o.append('<rect x="%s" y="2" width="%s" height="%s" rx="10" fill="#fffdfa" stroke="#efe7e0"/>' % (f(x0+2), f(cw-4), f(H-4)))
        o.append(hl_fig(P, sd, (x0+8, 24, cw-16, H-32), grid=grid, fill=k))
        o.append('<circle cx="%s" cy="15" r="10" fill="#33303c"/><text x="%s" y="19.5" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(x0+cw-16), k+1))
    return wrap("".join(o), W, H, 320)

# sample order RTL: א טרפז, ב מלבן, ג דלתון, ד מקבילית
SAMPLE15 = [(TRAPZ, [0, 2]), (RECTS, [1, 2]), (KITE, [0, 2]), (PARA, [1, 2])]
def hl_panels2(items, labels):
    W, H = 320, 250; cw, ch = W/2, H/2; o = []
    for k, (P, sd) in enumerate(items):
        r_, c = divmod(k, 2); x0 = W-(c+1)*cw
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="#fffdfa" stroke="#efe7e0"/>' % (f(x0+2), f(r_*ch+2), f(cw-4), f(ch-4)))
        o.append(hl_fig(P, sd, (x0+8, r_*ch+24, cw-16, ch-46), fill=k))
        o.append('<text x="%s" y="%s" font-size="13" font-weight="700" text-anchor="middle" fill="#33303c">%s</text>' % (f(x0+cw/2), f(r_*ch+ch-8), labels[k]))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r_*ch+15), f(x0+cw-16), f(r_*ch+19.5), k+1))
    return wrap("".join(o), W, H, 320)
hits = [is_perp(P, s[0], s[1]) for P, s in SAMPLE15]
assert hits == [False, True, False, False], hits
add(ET_S, SK_HLP, "לפניכם ארבעה מרובעים, ובכל אחד שתי צלעות מודגשות. באיזה מרובע הצלעות המודגשות מאונכות זו לזו?",
    ["סרטוט 1 (טרפז)", "סרטוט 2 (מלבן)", "סרטוט 3 (דלתון)", "סרטוט 4 (מקבילית)"], "סרטוט 2 (מלבן)", hl_panels2(SAMPLE15, ["טרפז", "מלבן", "דלתון", "מקבילית"]), topic="midyear")

# single figures: are the two highlighted sides perpendicular?
HQ = [
    (RECTS, [1, 2], False), (RECTS, [0, 2], False), (G["square"], [0, 1], True), (G["square"], [0, 2], True),
    (PARA, [1, 2], False), (PARA, [0, 2], False), (TRAPZ, [0, 2], False), (G["trapR"], [0, 3], True),
    (G["trapR"], [3, 2], True), (KITE, [0, 2], False), (G["rhombusH"], [0, 1], True), (G["parB"], [1, 2], True),
    (G["tiltRect"], [0, 1], False), (G["rect"], [2, 3], True), (G["rhombus"], [0, 1], True),
]
for n, (P, sd, grid) in enumerate(HQ):
    ans = "כן" if is_perp(P, sd[0], sd[1]) else "לא"
    add(ET_S, SK_HLP, "האם שתי הצלעות המודגשות מאונכות זו לזו?", ["כן", "לא", "אי אפשר לדעת מהסרטוט"], ans,
        wrap(hl_fig(P, sd, (0, 0, 280, 220), grid=grid, fill=n)), topic="midyear")

# panels with 4 figures: exactly one has perpendicular highlighted sides
HP = [
    [(PARA, [0, 1]), (RECTS, [0, 1]), (TRAPZ, [0, 2]), (KITE, [0, 2])],
    [(G["trapR"], [0, 1]), (G["parB"], [0, 1]), (G["rect"], [0, 1]), (G["general"], [0, 2])],
    [(G["square"], [0, 2]), (G["square"], [1, 2]), (PARA, [1, 2]), (TRAPZ, [0, 2])],
    [(KITE, [0, 1]), (G["rhombus"], [0, 1]), (G["parV"], [0, 1]), (RECTS, [0, 1])],
]
for items in HP:
    hits = [is_perp(P, s[0], s[1]) for P, s in items]
    if hits.count(True) != 1:
        print("skip panel", hits); continue
    figs = []
    add(ET_S, SK_HLP, "באיזה סרטוט שתי הצלעות המודגשות מאונכות זו לזו?", ["סרטוט %d" % i for i in range(1, 5)],
        "סרטוט %d" % (hits.index(True)+1), panels_placeholder := None, topic="midyear")
    ITEMS.pop()
    # 2x2 panels
    W, H = 320, 250; cw, ch = W/2, H/2; o = []
    for k, (P, sd) in enumerate(items):
        r_, c = divmod(k, 2); x0 = W-(c+1)*cw
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="#fffdfa" stroke="#efe7e0"/>' % (f(x0+2), f(r_*ch+2), f(cw-4), f(ch-4)))
        o.append(hl_fig(P, sd, (x0+8, r_*ch+24, cw-16, ch-32), fill=k))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r_*ch+15), f(x0+cw-16), f(r_*ch+19.5), k+1))
    add(ET_S, SK_HLP, "באיזה סרטוט שתי הצלעות המודגשות מאונכות זו לזו?", ["סרטוט %d" % i for i in range(1, 5)],
        "סרטוט %d" % (hits.index(True)+1), wrap("".join(o), W, H, 320), topic="midyear")
add(ET_S, SK_HLP, "שתי צלעות מאונכות זו לזו יוצרות ביניהן (או בין ההמשכים שלהן) זווית…",
    ["ישרה (90°)", "חדה", "קהה", "שטוחה (180°)"], "ישרה (90°)", topic="midyear")
add(ET_S, SK_HLP, "שתי צלעות מודגשות במרובע מקבילות זו לזו. האם הן יכולות להיות גם מאונכות זו לזו?",
    ["לא: צלעות מקבילות אינן מאונכות זו לזו", "כן: תמיד", "כן: רק בטרפז", "כן: אם הן שוות באורכן"],
    "לא: צלעות מקבילות אינן מאונכות זו לזו", topic="midyear")

# ---------------------------------------------------------------- Q16: two names for a triangle on a grid
def tri_grid_svg(T, W=280, H=220):
    F = Fig(T + [T[0]], (0, 0, W, H), grid=True)
    # Fig expects 4 points; draw grid via a 4-point helper but polygon with 3
    o = [F.gridlines()]
    pts = [F.tr(p) for p in T]
    o.append('<polygon points="%s" fill="none" stroke="#222" stroke-width="3.4" stroke-linejoin="round"/>' % " ".join(f(x)+","+f(y) for x, y in pts))
    return wrap("".join(o), W, H)

def tri_info(T):
    def d(a, b): return math.hypot(b[0]-a[0], b[1]-a[1])
    L_ = sorted([d(T[0], T[1]), d(T[1], T[2]), d(T[2], T[0])])
    angs = []
    for i in range(3):
        u = vec(T[i], T[i-1]); v = vec(T[i], T[(i+1) % 3])
        angs.append(math.degrees(math.acos(max(-1, min(1, dot(u, v)/(norm(u)*norm(v)))))))
    eqc = sum(1 for a, b in itertools.combinations(L_, 2) if eq(a, b))
    sides = "שווה צלעות" if eqc == 3 else ("שווה שוקיים" if eqc >= 1 else "שונה צלעות")
    mx = max(angs)
    if abs(mx-90) < 1e-6: ang = "ישר זווית"
    elif mx > 90: ang = "קהה זווית"
    else: ang = "חד זוויות"
    # near-ambiguous checks
    for a in angs: assert abs(a-90) < 1e-6 or abs(a-90) > 6, (T, angs)
    return sides, ang, L_, angs

NAMES5 = ["משולש שווה צלעות", "משולש שווה שוקיים", "משולש שונה צלעות", "משולש חד זוויות", "משולש קהה זווית", "משולש ישר זווית"]
def pair_str(a, b):
    order = sorted([a, b], key=NAMES5.index)
    return order[0] + " + " + order[1]

TRIS = [
    [(1, 1), (1, 4), (4, 4)],          # sample: right isosceles
    [(1, 1), (1, 5), (4, 5)],          # right scalene
    [(1, 5), (4, 1), (7, 5)],          # isosceles acute
    [(1, 5), (2, 2), (8, 5)],          # obtuse scalene
    [(2, 2), (2, 6), (6, 6)],          # right isosceles bigger
    [(1, 2), (6, 2), (4, 6)],          # isosceles? check
    [(1, 5), (4, 1), (6, 5)],          # isosceles acute 
    [(1, 1), (5, 1), (5, 6)],          # right scalene
    [(1, 6), (5, 6), (3, 1)],          # isosceles acute
    [(1, 3), (2, 6), (7, 3)],          # check
    [(2, 1), (6, 3), (3, 6)],          # check
    [(1, 1), (1, 3), (6, 3)],          # right scalene
]
for n, T in enumerate(TRIS):
    sides, ang, L_, angs = tri_info(T)
    assert sides != "שווה צלעות"
    right = [x for x in NAMES5 if x.endswith(sides) or x.endswith(ang)]
    right = ["משולש " + sides, "משולש " + ang]
    assert right[0] != right[1]
    ans = pair_str(*right)
    wrong_names = [x for x in NAMES5 if x not in right]
    pairs = []
    for a, b in itertools.combinations(NAMES5, 2):
        ps = pair_str(a, b)
        if ps != ans and ps not in pairs: pairs.append(ps)
    # distractors: swap one correct name for a wrong one
    cand = [pair_str(right[0], wrong_names[n % 3]), pair_str(right[1], wrong_names[(n+1) % 3]), pair_str(wrong_names[0], wrong_names[2])]
    opts = [ans]
    for c in cand + pairs:
        if c not in opts: opts.append(c)
        if len(opts) == 4: break
    prompt = "לפניכם סרטוט של משולש על רשת. אילו שני שמות מתאימים למשולש?" if n else \
             "לפניכם סרטוט של משולש. הקיפו שני שמות מתאימים למשולש: איזה זוג שמות נכון?"
    # rotate option order deterministically
    k = n % 4; opts = opts[k:] + opts[:k]
    add(ET_S, SK_TWO, prompt, opts, ans, tri_grid_svg(T), topic="midyear")

# ---------------------------------------------------------------- Q17: a pair of parallel sides
def pair_panels(P, pairs, grid=True):
    """panels of the same quadrilateral; each panel highlights a pair of sides (pink)."""
    W, H = 320, 250; cw, ch = W/2, H/2; o = []
    for k, (i, j) in enumerate(pairs):
        r_, c = divmod(k, 2); x0 = W-(c+1)*cw
        F = Fig(P, (x0+6, r_*ch+22, cw-12, ch-26), grid=grid, pad=16)
        F.body(FILLS[k % 5], sw=2.2)
        for s_ in (i, j):
            a, b = F.p[s_], F.p[(s_+1) % 4]
            F.out.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="6" stroke-linecap="round"/>' % (f(a[0]), f(a[1]), f(b[0]), f(b[1]), HL))
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="none" stroke="#efe7e0"/>' % (f(x0+2), f(r_*ch+2), f(cw-4), f(ch-4)))
        o.append('<circle cx="%s" cy="%s" r="10" fill="#33303c"/><text x="%s" y="%s" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-16), f(r_*ch+15), f(x0+cw-16), f(r_*ch+19.5), k+1))
        o.append(F.svg())
    return wrap("".join(o), W, H, 320)

TRAP17 = [(1, 1), (5, 1), (4, 4), (2, 4)]    # isosceles trapezoid like the sample (top longer)
assert classify(TRAP17) == "trap"
ALLPAIRS = list(itertools.combinations(range(4), 2))
def parallel_pairs(P): return [pr for pr in ALLPAIRS if is_par(P, pr[0], pr[1])]

PP_SHAPES = [TRAP17, G["trap"], G["trapR"], G["trapV"], G["par"], G["rect"], G["rhombusH"], G["parB"], G["square"]]
for n, P in enumerate(PP_SHAPES):
    par = parallel_pairs(P); assert par
    nonpar = [pr for pr in ALLPAIRS if pr not in par]
    good = par[n % len(par)]
    bad = [nonpar[(n+k) % len(nonpar)] for k in range(3)]
    assert len(set(bad)) == 3
    pos = n % 4
    pairs = bad[:]; pairs.insert(pos, good)
    for pr in pairs[1:] if pos == 0 else [p for p in pairs if p != good]:
        assert not is_par(P, pr[0], pr[1])
    add(ET_S, SK_PP, "הדגישו בצבע זוג צלעות מקבילות זו לזו. באיזה סרטוט מודגש זוג כזה?",
        ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % (pos+1), pair_panels(P, pairs), topic="midyear")
# one figure, choose the pair by names (letters)
for n, (P, names) in enumerate(((TRAP17, L), (G["trapR"], L), (G["par"], L), (G["rhombus"], L))):
    F = Fig(P, (0, 0, 280, 220), grid=True); F.body(FILLS[n % 5]).letters(names)
    par = parallel_pairs(P)
    def nm(i): return "".join(sorted([names[i], names[(i+1) % 4]], key=names.index))
    ans = " ו־".join(nm(i) for i in par[0])
    others = [" ו־".join(nm(i) for i in pr) for pr in ALLPAIRS if pr not in par]
    add(ET_S, SK_PP, "איזה זוג צלעות במרובע אפשר להדגיש כזוג צלעות מקבילות זו לזו?", [ans] + others[:3], ans, wrap(F.svg()), topic="midyear")
add(ET_S, SK_PP, "בטרפז, אילו צלעות מקבילות זו לזו?",
    ["שני הבסיסים (הצלעות שממול זו לזו בזוג המקביל היחיד)", "שתי השוקיים תמיד", "כל זוג צלעות סמוכות", "אין בטרפז צלעות מקבילות"],
    "שני הבסיסים (הצלעות שממול זו לזו בזוג המקביל היחיד)", topic="midyear")

# ---------------------------------------------------------------- Q18: true / false about a rhombus
def rhombus_svg(P, fill=0, right=False):
    F = Fig(P, (0, 0, 280, 220)); F.body(FILLS[fill % 5])
    F.ticks([1, 1, 1, 1])
    if right: F.right(right_vertices(P))
    return wrap(F.svg())
TF = [
    ("בכל מעוין כל הזוויות שוות.", "לא נכון", G["rhombus"], False),
    ("בכל מעוין כל הצלעות שוות.", "נכון", G["rhombusH"], False),
    ("בכל מעוין יש ארבע זוויות ישרות.", "לא נכון", G["rhombus"], False),
    ("כל ריבוע הוא מעוין.", "נכון", G["square"], True),
    ("כל מעוין הוא ריבוע.", "לא נכון", G["rhombusH"], False),
    ("בכל מעוין הצלעות הנגדיות מקבילות.", "נכון", G["rhombus"], False),
    ("בכל מלבן כל הצלעות שוות.", "לא נכון", G["rect"], True),
    ("בכל ריבוע כל הזוויות שוות.", "נכון", G["square"], True),
    ("בכל מקבילית כל הצלעות שוות.", "לא נכון", G["par"], False),
    ("בכל מלבן כל הזוויות שוות.", "נכון", G["rect"], True),
]
for n, (st, ans, P, rt) in enumerate(TF):
    add(ET_S, SK_TFR, "כתבו ליד המשפט נכון או לא נכון: «%s»" % st, ["נכון", "לא נכון", "אי אפשר לדעת"], ans, rhombus_svg(P, n, rt), topic="midyear")
add(ET_S, SK_TFR, "«בכל מעוין כל הזוויות שוות.» לא נכון. איזו דוגמה מראה זאת?",
    ["מעוין שאינו ריבוע: שתי זוויות חדות ושתי זוויות קהות", "ריבוע: כל הזוויות ישרות", "מלבן שאינו ריבוע", "טרפז"],
    "מעוין שאינו ריבוע: שתי זוויות חדות ושתי זוויות קהות", rhombus_svg(G["rhombus"], 2), topic="midyear")
add(ET_S, SK_TFR, "באיזה מעוין כל הזוויות שוות?",
    ["רק במעוין שהוא ריבוע", "בכל מעוין", "באף מעוין", "רק במעוין שאינו ריבוע"], "רק במעוין שהוא ריבוע", topic="midyear")

# ---------------------------------------------------------------- Q39–40: perimeter & area of a shape on a grid; rectangle with same perimeter / area
SHEET_SHAPE = [(3, 1), (4, 1), (2, 2), (3, 2), (4, 2), (5, 2), (1, 3), (2, 3), (3, 3), (4, 3)]
A0, P0 = poly_cells(SHEET_SHAPE)
assert (A0, P0) == (10, 16), (A0, P0)

SHAPES = [SHEET_SHAPE,
    rect_cells(4, 2),
    [(0, 0), (1, 0), (0, 1), (1, 1), (0, 2)],                      # L/P
    [(0, 0), (1, 0), (2, 0), (1, 1), (1, 2)],                      # T
    [(0, 0), (0, 1), (1, 1), (1, 2), (2, 2)],                      # stairs
    rect_cells(3, 3),
    [(0, 1), (1, 1), (2, 1), (3, 1), (4, 1), (1, 0), (2, 0), (3, 0), (2, 2)],  # plus-like
]
# drop shapes with holes
GOOD = []
for c in SHAPES:
    try: GOOD.append((c,) + poly_cells(c))
    except AssertionError as e: print("drop", e)

def cm(n): return "%d %s" % (n, CM)
def sqcm(n): return "%d סמ״ר" % n

for n, (cells, A, Pm) in enumerate(GOOD):
    svg = wrap(shape_svg(cells, (0, 0, 300, 230)), 300, 230, 300)
    opts = []
    for v in (Pm, A, Pm//2, Pm+2, Pm-2, A+Pm):
        if v > 0 and cm(v) not in opts: opts.append(cm(v))
        if len(opts) == 4: break
    add(ET_S, SK_SHP, "מה ההיקף של הצורה? כל משבצת היא 1 %s על 1 %s." % (CM, CM), opts, cm(Pm), svg, topic="midyear")
    svg = wrap(shape_svg(cells, (0, 0, 300, 230), fill="#cfe8ff"), 300, 230, 300)
    opts = []
    for v in (A, Pm, A+2, A-1, Pm//2):
        if v > 0 and sqcm(v) not in opts: opts.append(sqcm(v))
        if len(opts) == 4: break
    add(ET_S, SK_SHP, "מה השטח של הצורה? כל משבצת היא 1 %s על 1 %s." % (CM, CM), opts, sqcm(A), svg, topic="midyear")

def dims(w, h): return "%d %s על %d %s" % (max(w, h), CM, min(w, h), CM)
def rect_opts_same(target, kind, cands, avoid):
    """cands: list of (w,h); exactly the ones satisfying kind==target are correct; choose one correct."""
    val = (lambda w, h: 2*(w+h)) if kind == "perim" else (lambda w, h: w*h)
    good = [c for c in cands if val(*c) == target]
    bad = [c for c in cands if val(*c) != target]
    assert good and len(bad) >= 3, (target, kind, cands)
    return good, bad

RECT_C = [(1, 4), (2, 3), (1, 3), (1, 2), (1, 7), (2, 6), (3, 5), (4, 4), (1, 10), (2, 5), (2, 7), (3, 4), (3, 6), (4, 5), (2, 4), (5, 5), (1, 6), (3, 3), (2, 8), (4, 6), (1, 5), (6, 6)]
def ask_rect(cells, A, Pm, kind, n, draw_panels):
    target = Pm if kind == "perim" else A
    good, bad = rect_opts_same(target, kind, RECT_C, None)
    g = good[n % len(good)]
    bads = [bad[(n*2+k) % len(bad)] for k in range(6)]
    bads = list(dict.fromkeys(bads))[:3]
    word = "שהיקפו שווה להיקף הצורה" if kind == "perim" else "ששטחו שווה לשטח הצורה"
    unit = "ההיקף" if kind == "perim" else "השטח"
    if not draw_panels:
        opts = [dims(*g)] + [dims(*b) for b in bads]
        k = n % 4; opts = opts[k:] + opts[:k]
        return "ציירו מלבן %s. איזה מלבן מתאים? (כל משבצת היא 1 %s על 1 %s)" % (word, CM, CM), opts, dims(*g)
    return None

for n, (cells, A, Pm) in enumerate(GOOD):
    for kind in ("perim", "area"):
        prompt, opts, ans = ask_rect(cells, A, Pm, kind, n, False)
        svg = wrap(shape_svg(cells, (0, 0, 300, 230), fill="#e5f6d8" if kind == "perim" else "#ffe0ec"), 300, 230, 300)
        add(ET_S, SK_SAP, prompt, opts, ans, svg, topic="midyear")

# panels: four rectangles on the same grid scale; which has the same perimeter / area as the shape
def shape_and_rects(cells, rects, ext_shape=None):
    W, H = 330, 330; o = []
    o.append(shape_svg(cells, (85, 4, 160, 120)))
    cw, ch = W/2, 100
    for k, (w, h) in enumerate(rects):
        r_, c = divmod(k, 2); x0 = W-(c+1)*cw; y0 = 128 + r_*ch
        o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="#fffdfa" stroke="#efe7e0"/>' % (f(x0+2), f(y0+2), f(cw-4), f(ch-4)))
        o.append(shape_svg(rect_cells(w, h), (x0+6, y0+18, cw-12, ch-22), fill="#fff0cf", extent=(0, 8, 0, 5)))
        o.append('<circle cx="%s" cy="%s" r="9" fill="#33303c"/><text x="%s" y="%s" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">%d</text>' % (
            f(x0+cw-15), f(y0+13), f(x0+cw-15), f(y0+17), k+1))
    return wrap("".join(o), W, H, 330)

PANEL_SETS = [
    (SHEET_SHAPE, "perim", [(2, 5), (3, 5), (4, 6), (2, 4)]),
    (SHEET_SHAPE, "area", [(2, 6), (2, 5), (3, 4), (1, 8)]),
    ([(0, 0), (1, 0), (0, 1), (1, 1), (0, 2)], "perim", [(2, 3), (4, 4), (3, 3), (2, 2)]),
    ([(0, 0), (1, 0), (2, 0), (1, 1), (1, 2)], "area", [(1, 4), (2, 2), (5, 1), (3, 2)]),
    (rect_cells(4, 2), "perim", [(3, 3), (2, 3), (1, 3), (5, 2)]),
    (rect_cells(3, 3), "area", [(2, 4), (3, 3), (1, 8), (2, 5)]),
]
for cells, kind, rects in PANEL_SETS:
    A, Pm = poly_cells(cells)
    val = (lambda r: 2*(r[0]+r[1])) if kind == "perim" else (lambda r: r[0]*r[1])
    target = Pm if kind == "perim" else A
    hits = [val(r) == target for r in rects]
    assert hits.count(True) == 1, (kind, A, Pm, [val(r) for r in rects])
    word = "שהיקפו שווה להיקף הצורה שלמעלה" if kind == "perim" else "ששטחו שווה לשטח הצורה שלמעלה"
    add(ET_S, SK_SAP, "ציירו מלבן %s. באיזה סרטוט יש מלבן כזה? (כל משבצת היא 1 %s על 1 %s)" % (word, CM, CM),
        ["סרטוט %d" % i for i in range(1, 5)], "סרטוט %d" % (hits.index(True)+1), shape_and_rects(cells, rects), topic="midyear")

add(ET_S, SK_SHP, "איך מוצאים את השטח של צורה על רשת, כשכל משבצת היא 1 %s על 1 %s?" % (CM, CM),
    ["סופרים את המשבצות שבתוך הצורה", "סופרים את הצלעות שמסביב לצורה", "מחברים את האורך והרוחב", "סופרים את הקודקודים"],
    "סופרים את המשבצות שבתוך הצורה", topic="midyear")
add(ET_S, SK_SHP, "איך מוצאים את ההיקף של צורה על רשת, כשכל משבצת היא 1 %s על 1 %s?" % (CM, CM),
    ["סופרים את צלעות המשבצות שמסביב לצורה (הגבול)", "סופרים את המשבצות שבתוך הצורה", "מכפילים אורך ברוחב", "סופרים רק את הצלע הארוכה"],
    "סופרים את צלעות המשבצות שמסביב לצורה (הגבול)", topic="midyear")
add(ET_S, SK_SAP, "לשתי צורות יש אותו שטח. האם בהכרח יש להן גם אותו היקף?",
    ["לא: צורות עם אותו שטח יכולות להיות עם היקף שונה", "כן: תמיד", "כן: רק אם הן מלבנים", "לא: לשטח אין קשר למשבצות"],
    "לא: צורות עם אותו שטח יכולות להיות עם היקף שונה", topic="midyear")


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
