// Subject matte generator for macOS (Apple Vision, runs on-device).
// Reads a video, writes one 8-bit grayscale matte frame per video frame to stdout
// (white = subject). cutout.mjs compiles this file and pipes the frames to FFmpeg.
//
// Usage: vision-matte <video> [--mode foreground|person] [--instances all|largest|center]

import AVFoundation
import CoreImage
import Foundation
import Vision

@main
struct VisionMatte {
  static func fail(_ message: String) -> Never {
    FileHandle.standardError.write((message + "\n").data(using: .utf8)!)
    exit(1)
  }

  static func pickInstances(_ obs: VNInstanceMaskObservation, rule: String) -> IndexSet {
    let all = obs.allInstances
    if rule == "all" || all.count <= 1 { return all }
    let labels = obs.instanceMask
    CVPixelBufferLockBaseAddress(labels, .readOnly)
    defer { CVPixelBufferUnlockBaseAddress(labels, .readOnly) }
    let w = CVPixelBufferGetWidth(labels), h = CVPixelBufferGetHeight(labels)
    let row = CVPixelBufferGetBytesPerRow(labels)
    let base = CVPixelBufferGetBaseAddress(labels)!.assumingMemoryBound(to: UInt8.self)
    var counts = [Int: Int](), weighted = [Int: Double]()
    for y in 0..<h {
      for x in 0..<w {
        let label = Int(base[y * row + x])
        if label == 0 { continue }
        counts[label, default: 0] += 1
        let dx = Double(x) / Double(w) - 0.5, dy = Double(y) / Double(h) - 0.5
        weighted[label, default: 0] += 1.0 / (0.05 + dx * dx + dy * dy)
      }
    }
    let scores = rule == "center" ? weighted : counts.mapValues { Double($0) }
    guard let best = scores.max(by: { $0.value < $1.value })?.key else { return all }
    return IndexSet(integer: best)
  }

  static func main() async {
    let args = CommandLine.arguments
    guard args.count >= 2 else { fail("Usage: vision-matte <video> [--mode foreground|person] [--instances all|largest|center]") }
    func option(_ name: String, _ fallback: String) -> String {
      if let i = args.firstIndex(of: name), i + 1 < args.count { return args[i + 1] }
      return fallback
    }
    let mode = option("--mode", "foreground"), rule = option("--instances", "all")
    let asset = AVURLAsset(url: URL(fileURLWithPath: args[1]))
    guard let track = try? await asset.loadTracks(withMediaType: .video).first else { fail("No video track in \(args[1])") }
    guard let reader = try? AVAssetReader(asset: asset) else { fail("Cannot read \(args[1])") }
    let output = AVAssetReaderTrackOutput(track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
    output.alwaysCopiesSampleData = false
    reader.add(output)
    reader.startReading()

    let context = CIContext(options: [.useSoftwareRenderer: false])
    let out = FileHandle.standardOutput
    var frames = 0, empty = 0
    while let sample = output.copyNextSampleBuffer() {
      guard let pixels = CMSampleBufferGetImageBuffer(sample) else { continue }
      let w = CVPixelBufferGetWidth(pixels), h = CVPixelBufferGetHeight(pixels)
      let handler = VNImageRequestHandler(cvPixelBuffer: pixels, options: [:])
      var maskImage: CIImage? = nil
      do {
        if mode == "person" {
          let request = VNGeneratePersonSegmentationRequest()
          request.qualityLevel = .accurate
          request.outputPixelFormat = kCVPixelFormatType_OneComponent8
          try handler.perform([request])
          if let buffer = request.results?.first?.pixelBuffer { maskImage = CIImage(cvPixelBuffer: buffer) }
        } else {
          let request = VNGenerateForegroundInstanceMaskRequest()
          try handler.perform([request])
          if let obs = request.results?.first {
            let chosen = pickInstances(obs, rule: rule)
            let buffer = try obs.generateScaledMaskForImage(forInstances: chosen, from: handler)
            maskImage = CIImage(cvPixelBuffer: buffer)
          }
        }
      } catch {
        maskImage = nil
      }
      var bytes = [UInt8](repeating: 0, count: w * h)
      if let mask = maskImage {
        let scaled = mask.transformed(by: CGAffineTransform(scaleX: CGFloat(w) / mask.extent.width, y: CGFloat(h) / mask.extent.height))
        bytes.withUnsafeMutableBytes { ptr in
          context.render(scaled, toBitmap: ptr.baseAddress!, rowBytes: w, bounds: CGRect(x: 0, y: 0, width: w, height: h), format: .L8, colorSpace: nil)
        }
      } else {
        empty += 1
      }
      out.write(Data(bytes))
      frames += 1
    }
    if reader.status == .failed { fail("Reading failed: \(reader.error?.localizedDescription ?? "unknown")") }
    FileHandle.standardError.write("vision-matte: \(frames) frames, \(empty) without a subject\n".data(using: .utf8)!)
  }
}
