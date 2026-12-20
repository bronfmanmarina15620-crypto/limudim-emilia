#!/usr/bin/env python3
"""Quiz-prep («לקראת המבדק», 4.12.2026): menu block, deep links, 3 tries / ask an adult,
phone back one step, storage key + item shape unchanged, no console errors.
Run from anywhere: python3 geometry/test-exam.py  (needs playwright + /usr/bin/google-chrome)."""
import http.server, os, sys, threading
from functools import partial
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SHOTS = os.environ.get("SHOTS")  # optional folder for screenshots
CONSOLE = []
TOPICS = ["midyear", "midyear-sides", "midyear-who", "midyear-diag", "midyear-names", "midyear-peri", "midyear-sample", "exam", "exam-sheet", "exam-sides", "exam-angles", "exam-tri", "exam-par", "exam-special", "exam-family", "tri", "quad", "mix"]
ITEM_KEYS = ["at", "attempts", "id", "outcome", "picks", "q", "sec", "skill", "topic"]

def fail(m): print("FAIL:", m); sys.exit(1)
def ok(m): print("OK:", m)

def wait_menu(page):
    page.wait_for_function("""() => { const h=document.getElementById('home'), p=document.getElementById('practice');
        return h && !h.classList.contains('hidden') && p.classList.contains('hidden'); }""")

def click_opt(page, text):
    """click the option whose text is exactly `text` (has_text would also match longer options)"""
    n = page.evaluate("""(t) => { const b=[...document.querySelectorAll('#opts button.opt')].filter(x=>x.textContent===t);
        if(b.length!==1) return b.length; b[0].click(); return 1; }""", text)
    if n != 1: fail(f"option {text!r} found {n} times")

def shot(page, name):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True); page.screenshot(path=os.path.join(SHOTS, name), full_page=True)

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = partial(Quiet, directory=ROOT)
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler); httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    BASE = f"http://127.0.0.1:{httpd.server_address[1]}"
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--headless=new", "--no-sandbox", "--disable-gpu"])
        ctx = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        page = ctx.new_page()
        page.on("console", lambda m: CONSOLE.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: CONSOLE.append(f"pageerror: {e}"))
        page.route("**://nrxhjzmmmzqjytmdgzjg.supabase.co/**", lambda r: r.abort())
        page.on("dialog", lambda d: d.accept())

        # --- bank integrity (in the page) ---
        page.goto(BASE + "/geometry/", wait_until="domcontentloaded"); wait_menu(page)
        bad = page.evaluate("""() => { const ids={}, out=[];
          BANK.forEach(q=>{ if(ids[q.id]) out.push('dup '+q.id); ids[q.id]=1;
            if(q.options.indexOf(q.answer)<0) out.push('answer '+q.id);
            if(new Set(q.options).size!==q.options.length) out.push('dupopt '+q.id); });
          BANK_EXAM.forEach(q=>{ if(q.options.length<3||q.options.length>4) out.push('nopts '+q.id); });
          return out; }""")
        if bad: fail("bank: " + ", ".join(bad[:10]))
        n = page.evaluate("BANK_EXAM.length"); ok(f"bank ok ({n} quiz-prep items, answers inside options, ids unique)")
        sh = page.evaluate("""(function(){var s=BANK_EXAM.filter(function(q){return q.et==='sheet';});
          return {n:s.length, skills:Array.from(new Set(s.map(function(q){return q.skill;}))).length,
            abcd:s.filter(function(q){return q.skill.indexOf('ABCD')>=0 && /[ABCD]{2}/.test(q.prompt) && (q.svg||'').indexOf('>A<')>=0;}).length,
            prot:s.filter(function(q){return q.skill==='זוויות: מדידה במד זווית' && (q.svg||'').indexOf('<svg')>=0;}).length,
            noWrong:s.every(function(q){return (q.prompt+q.options.join(' ')).indexOf('טעות')<0;})};})()""")
        if sh["n"] < 80 or sh["skills"] != 10 or sh["abcd"] < 10 or sh["prot"] < 10 or not sh["noWrong"]: fail(f"worksheet group: {sh}")
        ok(f"worksheet 1.12 group: {sh['n']} items, {sh['skills']} skills, ABCD (Latin) items {sh['abcd']}, protractor drawings {sh['prot']}")
        mid = page.evaluate("""(function(){var s=BANK_EXAM.filter(function(q){return q.topic==='midyear';});
          var skills=Array.from(new Set(s.map(function(q){return q.skill;})));
          var ets={}; s.forEach(function(q){ets[q.et]=(ets[q.et]||0)+1;});
          return {n:s.length, skills:skills.length, ets:ets,
            diag:s.filter(function(q){return q.et==='mdiag';}).length,
            peri:s.filter(function(q){return q.skill==='מרובעים: היקף מלבן על רשת' && (q.svg||'').indexOf('<svg')>=0;}).length,
            p20:s.filter(function(q){return /היקף שלו 20/.test(q.prompt);}).length,
            sheet19:s.filter(function(q){return q.prompt.indexOf('כמו בדף החזרה')>=0;}).length,
            who:s.filter(function(q){return q.prompt.indexOf('דנה סרטטה מעוין')>=0 && q.answer==='שניהם צודקים';}).length,
            trap:s.filter(function(q){return q.prompt.indexOf('רק זוג אחד של צלעות מקבילות')>=0 && q.answer==='טרפז';}).length,
            noWrong:s.every(function(q){return (q.prompt+q.options.join(' ')).indexOf('טעות')<0;}),
            noFmt:s.every(function(q){return q.prompt.indexOf('%s')<0;})};})()""")
        if (mid["n"] < 80 or mid["skills"] != 14 or mid["diag"] < 20 or mid["peri"] < 15 or mid["p20"] < 4
            or mid["sheet19"] < 2 or mid["who"] < 1 or mid["trap"] < 1 or not mid["noWrong"] or not mid["noFmt"]):
            fail(f"midyear group: {mid}")
        ok(f"midyear 23.12 group: {mid['n']} items, {mid['skills']} skills, diagonals {mid['diag']}, grid-perimeter {mid['peri']}, P=20 items {mid['p20']}")
        smp = page.evaluate("""(function(){var s=BANK_EXAM.filter(function(q){return q.et==='msample';});
          var by={}; s.forEach(function(q){by[q.skill]=(by[q.skill]||0)+1;});
          var svg=function(sk){return s.filter(function(q){return q.skill===sk && (q.svg||'').indexOf('<svg')>=0;}).length;};
          return {n:s.length, by:by, mid:s.every(function(q){return q.topic==='midyear';}),
            q14:s.filter(function(q){return q.prompt.indexOf('גודלה של הזווית שבסרטוט')===0 && q.options.join('|')==='קטן מ־90°|גדול מ־150°|גדול מ־90°|בדיוק 90°';}).length,
            q15:s.filter(function(q){return q.prompt.indexOf('הצלעות המודגשות מאונכות זו לזו')>=0;}).length,
            q16:s.filter(function(q){return q.prompt.indexOf('שני שמות')>=0 && q.answer.indexOf(' + ')>=0;}).length,
            q17:s.filter(function(q){return q.prompt.indexOf('הדגישו בצבע זוג צלעות מקבילות זו לזו')===0;}).length,
            q18:s.filter(function(q){return q.prompt.indexOf('כתבו ליד המשפט נכון או לא נכון')===0;}).length,
            q39:s.filter(function(q){return q.prompt.indexOf('ציירו מלבן שהיקפו שווה להיקף הצורה')===0;}).length,
            q40:s.filter(function(q){return q.prompt.indexOf('ציירו מלבן ששטחו שווה לשטח הצורה')===0;}).length,
            sheet:s.filter(function(q){return (q.prompt+q.options.join(' ')).indexOf('סמ״ר')>=0;}).length,
            drawn:svg('זוויות: גודל ביחס ל־90° ול־150°')+svg('מרובעים: צלעות מודגשות מאונכות')+svg('צורות על רשת: היקף ושטח'),
            tips:s.every(function(q){return !!TIPS[q.skill];}),
            noWrong:s.every(function(q){return (q.prompt+q.options.join(' ')).indexOf('טעות')<0;}),
            ansOk:s.every(function(q){return q.options.indexOf(q.answer)>=0;})};})()""")
        need = {"זוויות: גודל ביחס ל־90° ול־150°":15, "מרובעים: צלעות מודגשות מאונכות":15, "משולשים: שני שמות מתאימים":10,
                "מרובעים: זוג צלעות מקבילות":10, "מרובעים: נכון או לא נכון על מעוין":10, "צורות על רשת: היקף ושטח":10, "מלבן: היקף ושטח על רשת":15}
        if (smp["n"] < 110 or set(smp["by"]) != set(need) or any(smp["by"][k] < v for k, v in need.items()) or not smp["mid"]
            or smp["q14"] < 10 or smp["q15"] < 10 or smp["q16"] < 8 or smp["q17"] < 5 or smp["q18"] < 8
            or smp["q39"] < 5 or smp["q40"] < 5 or smp["sheet"] < 5 or smp["drawn"] < 40
            or not smp["tips"] or not smp["noWrong"] or not smp["ansOk"]):
            fail(f"sample-test group: {smp}")
        ok(f"sample midyear test (14.12) group: {smp['n']} items {smp['by']}; Q14 {smp['q14']}, Q15 {smp['q15']}, Q16 {smp['q16']}, Q17 {smp['q17']}, Q18 {smp['q18']}, Q39 {smp['q39']}, Q40 {smp['q40']}")

        # --- menu block ---
        for t in ["midyear", "midyear-sides", "midyear-who", "midyear-diag", "midyear-names", "midyear-peri", "midyear-sample",
                  "exam", "exam-sheet", "exam-sides", "exam-angles", "exam-tri", "exam-par", "exam-special", "exam-family", "tri", "quad", "mix"]:
            if not page.locator(f'#home:not(.hidden) button.topic[data-topic="{t}"]').first.is_visible():
                fail(f"menu button {t} missing")
        if not page.locator('a.limudim-back[href="../"]').is_visible(): fail("back-to-hub link missing")
        box_mid = page.locator("#midyearBlock").bounding_box()
        box_exam = page.locator("#examBlock").bounding_box(); box_card = page.locator(".home-card").bounding_box()
        if not box_mid or not box_exam or box_mid["y"] > box_exam["y"]: fail("midyear block is not above the 4.12 quiz block")
        if box_exam["y"] > box_card["y"]: fail("quiz block is not above the regular topics")
        when = page.inner_text("#midWhen"); title = page.inner_text("#midTitle")
        if "23.12" not in when or "מבחן אמצע השנה" not in title: fail(f"midyear countdown {when!r} title {title!r}")
        ok("menu: midyear block (23.12) above the 4.12 quiz block + topic buttons, regular topics and hub link kept")
        shot(page, "01-home.png")

        # --- deep links: hub → link → session; back → geometry menu; back → hub ---
        for t in TOPICS:
            page.goto(BASE + "/", wait_until="domcontentloaded")
            page.wait_for_selector('#groups a.app[href="geometry/"]')
            page.goto(BASE + f"/geometry/?topic={t}", wait_until="domcontentloaded")
            page.wait_for_selector("#practice:not(.hidden)")
            if not page.url.endswith("/geometry/#practice"): fail(f"{t}: url {page.url}")
            info = page.evaluate("""() => ({n: play.queue.length, uniq: new Set(play.queue.map(q=>q.id)).size,
                ets: play.queue.map(q=>q.et||q.topic), skills: play.queue.map(q=>q.skill), topic: play.sessionRec.topic,
                title: document.getElementById('practiceTitle').textContent})""")
            if info["n"] != 15 or info["uniq"] != 15: fail(f"{t}: queue {info['n']} uniq {info['uniq']}")
            if info["topic"] != t: fail(f"{t}: session topic {info['topic']}")
            if t.startswith("exam-"):
                et = {"exam-sheet": "sheet", "exam-sides": "sides", "exam-angles": "angles", "exam-tri": "tri", "exam-par": "par", "exam-special": "special", "exam-family": "family"}[t]
                wrong = [e for e in info["ets"] if e not in (et, "quad")]
                if wrong: fail(f"{t}: off-topic items {wrong}")
                if t == "exam-sheet" and len(set(info["skills"])) < 8: fail(f"exam-sheet skills not spread: {set(info['skills'])}")
            if t.startswith("midyear-"):
                et = {"midyear-sides": "msides", "midyear-who": "mwho", "midyear-diag": "mdiag", "midyear-names": "mnames", "midyear-peri": "mperi", "midyear-sample": "msample"}[t]
                wrong = [e for e in info["ets"] if e != et]
                if wrong: fail(f"{t}: off-topic items {wrong}")
                if t == "midyear-diag" and len(set(info["skills"])) < 3: fail(f"midyear-diag skills not spread: {set(info['skills'])}")
                if t == "midyear-sample" and len(set(info["skills"])) < 7: fail(f"midyear-sample skills not spread: {set(info['skills'])}")
            single = t in ("exam-family", "midyear-sides", "midyear-who", "midyear-names", "midyear-peri")
            if not single and len(set(info["skills"])) < 3: fail(f"{t}: skills not spread {set(info['skills'])}")
            if t == "midyear":
                from collections import Counter
                c = Counter(info["ets"])
                want = {"msides": 2, "mwho": 1, "mdiag": 2, "mnames": 1, "mperi": 2, "msample": 7}
                if dict(c) != want: fail(f"midyear mix not 2/1/2/1/2 + sample 7: {c}")
                if len(set(sk for sk, e in zip(info["skills"], info["ets"]) if e == "msample")) != 7: fail(f"midyear mix missing sample skills: {info['skills']}")
                print("   midyear full set composition:", dict(c))
            if t == "exam":
                from collections import Counter
                c = Counter(e if e != "quad" else "family" for e in info["ets"])
                if len(c) != 7 or sum(c.values()) != 15 or c.get("sheet") != 3 or any(v != 2 for k, v in c.items() if k != "sheet"): fail(f"exam mix not sheet 3 + 2×6: {c}")
                print("   full set composition:", dict(c))
            page.go_back(); wait_menu(page)
            if "#" in page.url or "?" in page.url: fail(f"{t}: back did not land on clean menu: {page.url}")
            page.go_back(); page.wait_for_selector('#groups a.app[href="geometry/"]')
            ok(f"?topic={t}: session of 15 ({info['title']}) → back → menu → back → hub")

        page.goto(BASE + "/geometry/?show=exam", wait_until="domcontentloaded"); wait_menu(page)
        if "?" in page.url or page.locator("#practice:not(.hidden)").count(): fail("?show=exam")
        ok("?show=exam opens the menu at the quiz block")
        page.goto(BASE + "/geometry/?show=midyear", wait_until="domcontentloaded"); wait_menu(page)
        if "?" in page.url or page.locator("#practice:not(.hidden)").count(): fail("?show=midyear")
        ok("?show=midyear opens the menu at the midyear block")

        # --- triangles: impossible names never correct / never offered as a figure's name; straight angle present ---
        chk = page.evaluate("""() => { const bad=[], imp=['ישר־זווית ושווה צלעות','קהה־זווית ושווה צלעות'];
            BANK_EXAM.filter(q=>q.et==='tri').forEach(q=>{
              if(imp.indexOf(q.answer)>=0 && q.prompt.indexOf('אי אפשר')<0) bad.push('answer '+q.id);
              if(q.prompt.indexOf('אי אפשר')<0 && q.options.some(o=>imp.indexOf(o)>=0)) bad.push('offered '+q.id); });
            const straight = BANK_EXAM.filter(q=>q.et==='angles' && q.answer==='שטוחה').length
              + BANK_EXAM.filter(q=>q.et==='angles' && /שטוחה/.test(q.prompt) && /סרטוט/.test(q.answer)).length;
            return {bad, straight}; }""")
        if chk["bad"]: fail("triangle names: " + ", ".join(chk["bad"]))
        if chk["straight"] < 5: fail(f"straight-angle items: {chk['straight']}")
        ok(f"triangles: impossible combos only in «אי אפשר לסרטט» questions; straight-angle items: {chk['straight']}")

        # --- 3 tries → ask an adult, answer never revealed ---
        page.goto(BASE + "/", wait_until="domcontentloaded")
        page.evaluate("localStorage.removeItem('geometry_emilia_v1')")
        page.goto(BASE + "/geometry/", wait_until="domcontentloaded"); wait_menu(page)
        page.click('button.topic[data-topic="exam"]'); page.wait_for_selector("#practice:not(.hidden)")
        if not page.url.endswith("#practice"): fail("menu click did not push #practice")
        def force(qid):
            page.evaluate(f"() => {{ play.queue[play.idx] = BY_ID['{qid}']; renderQuestion(); }}")
        four = page.evaluate("BANK_EXAM.find(q=>q.options.length===4 && q.svg).id")
        force(four); shot(page, "02-question.png")
        ans = page.evaluate("play.queue[play.idx].answer")
        wrongs = [o for o in page.evaluate("play.queue[play.idx].options") if o != ans]
        for k, w in enumerate(wrongs):
            click_opt(page, w); page.wait_for_timeout(120)
            msg = page.inner_text("#msg")
            if "לא נכון" in msg or "טעות" in msg: fail("wrong-answer wording shown: " + msg)
            if k < 2 and "כדאי לשאול" in msg: fail("ask-adult too early")
        msg = page.inner_text("#msg")
        if "כדאי לשאול את אמא או את המורה" not in msg: fail("no ask-adult message after 3 tries: " + msg)
        if page.locator("#opts .opt.ok").count(): fail("answer revealed after 3 tries")
        if ans in msg: fail("answer text in the message")
        shot(page, "03-ask-adult.png")
        page.wait_for_function("play.idx === 1", timeout=5000)
        it = page.evaluate("play.sessionRec.items[0]")
        if it["outcome"] != "adult" or it["attempts"] != 3: fail(f"item {it}")
        ok("4 choices: 3 tries → ask-an-adult message, answer not shown, item outcome=adult attempts=3")

        three = page.evaluate("BANK_EXAM.find(q=>q.options.length===3).id")
        force(three)
        ans = page.evaluate("play.queue[play.idx].answer")
        wrongs = [o for o in page.evaluate("play.queue[play.idx].options") if o != ans]
        click_opt(page, wrongs[0]); page.wait_for_timeout(120)
        if "כדאי לשאול" in page.inner_text("#msg"): fail("3 choices: ask-adult after 1 miss")
        click_opt(page, ans)
        page.wait_for_function("play.idx === 2", timeout=5000)
        it = page.evaluate("play.sessionRec.items[1]")
        if it["outcome"] != "retry" or it["attempts"] != 2: fail(f"retry item {it}")
        ok("3 choices: one miss then right → outcome=retry (more tries with encouragement)")

        # finish the rest correctly
        while page.evaluate("play.idx < 15 && !document.getElementById('practice').classList.contains('hidden')"):
            i0 = page.evaluate("play.idx"); ans = page.evaluate("play.queue[play.idx].answer")
            click_opt(page, ans)
            page.wait_for_function(f"play.idx > {i0} || !document.getElementById('summary').classList.contains('hidden')", timeout=5000)
        page.wait_for_selector("#summary:not(.hidden)")
        if not page.url.endswith("#summary"): fail("summary url " + page.url)
        if page.locator("#sumAsk .askitem").count() != 1: fail("ask list should have 1 item")
        if page.locator("#sumAsk .aska").count(): fail("summary ask list shows answers")
        shot(page, "04-summary.png")
        ok("summary: ask-about list has the item, without the answer")

        st = page.evaluate("""() => { const db = JSON.parse(localStorage.getItem('geometry_emilia_v1'));
            const s = db.sessions[db.sessions.length-1];
            return { keys: Object.keys(localStorage), q: s.q, topic: s.topic, itemKeys: s.items.map(i=>Object.keys(i).sort().join(',')) }; }""")
        if st["q"] != 15 or st["topic"] != "exam": fail(f"stored session {st}")
        if any(k != ",".join(ITEM_KEYS) for k in st["itemKeys"]): fail(f"item shape changed: {set(st['itemKeys'])}")
        if [k for k in st["keys"] if k.startswith("geometry")] != ["geometry_emilia_v1"]: fail(f"storage keys {st['keys']}")
        row = page.evaluate("CLOUD.rowId")
        if row != "emilia-geometry": fail("cloud row id " + row)
        ok("saved under geometry_emilia_v1 (row emilia-geometry), item fields unchanged")

        page.go_back(); wait_menu(page)
        prog = page.inner_text('[data-prog="exam-sides"]') + page.inner_text('[data-prog="exam-angles"]')
        if "תרגלת" not in prog: fail("menu progress line not updated")
        shot(page, "05-home-after.png")
        ok("back from summary → menu, topic progress shown")

        # parents screen still opens and lists the new skills
        page.click("#btnParentHome"); page.fill("#pinInput", "2604"); page.wait_for_selector("#parent:not(.hidden)")
        if "מבדק" not in page.inner_text("#parentBody") and "לקראת המבדק" not in page.inner_text("#parentBody"): fail("parents table missing quiz session label")
        page.click("#btnBack"); wait_menu(page)
        ok("parents screen shows the quiz session; חזרה → menu")

        # mid-session quit keeps answers
        page.click('button.topic[data-topic="exam-angles"]'); page.wait_for_selector("#practice:not(.hidden)")
        ans = page.evaluate("play.queue[play.idx].answer"); click_opt(page, ans)
        page.wait_for_timeout(1000)
        before = page.evaluate("JSON.parse(localStorage.getItem('geometry_emilia_v1')).sessions.length")
        page.click("#btnQuit"); wait_menu(page)
        after = page.evaluate("JSON.parse(localStorage.getItem('geometry_emilia_v1')).sessions")
        if len(after) != before or after[-1]["q"] != 1: fail("quit lost data")
        ok("mid-session יציאה keeps the answered item")

        serious = [c for c in CONSOLE if "net::" not in c and "Failed to fetch" not in c and "ERR_FAILED" not in c and "supabase" not in c.lower()]
        if serious: fail("console: " + " | ".join(serious[:6]))
        ok("no JS console errors")
        br.close()
    httpd.shutdown(); print("ALL TESTS PASSED")

if __name__ == "__main__":
    main()
