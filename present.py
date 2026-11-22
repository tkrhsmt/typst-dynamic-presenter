#!/usr/bin/env python3
"""Compile a Touying .typ file to a self-contained projection player."""
import argparse
import base64
import json
import math
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import webbrowser
import xml.etree.ElementTree as ET
from html import escape

PACKAGE_DIR = Path(__file__).resolve().parent
PLAYER = PACKAGE_DIR / "player"
SVG = "http://www.w3.org/2000/svg"
XLINK = "http://www.w3.org/1999/xlink"
EMBEDDED_IMAGE = re.compile(r"^data:(image/[\w.+-]+);base64,")
ET.register_namespace("", SVG)
ET.register_namespace("xlink", XLINK)
ET.register_namespace("html", "http://www.w3.org/1999/xhtml")


def group_drawing_ranges(parent):
    """Group marked Typst content and CeTZ drawings in their original paint order."""
    children = list(parent)
    stack = []
    output = []
    changed = False
    for child in children:
        marker = child
        while marker.tag == f"{{{SVG}}}g" and len(marker) == 1 and "data-typst-label" not in marker.attrib:
            marker = marker[0]
        label = marker.get("data-typst-label", "")
        if label.startswith("tdp:"):
            data = json.loads(label[4:])
            if data["kind"] == "begin":
                group = ET.Element(f"{{{SVG}}}g", {"data-typst-label": "tdp:" + json.dumps(data["mark"])})
                (stack[-1] if stack else output).append(group)
                stack.append(group)
                changed = True
                continue
            if data["kind"] == "end":
                if not stack:
                    raise ValueError("Unexpected end of an animation group")
                stack.pop()
                continue
        if len(child):
            group_drawing_ranges(child)
        (stack[-1] if stack else output).append(child)
    if stack:
        raise ValueError("Unclosed animation group")
    if changed:
        parent[:] = output


def read_page(path, page_number, images=None):
    """Keep glyphs, clipping paths and gradients local to each mounted page."""
    svg = ET.parse(path).getroot()
    group_drawing_ranges(svg)
    ids = {node.attrib["id"]: f'p{page_number}-{node.attrib["id"]}'
           for node in svg.iter() if "id" in node.attrib}
    transition = None
    objects = set()
    page_images = set()
    for node in svg.iter():
        for attr, value in list(node.attrib.items()):
            if attr == "id":
                node.set(attr, ids[value])
            elif (images is not None and node.tag == f"{{{SVG}}}image"
                  and attr in ("href", f"{{{XLINK}}}href") and EMBEDDED_IMAGE.match(value)):
                image_id = images.setdefault(value, len(images))
                page_images.add(image_id)
                del node.attrib[attr]
                node.set("data-tdp-image", str(image_id))
            elif attr in ("href", f"{{{XLINK}}}href") and value.startswith("#") and value[1:] in ids:
                node.set(attr, "#" + ids[value[1:]])
            elif "url(#" in value:
                node.set(attr, re.sub(r"url\(#([^)]*)\)", lambda m: f"url(#{ids.get(m[1], m[1])})", value))

        label = node.get("data-typst-label", "")
        if not label.startswith("tdp:"):
            continue
        mark = json.loads(label[4:])
        del node.attrib["data-typst-label"]
        kind = mark["kind"]
        if kind == "transition":
            if transition is not None:
                raise ValueError(f"Page {page_number} has more than one transition")
            transition = mark
        elif kind in ("object", "word"):
            key = mark["key"]
            if kind == "object":
                part = (key, mark.get("layer"))
                if part in objects:
                    raise ValueError(f"Page {page_number} repeats object key {key!r}")
                objects.add(part)
                if "layer" in mark:
                    node.set("data-object-layer", str(mark["layer"]))
            node.set("data-" + kind, key)
        elif kind == "fade":
            node.set("data-fade", str(mark["duration"]))
        elif kind == "variant":
            node.set("data-variant", json.dumps(mark, ensure_ascii=False, separators=(",", ":")))
    page = {"svg": ET.tostring(svg, encoding="unicode"), "transition": transition}
    if page_images:
        page["images"] = sorted(page_images)
    return page


def image_templates(images):
    # Inert text keeps the original bytes offline, outside the JSON and SVG parsers.
    templates = []
    for uri, image_id in images.items():
        header, encoded = uri.split(",", 1)
        mime = header[5:].split(";")[0]
        templates.append(f'<template id="tdp-image-{image_id}" data-type="{mime}">'
                         f'{escape(encoded, quote=False)}</template>')
    return "".join(templates)


def add_image_previews(source, options, pages, starts):
    groups = {}
    for number in starts:
        page = pages[number - 1]
        if "images" in page:
            _, _, width, height = map(float, ET.fromstring(page["svg"]).attrib["viewBox"].split())
            # Group similar physical sizes into one Typst invocation. Even for
            # a poster-sized slide the preview's longest edge is at most 480 px.
            ppi = 2 ** math.floor(math.log2(480 * 72 / max(width, height, 1)))
            groups.setdefault(ppi, []).append(number)
    if not groups:
        return
    # The overview can display many cards at once. Bake its small images so it
    # never has to decode every full-resolution photo just to show the chooser.
    with tempfile.TemporaryDirectory(prefix="typst-previews-") as tmp:
        for ppi, selected in groups.items():
            subprocess.run(["typst", "compile", *options, "--ppi", str(ppi), "--pages",
                            ",".join(map(str, selected)), str(source), f"{tmp}/{{p}}.png"], check=True)
            for number in selected:
                png = (Path(tmp) / f"{number}.png").read_bytes()
                pages[number - 1]["preview"] = "data:image/png;base64," + base64.b64encode(png).decode("ascii")


def build(source, root, output):
    version = subprocess.check_output(["typst", "--version"], text=True).strip()
    match = re.search(r"typst (\d+)\.(\d+)", version)
    if not match or tuple(map(int, match.groups())) < (0, 15):
        raise ValueError(f"Typst 0.15 or later is required (found {version})")
    options = ["--root", str(root), "--input", "dynamic-presenter=1"]
    images = {}
    with tempfile.TemporaryDirectory(prefix="typst-presenter-") as tmp:
        subprocess.run(["typst", "compile", *options, str(source), f"{tmp}/{{p}}.svg"], check=True)
        files = sorted(Path(tmp).glob("*.svg"), key=lambda f: int(f.stem))
        pages = [read_page(path, int(path.stem), images) for path in files]

    if not pages:
        raise ValueError("The document has no pages")
    query = ('(starts: query(<touying-metadata>).filter(m => m.value == (kind: "touying-new-slide"))'
             '.map(m => m.location().page()), '
             'pauses: query(<tdp-pause-transition>).map(m => (m.location().page(), m.value)))')
    metadata = json.loads(subprocess.check_output(["typst", "eval", *options, "--in", str(source), query]))
    for page, transition in metadata["pauses"]:
        frame = pages[page - 1]
        if frame["transition"] not in (None, transition):
            raise ValueError(f"Page {page} has conflicting transitions")
        frame["transition"] = transition
    starts = metadata["starts"]
    starts = sorted({1, *starts}) if starts else list(range(1, len(pages) + 1))
    add_image_previews(source, options, pages, starts)
    deck = {"pages": pages, "starts": starts}
    data = json.dumps(deck, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    template = (PLAYER / "index.html").read_text(encoding="utf-8")
    assets = {"TITLE": escape(source.stem), "CSS": (PLAYER / "stage.css").read_text(encoding="utf-8"),
              "JS": (PLAYER / "stage.js").read_text(encoding="utf-8"), "DECK": data,
              "IMAGES": image_templates(images)}
    document = re.sub(r"@@(TITLE|CSS|JS|DECK|IMAGES)@@", lambda m: assets[m[1]], template)

    output.parent.mkdir(parents=True, exist_ok=True)
    # A failed compile or write must leave a previous working deck intact.
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=output.parent, delete=False) as file:
        tmp_path = Path(file.name)
        try:
            file.write(document)
            file.close()
            os.replace(tmp_path, output)
        finally:
            tmp_path.unlink(missing_ok=True)
    return len(starts), len(pages)


def init_project(directory):
    helper = directory / "presenter.typ"
    contents = (PACKAGE_DIR / "presenter.typ").read_bytes()
    directory.mkdir(parents=True, exist_ok=True)
    try:
        file = helper.open("xb")
    except FileExistsError:
        if helper.is_file() and helper.read_bytes() == contents:
            return helper
        raise ValueError(f"{helper} already exists with different content. Your copy was kept.") from None
    try:
        with file:
            file.write(contents)
    except OSError:
        helper.unlink(missing_ok=True)
        raise
    return helper


def main(*, checkout_root=None):
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument("source", nargs="?", type=Path, help="Touying .typ file")
    action.add_argument("--init", nargs="?", const=Path("."), type=Path, metavar="DIR",
                        help="place the bundled presenter.typ in DIR (default: current directory)")
    parser.add_argument("-o", "--output", type=Path, help="output HTML (default: next to the source)")
    parser.add_argument("--root", type=Path, help="Typst project root (overrides TYPST_ROOT)")
    parser.add_argument("--build-only", action="store_true", help="write the HTML without opening the browser")
    args = parser.parse_args()
    if args.init is not None:
        if args.output or args.root or args.build_only:
            parser.error("--output, --root and --build-only apply to a .typ source")
        try:
            print(init_project(args.init.resolve()))
        except (OSError, ValueError) as error:
            print(f"Error: {error}", file=sys.stderr)
            return 1
        return 0
    source = args.source.resolve()
    output = (args.output or source.with_suffix(".html")).resolve()
    if source.suffix.lower() != ".typ" or not source.is_file():
        parser.error(f"expected an existing .typ file: {source}")
    if output.suffix.lower() not in (".html", ".htm"):
        parser.error("the output must have an .html or .htm extension")
    default_root = checkout_root if checkout_root in source.parents else source.parent
    root = args.root or os.environ.get("TYPST_ROOT") or default_root
    try:
        slides, frames = build(source, Path(root).resolve(), output)
    except FileNotFoundError as error:
        print(f"Error: {error}. Check that Typst is on PATH and the player files are installed.", file=sys.stderr)
        return 1
    except subprocess.CalledProcessError as error:
        return error.returncode or 1
    except (ValueError, OSError, ET.ParseError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1
    print(f"{output} ({slides} slides, {frames} frames)")
    if not args.build_only and not webbrowser.open(output.as_uri()):
        print("Open the HTML file in your browser to start presenting.", file=sys.stderr)
    return 0


if __name__ == "__main__":
    # Preserve the checkout launcher's historical root for nested manuscripts.
    sys.exit(main(checkout_root=Path.cwd()))
