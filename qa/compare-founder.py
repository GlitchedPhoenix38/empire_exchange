# Optional visual regression comparator, requires Pillow in the QA environment.
# Usage: python qa/compare-founder.py before-output after-output
from pathlib import Path
from PIL import Image, ImageChops
import json
import sys

if len(sys.argv) != 3:
    raise SystemExit("Usage: python qa/compare-founder.py BEFORE AFTER")

before, after = map(Path, sys.argv[1:])
baseline = json.loads((before / "results.json").read_text(encoding="utf-8"))
candidate = json.loads((after / "results.json").read_text(encoding="utf-8"))
assert baseline["scale"] == candidate["scale"], "Compare with the same pixel scale"
assert len(baseline["results"]) == len(candidate["results"]) == 10
for old, new in zip(baseline["results"], candidate["results"]):
    assert (old["fixture"], old["pose"], old["renderer"], old["canvas"]) == (
        new["fixture"], new["pose"], new["renderer"], new["canvas"]
    ), "Fixture or renderer differed"
    name = old["fixture"] + "-" + old["pose"] + ".png"
    assert new["triangles"] == old["triangles"], f"Triangle count changed: {name}"
    assert new["drawCalls"] <= 0.60 * old["drawCalls"], f"Draw count regression: {name}"
    assert new["bufferCount"] < old["bufferCount"], f"Buffer count regression: {name}"
    assert new["bufferBytes"] - old["bufferBytes"] <= 200000, f"Allocation tradeoff too large: {name}"
    with Image.open(before / name) as a, Image.open(after / name) as b:
        assert a.size == b.size
        diff = ImageChops.difference(a.convert("RGB"), b.convert("RGB"))
        maxima = [max(pixel) for pixel in diff.get_flattened_data()] if hasattr(diff, "get_flattened_data") else [max(pixel) for pixel in diff.getdata()]
        changed = sum(value > 0 for value in maxima)
        # Same-browser fixed-timestamp comparison; permit a few raster-edge rounding differences.
        assert changed <= 12 and max(maxima) <= 20, f"Visible pose regression: {name}"
        print(f"PASS {name}: {old['drawCalls']} -> {new['drawCalls']} draws; {changed}/{len(maxima)} changed pixels; max delta {max(maxima)}")
