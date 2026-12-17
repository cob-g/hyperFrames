# Shots and cutouts

`scripts/prep-shots.mjs` turns raw footage into band-sized clips (1080x608 by
default) that the composition plays as-is: conformed, graded, treated, and cut
out. Every composition video should come from it, so clips start at media time 0
and already have the right duration.

```bash
node .claude/skills/hype-mask-edit/scripts/prep-shots.mjs video-projects/<slug> [--only id1,id2] [--force]
```

## shots.json

```json
{
  "width": 1080, "height": 608, "fps": 30, "out": "assets/shots",
  "shots": [
    { "id": "helmet-a", "src": "assets/footage/raw/pexels-4608280.mp4", "in": 2.0, "dur": 0.7,
      "anchor": { "by": "head", "x": 0.5, "y": 0.45, "size": 0.36 }, "grade": "shade" },
    { "id": "wheelie", "src": "assets/footage/raw/pexels-9607286.mp4", "in": 1.0, "dur": 1.2,
      "anchor": { "by": "height", "x": 0.5, "y": 0.54, "size": 0.86 }, "grade": "dusk",
      "cutout": { "instances": "largest", "fills": ["negative"] } },
    { "id": "garage-still", "src": "assets/footage/raw/pexels-28209492.mp4", "in": 0, "dur": 0.5,
      "freeze": true, "focus": [0.45, 0.5], "zoom": 1.15, "grade": "moody" }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `in`, `dur` | Source in-point and output duration in seconds. Make `dur` cover the longest use plus any `data-media-start`. |
| `speed`, `reverse`, `flip` | Retime, play backwards, mirror horizontally. |
| `interpolate` | With `speed` below 1, synthesize the in-between frames (FFmpeg `minterpolate`, motion compensated), so slow motion from 24-30 fps footage glides instead of stuttering. Check a full-size frame for warped edges on fast parts (wheels, hands). |
| `freeze` | Hold the first frame for `dur` (frozen cutouts, loop frames). To freeze where an anchored shot is, set `in` to that moment and `anchor.at` to the other shot's `in`, so both get the same crop. |
| `focus`, `zoom` | Manual framing: crop centre as source fractions, and zoom. |
| `anchor` | Measured framing (macOS): `by` is `head`, `height`, or `width`; `x`/`y` are band fractions; `size` is the fraction of band width (head, width) or band height (height); optional `at` and `instances`. |
| `grade` | Base grade (default `moody`). |
| `looks` | Treated copies: `<id>.<look>.mp4`. |
| `cutout` | Alpha cutout `<id>.cut.webm`; `fills` paint the silhouette with a look of this shot; `fillFrom` paints it with another prepared file by name (`"trails"`, `"visor.thermal"`), which must be listed earlier. Also `instances`, `mode`, `smooth`, `feather`, `choke`. |

Outputs are written to `assets/shots/`, along with `framing.json` (crop and
measurement per shot). Unchanged outputs are skipped unless `--force` is passed.

### Other frame sizes

Moves that leave the band need other conforms. Put them in a second shots file
with its own `width` and `height`, and pass it with `--shots`. Outputs go to the
same folder:

- `shots-tall.json` (1080x1920): full-frame breaks. Vertical sources fit best.
- `shots-square.json` (1080x1080, with a cutout): pop-outs. The subject should
  fill about 90% of the height, so the band shows its middle and it crosses both edges.

## Anchoring matched shots

Matched swaps only work when the subject lands in the same spot at the same
size. With `anchor`, the script runs Apple Vision on one source frame, measures
the subject, and crops so the subject sits at `x`/`y` at the given `size`.

- `by: "head"` finds the crown, then scans down until a row's width is about
  twice its depth (a roughly round head or helmet). That stops above the
  shoulders, for both a head on shoulders and a lone helmet.
- Use the same `x`, `y`, and `size` on every shot in a matched run. Choose a
  `size` every source can reach. "anchor limited: the subject is already larger
  than size ..." means the source is too tight; lower `size` for the whole run,
  or choose a wider moment in that clip.
- "shifted to stay inside the frame" means the crop hit the source edge and the
  subject is off-centre. Choose another moment or a smaller `size`.
- Check the run as a three-up with a grid:

  ```bash
  ffmpeg -v error -ss 0.3 -i helmet-a.mp4 -ss 0.3 -i helmet-b.mp4 -ss 0.3 -i helmet-c.mp4 -filter_complex \
    "[0:v]scale=360:203[a];[1:v]scale=360:203[b];[2:v]scale=360:203[c];[a][b][c]hstack=3,drawgrid=w=90:h=50.75:color=red@0.4" \
    -frames:v 1 helmets.png
  ```

## Grades

| Grade | Use |
| --- | --- |
| `none` | Footage that must stay true (bright window fills such as a daylight version of the scene). |
| `moody` | Default base: slight contrast, lower saturation, cool shadows, vignette. |
| `cold` | Blue night and city plates, light trails. |
| `warm` | Sunset, trees, golden plates. |
| `dusk` | Teal shadows with warm highlights; the reference's base look. |
| `night` | Very dark plates; crushes dim footage, so check it. |
| `sodium` | Street-lamp night footage in short cuts: lifts the shadows and keeps the orange. |
| `shade` | Pulls bright daylight (sky, white helmets) down to sit with dusk plates. |

Keep plates near the reference's average luma (about 0.3 on a 0-1 scale);
measure it with `breakdown.mjs` on a draft.

## Looks

| Look | Result | Works best on |
| --- | --- | --- |
| `thermal` | Turbo heat-map colours | Bright, contrasty footage; dark footage turns all blue |
| `fiery` | Black-red-yellow heat map | Mid-tone footage |
| `negative` | Inverted, slightly desaturated | Riders and bikes for white silhouettes; cutout fills |
| `solarize` | Folded highlights | Skies, chrome |
| `icy` | Cyan-blue curves | Night plates |
| `mirror` | Left half mirrored | Symmetric subjects |
| `kaleido` | Four-way mirror | Trees, branches, city lights |
| `neon` | Wrap-around contours: brightness becomes rainbow bands | Any brightness; strongest on gradients such as sun flare and sky |
| `mosaic` | 20 px pixel blocks | Glitch blocks, silences |
| `smear` | Six-frame trail | Fast motion |
| `zoomburst` | Radial zoom blur mixed from four scales | A burst behind a centred cutout |
| `rgb` | Red and blue channels split 18 px apart | 2-frame hit accents |
| `trail` | Bright parts linger (`lagfun`) | Night stunts with lamps and headlights |
| `crimson` | Red monochrome with lifted mids | 2-frame strobes; any brightness |

Add a look by adding a filter chain to `LOOKS` in `prep-shots.mjs`. Test it on a
frame first; a look that barely changes the image wastes a state.

## Cutouts

`scripts/cutout.mjs` also works on any single clip:

```bash
node .claude/skills/hype-mask-edit/scripts/cutout.mjs clip.mp4 --out clip.cut.webm \
  [--mode foreground|person] [--instances all|largest|center] [--fill other.mp4] [--invert] \
  [--smooth 3] [--feather 0.7] [--choke 0] [--matte matte.mov]
```

- `foreground` keeps the rider and the bike; `person` keeps people only.
- `instances`: `largest` for one rider in a busy shot, `center` for a centred
  hero, `all` for groups.
- `choke` (0-100) tightens a soft or haloed edge; `smooth` averages the matte over
  frames to stop flicker; `feather` softens the edge.
- Off macOS, or for difficult shots, make a matte elsewhere (white = subject) and
  pass `--matte`.
- The matte is kept as `<name>.matte.mkv` and reused for fills.

Check cutouts over a strong colour. Decode with `libvpx-vp9`; FFmpeg's built-in
VP9 decoder drops the alpha channel and shows the full frame:

```bash
ffmpeg -v error -f lavfi -i color=c=0xff3355:s=1080x608 -c:v libvpx-vp9 -i clip.cut.webm \
  -filter_complex "[0][1]overlay=shortest=1,select='not(mod(n\,10))',scale=360:-2,tile=4x1" -frames:v 1 cut-check.png
```

## Contact sheets

Look at every prepared clip before building. One frame per shot, six across:

```bash
ffmpeg -v error -ss 0.3 -i a.mp4 -ss 0.3 -i b.mp4 ... -filter_complex "<scale each to 270x152>;<xstack>" -frames:v 1 shots.png
```

Look for: subject size and position, grade consistency across plates, looks that
read at a glance, and cutout edges (flare residue at the bottom, missing limbs,
extra people).
