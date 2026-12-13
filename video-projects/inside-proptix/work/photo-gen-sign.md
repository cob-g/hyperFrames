# Open-home A-frame sign generation

One generation through the built-in Codex `image_gen` tool with transparency enabled. The tool did not expose the underlying model name. Credits: OpenAI via Codex image tool.

## Generation 1

- Tool output ID: `exec-37201383-7f1f-47ab-bc19-603c3b846f8c`
- Original: `work/photo-raw/open-home-sign-gen-01.png` (1110 × 1417 RGBA)
- Final: `assets/photo/open-home-sign.png` (1047 × 1328 RGBA)
- Shadow: `assets/photo/open-home-sign-shadow.png` (1410 × 335 RGBA, made locally)

> Use case: product-mockup. Create one photoreal photographic cutout for compositing into a golden-hour Australian suburban real-estate film. Subject: a very ordinary portable Australian real-estate A-frame sidewalk sign, about 65 cm wide and 90 cm tall, with a blank matte warm-white rectangular front insert in a slim dark powder-coated metal frame, real metal rear legs and unobtrusive hinges. Flat front panel with clear straight edges and an entirely empty unmarked face for separately composited text. View mostly from the front with just a little of the RIGHT side and rear support visible, portrait framing, from a modestly elevated standing viewer across a residential street with natural mild telephoto perspective and a slight downward look; front panel should remain broad and nearly square-on. Low warm Australian golden-hour light clearly from camera right, with realistic soft shading and small metal highlights. It should look as if photographed standing on flat short grass, but isolate the entire sign cleanly with genuinely transparent surroundings, including the opening under the A-frame. Keep all feet and hinges in frame. Keep any grass or ground completely outside the cutout and leave the floor shadow for a separate layer. Frame tightly with modest padding. Photograph, not illustration or CGI. Exactly one single sign. Absolutely no text, symbols, logos, markings, lettering, people, extra objects, added borders, or rendered checkerboard.

## Placement and verification

Place the shadow behind the sign. Its top-left offset from the sign PNG is (−315, 1040) in source pixels. Scale both images and the offset by the same factor. Three visible foot contacts are at approximately (35, 1292), (839, 1314), and (1015, 1125) in the sign PNG.

The blank white panel corners, clockwise from the top left, are **(116, 64), (882, 63), (824, 1184), (54, 1161)** in sign PNG pixels measured from its top left. These are the inner edges of the metal frame.

Cropped the generated transparent canvas and cleared stray low-alpha pixels several pixels outside the sign, keeping the original edge antialiasing. Inspected the feet, hinges, outer frame, and gaps over dark navy, olive, and cream backgrounds. The face is blank and no background residue or visible halo remained on those composites.
