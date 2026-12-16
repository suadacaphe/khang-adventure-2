// Development tool only, used by tools/voice.mjs. Writes speech to files, silently.
// stdin lines: <file.caf><tab><text>. Arguments: voice-id pitch rate
import AVFoundation
let a = CommandLine.arguments
let synth = AVSpeechSynthesizer()
var jobs: [(String, String)] = []
while let l = readLine() { let p = l.split(separator: "\t").map(String.init); jobs.append((p[0], p[1])) }
func next() {
  guard !jobs.isEmpty else { exit(0) }
  let (file, text) = jobs.removeFirst()
  let u = AVSpeechUtterance(string: text)
  u.voice = AVSpeechSynthesisVoice(identifier: a[1]); u.pitchMultiplier = Float(a[2])!; u.rate = Float(a[3])!
  var out: AVAudioFile?; var done = false
  synth.write(u) { b in
    guard let p = b as? AVAudioPCMBuffer else { return }
    if p.frameLength == 0 { if !done { done = true; out = nil; DispatchQueue.main.async { next() } }; return }
    if out == nil { out = try? AVAudioFile(forWriting: URL(fileURLWithPath: file), settings: p.format.settings, commonFormat: p.format.commonFormat, interleaved: p.format.isInterleaved) }
    try? out?.write(from: p)
  }
}
next(); RunLoop.main.run(until: Date() + 300); print("timeout")
