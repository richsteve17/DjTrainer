import { useRef, useCallback } from 'react'

function makeDeckState() {
  return {
    buffer: null,
    source: null,
    startTime: 0,
    startOffset: 0,
    isPlaying: false,
    playbackRate: 1,
    lowEQ: null,
    midEQ: null,
    highEQ: null,
    gainNode: null,
    xfadeGain: null,
  }
}

export function useAudioEngine() {
  const ctxRef = useRef(null)
  const decksRef = useRef({ A: makeDeckState(), B: makeDeckState() })

  const ensureContext = useCallback(() => {
    if (!ctxRef.current) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      ctxRef.current = ctx

      ;['A', 'B'].forEach(id => {
        const d = decksRef.current[id]

        d.lowEQ = ctx.createBiquadFilter()
        d.lowEQ.type = 'lowshelf'
        d.lowEQ.frequency.value = 200

        d.midEQ = ctx.createBiquadFilter()
        d.midEQ.type = 'peaking'
        d.midEQ.frequency.value = 1000
        d.midEQ.Q.value = 1

        d.highEQ = ctx.createBiquadFilter()
        d.highEQ.type = 'highshelf'
        d.highEQ.frequency.value = 3200

        d.gainNode = ctx.createGain()
        d.gainNode.gain.value = 0.85

        d.xfadeGain = ctx.createGain()
        d.xfadeGain.gain.value = id === 'A' ? 1 : 0

        d.lowEQ.connect(d.midEQ)
        d.midEQ.connect(d.highEQ)
        d.highEQ.connect(d.gainNode)
        d.gainNode.connect(d.xfadeGain)
        d.xfadeGain.connect(ctx.destination)
      })
    }

    const ctx = ctxRef.current
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  }, [])

  const loadTrack = useCallback(async (deckId, file) => {
    const ctx = ensureContext()
    const arrayBuffer = await file.arrayBuffer()
    const buffer = await ctx.decodeAudioData(arrayBuffer)

    const d = decksRef.current[deckId]
    if (d.isPlaying && d.source) {
      d.source.onended = null
      try { d.source.stop() } catch (_) {}
    }
    d.buffer = buffer
    d.source = null
    d.startOffset = 0
    d.isPlaying = false

    return buffer
  }, [ensureContext])

  const play = useCallback((deckId) => {
    const ctx = ensureContext()
    const d = decksRef.current[deckId]
    if (!d.buffer || d.isPlaying) return

    const source = ctx.createBufferSource()
    source.buffer = d.buffer
    source.playbackRate.value = d.playbackRate
    source.connect(d.lowEQ)

    const offset = Math.max(0, Math.min(d.startOffset, d.buffer.duration - 0.01))
    source.start(0, offset)

    source.onended = () => {
      if (d.source === source) {
        d.isPlaying = false
        d.startOffset = 0
      }
    }

    d.source = source
    d.startTime = ctx.currentTime - offset
    d.isPlaying = true
  }, [ensureContext])

  const pause = useCallback((deckId) => {
    const ctx = ctxRef.current
    if (!ctx) return
    const d = decksRef.current[deckId]
    if (!d.isPlaying || !d.source) return
    d.startOffset = Math.min(ctx.currentTime - d.startTime, d.buffer.duration)
    d.source.onended = null
    try { d.source.stop() } catch (_) {}
    d.source = null
    d.isPlaying = false
  }, [])

  const getCurrentTime = useCallback((deckId) => {
    const ctx = ctxRef.current
    const d = decksRef.current[deckId]
    if (!ctx || !d.buffer) return 0
    if (d.isPlaying) {
      return Math.min(ctx.currentTime - d.startTime, d.buffer.duration)
    }
    return d.startOffset
  }, [])

  const seek = useCallback((deckId, time) => {
    const d = decksRef.current[deckId]
    if (!d.buffer) return
    const wasPlaying = d.isPlaying
    if (wasPlaying) pause(deckId)
    d.startOffset = Math.max(0, Math.min(time, d.buffer.duration))
    if (wasPlaying) play(deckId)
  }, [pause, play])

  const setCrossfader = useCallback((val) => {
    // 0 = all A, 1 = all B — equal power crossfade
    const a = decksRef.current.A
    const b = decksRef.current.B
    if (!a.xfadeGain || !b.xfadeGain) return
    const angle = val * (Math.PI / 2)
    a.xfadeGain.gain.value = Math.cos(angle)
    b.xfadeGain.gain.value = Math.cos(Math.PI / 2 - angle)
  }, [])

  const setVolume = useCallback((deckId, val) => {
    const d = decksRef.current[deckId]
    if (d.gainNode) d.gainNode.gain.value = val
  }, [])

  const setEQ = useCallback((deckId, band, db) => {
    const d = decksRef.current[deckId]
    const node = { low: d.lowEQ, mid: d.midEQ, high: d.highEQ }[band]
    if (node) node.gain.value = db
  }, [])

  const setTempo = useCallback((deckId, rate) => {
    const d = decksRef.current[deckId]
    d.playbackRate = rate
    if (d.source) d.source.playbackRate.value = rate
  }, [])

  return {
    loadTrack,
    play,
    pause,
    getCurrentTime,
    seek,
    setCrossfader,
    setVolume,
    setEQ,
    setTempo,
  }
}
