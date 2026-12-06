#!/usr/bin/env python3
"""Check-by-check comparison of two world suite runs (the proof that a faster suite says the same):
per place and check -- ground / roof / wall / wall kick / border run (each probe), car, star, the signs' lint, the
step failures -- and the fps verdicts (a camera under 29.5 fps; a place's min under 25).

  python3 tests/world/compare_runs.py OLD_OUT_WORLD NEW_OUT_WORLD [--fps-tol 1.0] [ids...]

OLD / NEW: out/world directories. Prints every difference and a summary; exit 1 when any check differs."""
import json
import os
import sys


def load(p, d=None):
    try:
        return json.load(open(p))
    except Exception:
        return d


def checks(d):
    """-> {check name: verdict} for one place directory"""
    out = {}
    st = load(os.path.join(d, "status.json"), {})
    r = load(os.path.join(d, "play", "result.json"))
    if r:
        for k in ("ground", "roofs", "walls"):
            for i, g in enumerate(r.get(k, [])):
                out["%s[%d]" % (k, i)] = bool(g["ok"])
        for i, g in enumerate(r.get("kicks", [])):
            out["kicks[%d]" % i] = bool(g["kicked"])
        for g in r.get("border", []):
            out["border[%d]" % g["i"]] = bool(g["ok"])
        car = r.get("car") or {}
        if car:
            out["car.in"] = car.get("in")
            out["car.moved"] = (car.get("moved") or 0) > 500
            out["car.crashed"] = (car.get("crashes") or 0) > 0
        if r.get("star"):
            out["star"] = bool(r["star"].get("got"))
    g = st.get("gen") or {}
    sg = load(os.path.join(d, "signs.json"))
    out["gen.ok"] = bool(g.get("ok"))
    if sg is not None:
        out["lint"] = len(sg.get("lint", []))
    out["play.failures"] = tuple(sorted((st.get("play") or {}).get("failures") or []))
    # the ROM itself (byte-identical generation): status.json's romSha1, else the file's
    sha = g.get("romSha1")
    if not sha and os.path.exists(os.path.join(d, "rom.z64")):
        import hashlib
        sha = hashlib.sha1(open(os.path.join(d, "rom.z64"), "rb").read()).hexdigest()
    if sha:
        out["rom.sha1"] = sha
    return out


def fps_views(d):
    """-> {view: (fps, source)}: ares where measured; a new-suite place's model where not"""
    st = load(os.path.join(d, "status.json"), {})
    f = st.get("fps") or {}
    out = {}
    if f.get("combined"):
        for v in f["combined"]["views"]:
            out[v["view"]] = (v["fps"], v["src"])
    else:
        for v in ((f.get("ares") or {}).get("views") or []):
            out[v["view"]] = (v["fps"], "ares")
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    tol = float(sys.argv[sys.argv.index("--fps-tol") + 1]) if "--fps-tol" in sys.argv else 1.0
    if "--fps-tol" in sys.argv:
        args.remove(sys.argv[sys.argv.index("--fps-tol") + 1])
    old, new = args[0], args[1]
    ids = args[2:] or sorted(set(os.listdir(old)) & set(os.listdir(new)))
    n_checks = n_diff = 0
    fps_n = fps_diff = 0
    places = 0
    for pid in ids:
        a, b = os.path.join(old, pid), os.path.join(new, pid)
        if not (os.path.isdir(a) and os.path.isdir(b) and os.path.exists(os.path.join(a, "status.json"))):
            continue
        places += 1
        ca, cb = checks(a), checks(b)
        for k in sorted(set(ca) | set(cb)):
            if k == "rom.sha1" and not (k in ca and k in cb):
                continue
            n_checks += 1
            if ca.get(k) != cb.get(k):
                n_diff += 1
                extra = ""
                if k.startswith("border["):
                    i = int(k[7:-1])
                    ra = next((g for g in (load(os.path.join(a, "play", "result.json")) or {}).get("border", []) if g["i"] == i), {})
                    rb = next((g for g in (load(os.path.join(b, "play", "result.json")) or {}).get("border", []) if g["i"] == i), {})
                    extra = "  old %s / new %s" % ({x: ra.get(x) for x in ("died", "out_frames", "end")}, {x: rb.get(x) for x in ("died", "out_frames", "end")})
                print("%-22s %-16s old %-8s new %-8s%s" % (pid, k, ca.get(k), cb.get(k), extra))
        fa, fb = fps_views(a), fps_views(b)
        for v in sorted(set(fa) & set(fb)):
            fps_n += 1
            (x, sa), (y, sb) = fa[v], fb[v]
            if (x < 29.5) != (y < 29.5) and abs(x - y) > tol:
                fps_diff += 1
                print("%-22s fps %-9s old %.1f (%s) new %.1f (%s)" % (pid, v, x, sa, y, sb))
        if fa and fb:
            ma, mb = min(x for x, _ in fa.values()), min(x for x, _ in fb.values())
            if (ma < 25) != (mb < 25):
                print("%-22s fps place min old %.1f new %.1f: the min < 25 flag differs" % (pid, ma, mb))
    print("%d places: %d checks, %d differ; %d fps views compared, %d verdicts (under 29.5) differ beyond %.1f fps" % (
        places, n_checks, n_diff, fps_n, fps_diff, tol))
    sys.exit(1 if n_diff or fps_diff else 0)


if __name__ == "__main__":
    main()
