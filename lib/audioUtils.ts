// Web Audio API con buffer pre-cargado para latencia mínima
export class WheelSoundPlayer {
  private audioContext: AudioContext | null = null
  private audioBuffer: AudioBuffer | null = null
  private sourceNode: AudioBufferSourceNode | null = null
  private gainNode: GainNode | null = null
  private loaded: boolean = false

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      this.preload()
    }
  }

  private async preload() {
    if (!this.audioContext) return

    try {
      const response = await fetch('/audio/audio-ruleta.mp3')
      const arrayBuffer = await response.arrayBuffer()
      this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer)
      this.loaded = true
    } catch (err) {
      console.error("Error pre-cargando audio:", err)
    }
  }

  async start() {
    if (!this.audioContext || !this.audioBuffer) return

    // Reanudar contexto si está suspendido (política de autoplay)
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume()
    }

    // Detener cualquier reproducción anterior
    this.stopSource()

    // Crear nodos frescos cada vez
    this.sourceNode = this.audioContext.createBufferSource()
    this.gainNode = this.audioContext.createGain()

    this.sourceNode.buffer = this.audioBuffer
    this.gainNode.gain.value = 0.7

    this.sourceNode.connect(this.gainNode)
    this.gainNode.connect(this.audioContext.destination)

    // Arrancar con precisión de hardware
    this.sourceNode.start(this.audioContext.currentTime)
  }

  stop() {
    if (!this.gainNode || !this.audioContext) {
      this.stopSource()
      return
    }

    // Fade out suave de 300ms
    const now = this.audioContext.currentTime
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now)
    this.gainNode.gain.linearRampToValueAtTime(0, now + 0.3)

    // Detener después del fade out
    const source = this.sourceNode
    setTimeout(() => {
      if (source) {
        try { source.stop() } catch {}
      }
    }, 350)

    this.sourceNode = null
    this.gainNode = null
  }

  private stopSource() {
    if (this.sourceNode) {
      try { this.sourceNode.stop() } catch {}
      this.sourceNode = null
    }
    this.gainNode = null
  }

  cleanup() {
    this.stopSource()
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
  }
}
