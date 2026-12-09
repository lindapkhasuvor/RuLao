"""Browser regression audit. Run: python scripts/check_browser.py --base http://127.0.0.1:8000/"""
import argparse, json, pathlib, re
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument("--base",default="http://127.0.0.1:8000/")
parser.add_argument("--output",default="browser-report")
args=parser.parse_args()
out=pathlib.Path(args.output);out.mkdir(parents=True,exist_ok=True)
course=json.loads((root/"data/course.json").read_text(encoding="utf-8"))
ready=[r["path"] for r in [course["intro"],*course["lessons"]] if r["ready"]]
routes=["",*ready,"dictionary/","review/","materials/","study/","worksheets/1-5/","worksheets/1-6/"]
issues=[]
def record(route,width,kind,details):
    issues.append(dict(route=route or "/",width=width,kind=kind,details=details))
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width in (320,360,390,768,1280):
        context=browser.new_context(viewport={"width":width,"height":850},device_scale_factor=1,has_touch=width<768,is_mobile=width<768)
        for route in routes:
            page=context.new_page()
            errors=[]
            page.on("pageerror",lambda error:errors.append(str(error)))
            try:
                response=page.goto(args.base.rstrip("/")+"/"+route,wait_until="load",timeout=60000)
                if not response or response.status>=400: record(route,width,"HTTP",str(response.status if response else None))
                page.evaluate("document.fonts.ready")
                page.evaluate("""async () => {for(const im of document.images){if(im.loading==='lazy')im.loading='eager'} await Promise.allSettled([...document.images].map(im=>im.decode()));}""")
                page.wait_for_timeout(250)
                metrics=page.evaluate("""() => {
                  const visible=e=>e.getClientRects().length>0 && getComputedStyle(e).visibility!=='hidden';
                  const d=document.documentElement;
                  return {width:d.clientWidth,scroll:d.scrollWidth,
                    outside:[...document.querySelectorAll('main *,header *')].filter(e=>visible(e)&&e.getBoundingClientRect().right>d.clientWidth+2&&!e.closest('.rl-table,.rl-responsive-table,.rl-pdf-tone-table,svg')).slice(0,12).map(e=>({tag:e.tagName,cls:String(e.className),text:e.textContent.slice(0,80)})),
                    figures:[...document.querySelectorAll('.rl-pdf-scroll,.rl-native-letter-card,.rl-letter-name-grid,.rl-concept-card')].filter(e=>visible(e)&&e.scrollWidth>e.clientWidth+2).map(e=>String(e.className)),
                    hints:[...document.querySelectorAll('.rl-scroll-note')].filter(e=>visible(e)&&(!e.nextElementSibling||e.nextElementSibling.scrollWidth<=e.nextElementSibling.clientWidth+2||e.nextElementSibling.matches('.rl-pdf-scroll'))).length,
                    broken:[...document.images].filter(e=>visible(e)&&(!e.complete||!e.naturalWidth)).map(e=>e.getAttribute('src')),
                    anchors:[...document.querySelectorAll('.rl-jump a[href^="#"]')].filter(e=>!document.getElementById(e.hash.slice(1))).map(e=>e.hash),
                    tiles:[...document.querySelectorAll('.rl-letter-name-tile')].filter(visible).map(e=>e.getBoundingClientRect().width)};
                }""")
                if metrics["scroll"]>metrics["width"]+1: record(route,width,"document overflow",metrics)
                for key in ("figures","hints","broken","anchors"):
                    if metrics[key]: record(route,width,key,metrics[key])
                if errors: record(route,width,"JavaScript",errors)
                if width in (390,1280) or any(x["route"]==(route or "/") and x["width"]==width for x in issues):
                    page.screenshot(path=str(out/(f"{width}-"+(route.strip("/").replace("/","-") or "home")+".png")),full_page=True,timeout=60000)
                if width==390 and route in ready:
                    page.emulate_media(media="print")
                    page.pdf(path=str(out/((route.strip("/").replace("/","-"))+".pdf")),prefer_css_page_size=True,print_background=True)
            except Exception as e: record(route,width,"audit exception",str(e))
            finally: page.close()
        context.close()
    browser.close()
(out/"report.json").write_text(json.dumps({"pages":len(routes),"widths":[320,360,390,768,1280],"issues":issues},ensure_ascii=False,indent=2),encoding="utf-8")
print(json.dumps(issues,ensure_ascii=False,indent=2))
raise SystemExit(bool(issues))
