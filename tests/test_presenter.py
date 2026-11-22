"""Compile through the CLI. Set CHROMIUM to a Chromium binary to exercise playback."""
from http.server import BaseHTTPRequestHandler, HTTPServer
import base64
import json
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import time
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
CLI = ([os.environ["TYPST_PRESENT_CLI"]] if "TYPST_PRESENT_CLI" in os.environ
       else [sys.executable, ROOT / "present.py"])


def deck_data(html):
    return json.loads(re.search(r'<script type="application/json" id="deck">(.*?)</script>',
                                html, re.DOTALL)[1])


class PresenterTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workspace = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.workspace.cleanup)
        cls.tmp = Path(cls.workspace.name)
        cls.output = cls.tmp / "demo.html"
        subprocess.run([*CLI, ROOT / "demo.typ",
                        "--build-only", "-o", cls.output], cwd=cls.tmp, check=True)
        cls.html = cls.output.read_text(encoding="utf-8")
        cls.overlay_source = ROOT / "tests" / "overlays.typ"
        overlay_output = cls.tmp / "overlays.html"
        subprocess.run([*CLI, cls.overlay_source, "--root", ROOT,
                        "--build-only", "-o", overlay_output], check=True)
        cls.overlay_html = overlay_output.read_text(encoding="utf-8")

    def test_touying_steps_and_static_export(self):
        deck = deck_data(self.html)
        self.assertEqual(deck["starts"], [1, 2, 5, 6])
        self.assertEqual([p["transition"] and p["transition"]["effect"] for p in deck["pages"]],
                         [None, "morph-objects", None, None, "push", "morph-words"])
        self.assertEqual([i for i, p in enumerate(deck["pages"], 1) if "data-fade=" in p["svg"]], [4])
        subprocess.run(["typst", "compile", ROOT / "demo.typ", self.tmp / "static-{p}.svg"], check=True)
        static = list(self.tmp.glob("static-*.svg"))
        self.assertEqual(len(static), 6)
        for file in static:
            self.assertNotIn('data-typst-label="tdp:', file.read_text(encoding="utf-8"))

    def test_native_visibility_pause_and_cetz(self):
        deck = deck_data(self.overlay_html)
        pages = deck["pages"]
        self.assertEqual(deck["starts"], [1, 5, 8])
        self.assertEqual([(i, p["transition"]["effect"], p["transition"]["duration"])
                          for i, p in enumerate(pages, 1) if p["transition"]],
                         [(2, "fade", 333), (6, "fade", 555), (9, "morph-objects", 650)])
        roots = [ET.fromstring(p["svg"]) for p in pages]
        fades = [sorted(int(n.attrib["data-fade"]) for n in x.findall(".//*[@data-fade]")) for x in roots]
        self.assertEqual(fades, [[], [111, 222], [444], [222], [], [666], [777], [], []])
        self.assertEqual(len(roots[5].find('.//*[@data-object="pair"]')), 2)
        for x in roots[7:]:
            self.assertEqual(len(x.findall('.//*[@data-object="moving"]')), 1)

        # Each color identifies an actual painted element. Check the ordinary
        # paged export and handout against the same visible states as playback.
        colors = {"#123456", "#345678", "#56789a", "#789abc", "#112244"}
        def paints(root):
            return {n.get("fill") for n in root.iter()} & colors

        expected = [set(), {"#123456", "#345678", "#56789a"}, {"#123456", "#56789a", "#789abc"},
                    {"#345678", "#56789a"}, set(), {"#112244"}, {"#112244"}, set(), set()]
        self.assertEqual([paints(x) for x in roots], expected)
        for name, frames in [("false", expected), ("true", [expected[3], expected[6], expected[8]])]:
            prefix = f"overlay-{name}-"
            args = ["typst", "compile", "--root", ROOT, "--input", "handout=" + name, self.overlay_source]
            subprocess.run([*args, self.tmp / (prefix + "{p}.svg")], check=True)
            static = sorted(self.tmp.glob(prefix + "*.svg"))
            self.assertEqual([paints(ET.parse(f).getroot()) for f in static], frames)
            self.assertTrue(all("tdp:" not in f.read_text(encoding="utf-8") for f in static))
            subprocess.run([*args, self.tmp / (name + ".pdf")], check=True)

    def test_alternative_selectors_and_print_parity(self):
        source = ROOT / "tests" / "alternatives.typ"
        output = self.tmp / "selectors.html"
        subprocess.run([*CLI, source, "--root", ROOT, "--build-only", "-o", output], check=True)
        deck = deck_data(output.read_text(encoding="utf-8"))
        self.assertEqual(deck["starts"], [1, 5, 9])

        def branches(page):
            return [json.loads(n.get("data-variant"))["branch"]
                    for n in ET.fromstring(page["svg"]).iter() if "data-variant" in n.attrib]
        self.assertEqual([branches(p) for p in deck["pages"][:8]], [[], [0, 0], [1, 0], [1], [], [0], [0], [1]])
        self.assertEqual([len(branches(p)) for p in deck["pages"][8:]], [2, 3])
        for handout, expected in (("false", len(deck["pages"])), ("true", len(deck["starts"]))):
            args = ["typst", "compile", "--root", ROOT, "--input", "handout=" + handout]
            outputs = []
            for native in ("true", "false"):
                prefix = f"choices-{handout}-{native}-"
                subprocess.run([*args, "--input", "native=" + native, source,
                                self.tmp / (prefix + "{p}.svg")], check=True)
                pages = [p.read_bytes() for p in sorted(self.tmp.glob(prefix + "*.svg"))]
                self.assertEqual(len(pages), expected)
                outputs.append(pages)
            self.assertEqual(outputs[0], outputs[1], "printed pages must match unmodified Touying")

    def test_equation_layout_matches_print_inside_alternatives(self):
        source = ROOT / "tests" / "equations.typ"
        output = self.tmp / "equations.html"
        subprocess.run([*CLI, source, "--root", ROOT, "--build-only", "-o", output], check=True)
        pages = deck_data(output.read_text(encoding="utf-8"))["pages"]
        subprocess.run(["typst", "compile", "--root", ROOT, source, self.tmp / "equation-{p}.svg"], check=True)
        self.assertEqual(len(pages), 6)
        for i, page in enumerate(pages, 1):
            with self.subTest(page=i):
                projected = ET.fromstring(page["svg"].replace(f"p{i}-", ""))
                variants = projected.findall(".//*[@data-variant]")
                self.assertEqual(len(variants), 1 if i <= 4 else 2)
                for variant in variants:
                    self.assertEqual(set(variant.attrib), {"data-variant"})
                    self.assertIsNotNone(variant.find(".//{*}use"), "the group must contain the math glyphs")
                # Strip just the animation groups. The ink, all transforms,
                # equation numbers, and surrounding text must match print.
                for parent in projected.iter():
                    for index, child in reversed(list(enumerate(parent))):
                        if "data-variant" in child.attrib:
                            parent[index:index + 1] = list(child)
                printed = ET.parse(self.tmp / f"equation-{i}.svg").getroot()
                self.assertEqual(ET.tostring(projected), ET.tostring(printed))

    def test_images_shared_across_steps(self):
        # A 4x4 opaque green PNG, reused at two sizes and across a pause.
        encoded = ("iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAA"
                   "EElEQVR4nGPQ7YiCIwbiOAC10xDxbf4XVQAAAABJRU5ErkJggg==")
        (self.tmp / "photo.png").write_bytes(base64.b64decode(encoded))
        source = self.tmp / "images.typ"
        source.write_text(
            '#import "@preview/touying:0.8.0": *\n#import themes.simple: simple-theme, slide\n'
            '#show: simple-theme\n#slide[Start]\n'
            '#slide[#image("photo.png", width: 90pt) #pause More]\n'
            '#slide[#image("photo.png", width: 160pt)]', encoding="utf-8")
        subprocess.run([*CLI, source, "--build-only"], check=True)
        html = source.with_suffix(".html").read_text(encoding="utf-8")
        deck = deck_data(html)
        self.assertEqual(deck["starts"], [1, 2, 4])
        self.assertEqual(html.count(encoded), 1)
        self.assertEqual([p.get("images", []) for p in deck["pages"]], [[], [0], [0], [0]])
        for i, page in enumerate(deck["pages"]):
            self.assertNotIn("data:image/", page["svg"])
            self.assertEqual("preview" in page, i in (1, 3))
            if "preview" in page:
                thumb = base64.b64decode(page["preview"].split(",", 1)[1])
                self.assertLessEqual(max(struct.unpack(">II", thumb[16:24])), 480)
        if os.environ.get("CHROMIUM"):
            self.check_playback("images", html)

    def test_invalid_deck_preserves_existing_output(self):
        shutil.copy(ROOT / "presenter.typ", self.tmp)
        source = self.tmp / "duplicate.typ"
        source.write_text('#import "presenter.typ" as fx\n#fx.object("a")[A] #fx.object("a")[B]',
                          encoding="utf-8")
        output = self.tmp / "previous.html"
        output.write_text("previous deck", encoding="utf-8")
        result = subprocess.run([*CLI, source, "--build-only",
                                 "-o", output], capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("repeats object key", result.stderr)
        self.assertEqual(output.read_text(encoding="utf-8"), "previous deck")

    def test_project_outside_checkout(self):
        project = self.tmp / "出張 発表"
        cwd = self.tmp / "作業場所"
        cwd.mkdir()
        subprocess.run([*CLI, "--init", project], cwd=cwd, check=True)
        subprocess.run([*CLI, "--init"], cwd=project, check=True)
        helper = project / "presenter.typ"
        self.assertEqual(helper.read_bytes(), (ROOT / "presenter.typ").read_bytes())

        (project / "title.txt").write_text("Opening", encoding="utf-8")
        (project / "logo.svg").write_text(
            '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">'
            '<circle cx="5" cy="5" r="4"/></svg>', encoding="utf-8")
        source = project / "talk.typ"
        source.write_text(
            '#import "@preview/touying:0.8.0": *\n#import themes.simple: simple-theme, slide\n'
            '#import "presenter.typ" as fx\n#show: simple-theme\n'
            '#slide[#read("/title.txt") #image("logo.svg")]\n#slide[#fx.transition("push")End]',
            encoding="utf-8")
        subprocess.run([*CLI, source, "--build-only"], cwd=cwd, check=True)
        html = source.with_suffix(".html").read_text(encoding="utf-8")
        self.assertEqual(deck_data(html)["pages"][1]["transition"]["effect"], "push")
        self.assertNotIn("@@JS@@", html)

        helper.write_text("// local changes", encoding="utf-8")
        result = subprocess.run([*CLI, "--init"], cwd=project, capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(helper.read_text(encoding="utf-8"), "// local changes")

    @unittest.skipUnless(os.environ.get("CHROMIUM"), "set CHROMIUM to run the browser geometry checks")
    def test_browser_playback(self):
        example = self.tmp / "alternatives.html"
        subprocess.run([*CLI, ROOT / "examples" / "alternatives.typ", "--root", ROOT,
                        "--build-only", "-o", example], check=True)
        for name, html in (("demo", self.html), ("overlays", self.overlay_html),
                           ("alternatives", example.read_text(encoding="utf-8"))):
            with self.subTest(deck=name):
                self.check_playback(name, html)

    def check_playback(self, name, html):
        script = (ROOT / "tests" / "playback.js").read_text(encoding="utf-8")
        fixture = html.replace("</body>", "<script>" + script + "</script></body>").encode()
        results = []

        class Handler(BaseHTTPRequestHandler):
            def do_GET(self):
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.end_headers()
                self.wfile.write(fixture)

            def do_POST(self):
                results.append(self.rfile.read(int(self.headers["Content-Length"])).decode())
                self.send_response(204)
                self.end_headers()

            def log_message(self, *args):
                pass

        with HTTPServer(("127.0.0.1", 0), Handler) as server:
            server.timeout = 0.5
            url = f"http://127.0.0.1:{server.server_port}/{name}"
            browser = subprocess.Popen([os.environ["CHROMIUM"], "--headless", "--no-first-run",
                                        "--disable-background-networking", "--disable-extensions",
                                        f"--user-data-dir={self.tmp / 'profile'}", url],
                                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            try:
                deadline = time.monotonic() + 20
                while not results and time.monotonic() < deadline and browser.poll() is None:
                    server.handle_request()
                self.assertEqual(results, ["passed"])
            finally:
                browser.terminate()
                browser.wait(timeout=10)


if __name__ == "__main__":
    unittest.main()
