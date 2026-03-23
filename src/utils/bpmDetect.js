/**
 * Detects BPM from an AudioBuffer using onset-strength autocorrelation.
 * Analyzes up to 60 seconds, targets the 70–180 BPM range.
 */
export function detectBPM(buffer) {
  const sampleRate = buffer.sampleRate
  const channel = buffer.getChannelData(0)

  // Analyze up to 60 seconds
  const maxSamples = Math.min(channel.length, sampleRate * 60)
  const hopSize = 512

  // --- Energy envelope ---
  const numFrames = Math.floor(maxSamples / hopSize)
  const energy = new Float32Array(numFrames)

  for (let i = 0; i < numFrames; i++) {
    let sum = 0
    const start = i * hopSize
    const end = Math.min(start + hopSize, maxSamples)
    for (let j = start; j < end; j++) {
      sum += channel[j] * channel[j]
    }
    energy[i] = sum / (end - start)
  }

  // --- Onset strength: half-wave rectified first difference ---
  const onset = new Float32Array(numFrames)
  for (let i = 1; i < numFrames; i++) {
    onset[i] = Math.max(0, energy[i] - energy[i - 1])
  }

  // --- Autocorrelation over DJ-typical BPM range ---
  const frameRate = sampleRate / hopSize
  const minLag = Math.round((60 / 180) * frameRate)
  const maxLag = Math.round((60 / 70) * frameRate)

  let bestCorr = -Infinity
  let bestLag = Math.round((60 / 120) * frameRate)

  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0
    const n = numFrames - lag
    for (let i = 0; i < n; i++) {
      corr += onset[i] * onset[i + lag]
    }
    corr /= n
    if (corr > bestCorr) {
      bestCorr = corr
      bestLag = lag
    }
  }

  const rawBPM = (frameRate / bestLag) * 60

  // Fold into 70–140 range (handles half/double detection)
  let bpm = rawBPM
  while (bpm > 140) bpm /= 2
  while (bpm < 70) bpm *= 2

  return Math.round(bpm * 10) / 10
}
