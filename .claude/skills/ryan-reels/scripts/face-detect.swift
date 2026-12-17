// ryan-reels: face boxes for qa-render.mjs, with Apple Vision (local, no network).
// usage: face-detect <image> [<image> ...]
// prints one JSON line per image: {"file": "...", "w": 1080, "h": 1920, "faces": [{"x", "y", "w", "h", "conf"}]}
// (pixels, origin top-left). qa-render.mjs compiles this once into ~/.cache/hyperframes/bin/ryan-face-detect.
import Foundation
import Vision
import ImageIO

for path in CommandLine.arguments.dropFirst() {
    var faces: [[String: Double]] = []
    var w = 0.0, h = 0.0
    if let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
       let img = CGImageSourceCreateImageAtIndex(src, 0, nil) {
        w = Double(img.width); h = Double(img.height)
        let req = VNDetectFaceRectanglesRequest()
        let handler = VNImageRequestHandler(cgImage: img, options: [:])
        try? handler.perform([req])
        for f in req.results ?? [] {
            let b = f.boundingBox   // normalised, origin bottom-left
            faces.append(["x": b.minX * w, "y": (1 - b.maxY) * h, "w": b.width * w, "h": b.height * h, "conf": Double(f.confidence)])
        }
    }
    let row: [String: Any] = ["file": path, "w": w, "h": h, "faces": faces]
    if let data = try? JSONSerialization.data(withJSONObject: row), let s = String(data: data, encoding: .utf8) { print(s) }
}
