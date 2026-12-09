"""Static release checks for RuLao. Run from repository root."""
import json,re,pathlib
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
from build_catalog import outputs
root=pathlib.Path(__file__).resolve().parents[1]
def read(p): return p.read_text(encoding="utf-8")
def load(p): return json.loads(read(root/p))
def require(ok,message):
    if not ok: raise AssertionError(message)
class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True); self.ids=[]; self.links=[]; self.forms=[]; self.answers=[]; self.quiz=None; self.field=None; self.bindings=[]; self.scripts=[]; self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get("id"): self.ids.append(a["id"])
        for k in ("href","src"):
            if a.get(k): self.links.append(a[k])
        if tag=="script" and a.get("src"): self.scripts.append(a["src"])
        if a.get("data-lexicon-id"): self.bindings.append(a["data-lexicon-id"])
        for k in ("quiz","save"):
            if a.get("data-"+k): self.forms.append((k,a["data-"+k]))
        if tag=="form" and a.get("data-quiz"): self.quiz=a["data-quiz"]
        if tag=="fieldset" and self.quiz and "data-answer" in a: self.field=[self.quiz,a["data-answer"],[],False]
        if self.field is not None and tag=="select": self.field[3]=True
        if self.field is not None and tag=="option": self.field[2].append(a.get("value",""))
    def handle_endtag(self,tag):
        if tag=="fieldset" and self.field is not None: self.answers.append(self.field);self.field=None
        if tag=="form": self.quiz=None
data=load("data/course.json"); rows=data["lessons"]; lessons=[data["intro"],*rows]
ids=[r["id"] for r in lessons]; ready={r["id"] for r in lessons if r["ready"]}
require(len(rows)==74 and len(ids)==len(set(ids)),"Course IDs")
require(len(data["modules"])==7,"Modules")
lex=load("data/lexicon.json")["entries"]; lexids=[x["id"] for x in lex]
require(len(lexids)==len(set(lexids)),"Duplicate lexical ID")
legacy=[x["legacyReviewKey"] for x in lex]; require(len(legacy)==len(set(legacy)),"Duplicate legacy review key")
for x in lex:
    require(x["lesson"] in ready and x["lao"] and x["locales"]["ru"]["transcription"] and x["locales"]["ru"]["translation"],x["id"])
    if x.get("image"): require((root/x["image"]).is_file(),x["image"])
knowledge=load("data/knowledge.json")["lessons"]
require({x["lesson"] for x in knowledge}==ready,"Knowledge registry coverage")
skills=[s["id"] for x in knowledge for s in x["skills"]];require(len(skills)==len(set(skills)),"Duplicate skill ID")
registry=load("data/exercises.json"); forms={x["lesson"]:[(v["kind"],v["id"]) for v in x["forms"]] for x in registry["lessons"]}
require(set(forms)==ready,"Exercise registry coverage")
seen=set(); n=0
for r in lessons:
    p=root/r["path"]; s=read(p/"index.html"); doc=Page(s)
    require(r["title"] in s,(r["id"],"title"))
    require(("audio" in doc.ids)==r["audio"],(r["id"],"audio"))
    require((p/"audio/index.json").exists()==r["audio"],(r["id"],"manifest"))
    if r["audio"]:
        m=load(str((p/"audio/index.json").relative_to(root))); require(m["lesson"]==r["id"],r["id"])
        for t in m["tracks"]: require(t["status"]=="verified" and re.fullmatch(r"[A-Za-z0-9_-]+\.mp3",t["file"]) and (p/"audio"/t["file"]).is_file(),t)
    if r["ready"]:
        require({"theory","practice","lesson-finish"}<=set(doc.ids),(r["id"],"sections"))
        require(doc.forms==forms[r["id"]],(r["id"],"exercise registry stale"))
        require(len(doc.ids)==len(set(doc.ids)),(r["id"],"duplicate HTML ID"))
        for k,v in doc.forms: require(v not in seen,(r["id"],v));seen.add(v)
        for quiz,answer,options,is_select in doc.answers:
            require(not is_select or answer in options,(r["id"],quiz,answer)); n+=1
        require(all(x in lexids for x in doc.bindings),(r["id"],"unknown vocabulary binding"))
        script_names=[urlsplit(x).path.rsplit("/",1)[-1] for x in doc.scripts]
        require("catalog.js" in script_names and "core.js" in script_names and script_names.index("catalog.js")<script_names.index("core.js")<script_names.index("course.js"),(r["id"],"script order"))
        for a in re.findall(r'<nav class="rl-jump"[^>]*>(.*?)</nav>',s,re.S):
            for anchor in re.findall(r'href="#([^"]+)"',a): require(anchor in doc.ids,(r["id"],anchor))
    else: require("lesson-finish" not in doc.ids,(r["id"],"draft marked as ready"))
    for v in r.get("resources",{}).values(): require((root/v).exists(),v)
for p in root.rglob("*.html"):
    if "templates" in p.relative_to(root).parts: continue
    for href in Page(read(p)).links:
        u=urlsplit(href)
        if u.scheme or u.netloc or u.path.startswith("/") or not u.path: continue
        target=p.parent/unquote(u.path);require(target.exists(),(str(p.relative_to(root)),href))
for path,content in outputs().items(): require(read(root/path)==content,("Stale generated file",path))
print(f"OK: {len(rows)} lessons, {len(ready)} published pages, {len(lex)} vocabulary records, {len(seen)} form IDs, {n} answer keys; relative links and catalogue")


# Regression guard: reviewed letter-name grids must remain native HTML, not PDF crops.
expected_names={"ກ":"коа:`","ດ":"доа:`","ຕ":"тоа:`","ບ":"боа:`"}
for lesson,expected_grids in [("1-5",2),("1-6",1)]:
    for filename in ("index.html","approved-theory.html"):
        page=read(root/"lessons"/lesson/filename)
        tiles=re.findall(r'<div class="rl-mid rl-letter-name-tile">\s*<span lang="lo">([^<]+)</span>\s*<strong>([^<]+)</strong>\s*</div>',page)
        require(len(tiles)==4*expected_grids,(lesson,filename,"letter name tile count"))
        for letter,name in expected_names.items():
            require(tiles.count((letter,name))==expected_grids,(lesson,filename,"letter name regression",letter))
        require(page.count('class="rl-letter-name-grid"')==expected_grids,(lesson,filename,"compact letter grid"))
        require(not re.search(r'aria-label="[КДТБ]"',page),(lesson,filename,"old sound-only figure"))
        if lesson=="1-5":
            require(page.count('class="rl-native-letter-card"')==4,(lesson,filename,"native association cards"))
for path in ("AGENTS.md","docs/DESIGN.md","docs/BRAND.md","docs/LESSON_TEMPLATE.md"):
    require("LEARNING_UI_STANDARD.md" in read(root/path),(path,"missing learning UI standard"))
require((root/"docs/LEARNING_UI_STANDARD.md").is_file(),"Missing mandatory learning UI standard")
print("OK: approved letter-name cards and learning UI documentation; browser layout still requires separate validation")
