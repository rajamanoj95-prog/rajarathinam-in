# Re-slice the prototype's single <style> block into src/styles/NN-*.css, keeping cascade order.
# Usage: python3 tools/slice_css.py design-reference/prototype-site.html src/styles
# Line ranges below match the prototype snapshot in design-reference/; update them if the prototype changes.
import sys
src, out = sys.argv[1], sys.argv[2]
L = open(src, encoding='utf-8').read().split('\n')
dead = {26,27,33,34,35,36,94,95,*range(128,131),*range(132,141),*range(143,151),210,218,219,239,240,*range(242,251),344,567,568}
parts = [
 ("01-base-header-menu", 11, 69, "Tokens, base, header, sound pill hide, route menu"),
 ("02-hero", 70, 102, "Hero readings, scroll cue, sound pill"),
 ("03-how-i-work", 103, 127, "How I work: pinned lamp steps"),
 ("04-shared", 128, 150, "Shared definition-list defaults"),
 ("05-selected-work", 151, 221, "Selected work: trip cards + isometric models"),
 ("06-about", 222, 261, "About: odometer drum"),
 ("07-playground", 262, 286, "AI Playground: garage bays"),
 ("08-testimonials", 287, 326, "Testimonials: pillion notes"),
 ("09-contact", 327, 383, "Contact: handlebar switch + rows"),
 ("10-plate", 384, 428, "How it's made: build plate + stamps"),
 ("20-rhythm", 429, 467, "Layout rhythm: 4/8 spacing pass (overrides the section files above)"),
 ("30-desktop", 468, 628, "Desktop >=1024, tablet landscape 1024-1279, short screens"),
 ("40-loader", 629, 657, "Loader: cluster start-up"),
 ("41-dial-and-trip-highlight", 658, 676, "Hairline dial strokes; trip result highlight"),
 ("50-desktop-pass2", 677, 766, "Desktop pass 2: alignment, hover micro-interactions, hero balance"),
 ("60-tablet-portrait", 767, 797, "Tablet portrait 600-1023"),
]
imports = []
for name, a, b, title in parts:
    body = [L[i-1] for i in range(a, b+1) if i not in dead]
    while body and not body[0].strip(): body.pop(0)
    while body and not body[-1].strip(): body.pop()
    open(f"{out}/{name}.css", "w", encoding='utf-8').write(f"/* {title}\n   Ported from the approved prototype (handoff/design/site.html). Files load in numeric order: later files override earlier ones. */\n" + "\n".join(body) + "\n")
    imports.append(name)
import glob, os
imports += sorted(os.path.basename(f)[:-4] for f in glob.glob(f"{out}/7*.css"))  # build-only additions load last
open(f"{out}/index.css","w").write("/* Cascade order matters: these mirror the prototype's single stylesheet, top to bottom. */\n" + "\n".join(f"@import './{n}.css';" for n in imports) + "\n")
