"""Build generated public data from the canonical Russian edition. No external dependencies."""
import argparse, json, pathlib
root=pathlib.Path(__file__).resolve().parents[1]
def load(name): return json.loads((root/name).read_text(encoding="utf-8"))
def outputs():
    c=load("data/course.json"); lex=load("data/lexicon.json"); ui=load("data/locales/ru.json")
    ready={x["id"] for x in [c["intro"], *c["lessons"]] if x["ready"]}
    data={"course":c,"lexicon":lex,"ui":ui}
    rows=[[x["lao"],x["locales"]["ru"]["transcription"],x["locales"]["ru"]["translation"],x["lesson"]] for x in lex["entries"] if x["lesson"] in ready and "ru" in x["locales"]]
    return {"assets/catalog.js":"/* Generated from data/course.json, data/lexicon.json and data/locales/ru.json; do not edit. */\nwindow.RuLaoCatalog="+json.dumps(data,ensure_ascii=False,separators=(",",":"))+";\n",
            "data/review.json":json.dumps(rows,ensure_ascii=False,indent=2)+"\n"}
def main():
    p=argparse.ArgumentParser();p.add_argument("--check",action="store_true");args=p.parse_args()
    for name,content in outputs().items():
        path=root/name
        if args.check:
            assert path.exists() and path.read_text(encoding="utf-8")==content, f"Stale generated file: {name}"
        else: path.write_text(content,encoding="utf-8")
    print("Catalog OK")
if __name__=="__main__": main()
