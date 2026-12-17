// Batch OCR with Apple Vision. Usage: ocr <dir> <out.jsonl>
// Emits one JSON line per image: {"f": name, "t": [[text, conf, x, y, w, h], ...]}
// Boxes are in pixels with a top-left origin.
import Foundation
import Vision
import AppKit

let args = CommandLine.arguments
let dir = URL(fileURLWithPath: args[1])
let outPath = args[2]
let files = try FileManager.default.contentsOfDirectory(atPath: dir.path)
  .filter { $0.hasSuffix(".jpg") || $0.hasSuffix(".png") }.sorted()

var results = [String](repeating: "", count: files.count)
let lock = NSLock()

DispatchQueue.concurrentPerform(iterations: files.count) { i in
  let url = dir.appendingPathComponent(files[i])
  guard let img = NSImage(contentsOf: url),
        let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { return }
  let W = Double(cg.width), H = Double(cg.height)
  let req = VNRecognizeTextRequest()
  req.recognitionLevel = .accurate
  req.usesLanguageCorrection = false
  req.minimumTextHeight = 0.02
  let handler = VNImageRequestHandler(cgImage: cg, options: [:])
  try? handler.perform([req])
  var items: [[Any]] = []
  for obs in req.results ?? [] {
    guard let c = obs.topCandidates(1).first else { continue }
    let b = obs.boundingBox
    items.append([c.string, Double(c.confidence),
                  Int(b.minX * W), Int((1 - b.maxY) * H), Int(b.width * W), Int(b.height * H)])
  }
  let obj: [String: Any] = ["f": files[i], "t": items]
  let data = try! JSONSerialization.data(withJSONObject: obj)
  lock.lock(); results[i] = String(data: data, encoding: .utf8)!; lock.unlock()
}

try results.filter { !$0.isEmpty }.joined(separator: "\n").write(toFile: outPath, atomically: true, encoding: .utf8)
print("ocr: \(files.count) images -> \(outPath)")
