"use client"

import { useState, useRef, useEffect } from "react"
import { WheelSoundPlayer } from "@/lib/audioUtils"

interface SpinningWheelProps {
  names: string[]
  onSpinComplete: (selectedName: string) => void
  isSpinning: boolean
}

const COLORS = [
  "#5B68BB", "#A746B9", "#E33F76", "#EB5B4F",
  "#F7A126", "#F7BF46", "#F7E756", "#CEDA53",
  "#95C955", "#25A095", "#3EA0ED", "#7E80CF"
]

export default function SpinningWheel({ names, onSpinComplete, isSpinning }: SpinningWheelProps) {
  const [rotation, setRotation] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const soundPlayerRef = useRef<WheelSoundPlayer | null>(null)

  // Pre-cargar audio al montar
  useEffect(() => {
    soundPlayerRef.current = new WheelSoundPlayer()
    return () => {
      if (soundPlayerRef.current) soundPlayerRef.current.cleanup()
    }
  }, [])

  useEffect(() => {
    drawWheel()
  }, [names])

  useEffect(() => {
    if (isSpinning) spinWheel()
  }, [isSpinning])

  const drawWheel = () => {
    const canvas = canvasRef.current
    if (!canvas || names.length === 0) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const size = canvas.width
    const centerX = size / 2
    const centerY = size / 2
    const radius = size / 2 - 8

    ctx.clearRect(0, 0, size, size)

    const anglePerSegment = (2 * Math.PI) / names.length

    names.forEach((name, index) => {
      const startAngle = index * anglePerSegment
      const endAngle = startAngle + anglePerSegment

      // Segmento
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.arc(centerX, centerY, radius, startAngle, endAngle)
      ctx.closePath()
      ctx.fillStyle = COLORS[index % COLORS.length]
      ctx.fill()

      // Línea divisoria
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.arc(centerX, centerY, radius, startAngle, startAngle)
      ctx.closePath()
      ctx.strokeStyle = "rgba(255,255,255,0.6)"
      ctx.lineWidth = 2
      ctx.stroke()

      // Texto
      ctx.save()
      ctx.translate(centerX, centerY)
      ctx.rotate(startAngle + anglePerSegment / 2)
      ctx.textAlign = "right"
      ctx.fillStyle = "#ffffff"
      const fontSize = names.length > 20 ? 11 : names.length > 12 ? 12 : names.length > 8 ? 14 : 16
      ctx.font = `bold ${fontSize}px 'Segoe UI', system-ui, sans-serif`
      ctx.shadowColor = "rgba(0, 0, 0, 0.5)"
      ctx.shadowBlur = 2
      ctx.shadowOffsetX = 1
      ctx.shadowOffsetY = 1
      // Truncar nombre si es muy largo
      let displayName = name
      const maxWidth = radius - 50
      while (ctx.measureText(displayName).width > maxWidth && displayName.length > 3) {
        displayName = displayName.slice(0, -1)
      }
      if (displayName !== name) displayName += "."
      ctx.fillText(displayName, radius - 15, 4)
      ctx.restore()
    })

    // Borde exterior
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
    ctx.strokeStyle = "rgba(255,255,255,0.8)"
    ctx.lineWidth = 4
    ctx.stroke()

    // Puntos decorativos en el borde
    const dotCount = names.length * 2
    for (let i = 0; i < dotCount; i++) {
      const angle = (2 * Math.PI * i) / dotCount
      const dotX = centerX + (radius - 2) * Math.cos(angle)
      const dotY = centerY + (radius - 2) * Math.sin(angle)
      ctx.beginPath()
      ctx.arc(dotX, dotY, 3, 0, 2 * Math.PI)
      ctx.fillStyle = "rgba(255,255,255,0.5)"
      ctx.fill()
    }

    // Centro
    ctx.beginPath()
    ctx.arc(centerX, centerY, 22, 0, 2 * Math.PI)
    ctx.fillStyle = "#ffffff"
    ctx.fill()
    ctx.strokeStyle = "rgba(0,0,0,0.1)"
    ctx.lineWidth = 2
    ctx.stroke()

    // Círculo interior decorativo
    ctx.beginPath()
    ctx.arc(centerX, centerY, 16, 0, 2 * Math.PI)
    ctx.fillStyle = "#f0f0f0"
    ctx.fill()
  }

  const spinWheel = () => {
    const randomSpin = Math.floor(Math.random() * 360) + 3600
    const duration = 10700
    const startRotation = rotation

    // Audio MP3 y animación arrancan juntos
    if (soundPlayerRef.current) {
      soundPlayerRef.current.start()
    }

    const startTime = performance.now()

    const animate = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)

      // Ease out cúbico para desaceleración natural
      const easeOut = 1 - Math.pow(1 - progress, 3)
      const currentRotation = startRotation + randomSpin * easeOut

      setRotation(currentRotation)

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        // La flecha está arriba (top). En el canvas, 0° = derecha (3 en punto).
        // Arriba = -90° = 270° en coordenadas del canvas.
        // La rotación CSS gira en sentido horario.
        // Para saber qué segmento queda bajo la flecha:
        const normalizedRotation = ((currentRotation % 360) + 360) % 360
        const anglePerSegment = 360 / names.length
        // El ángulo del canvas que queda bajo la flecha (arriba = 270°)
        // es 270° menos la rotación aplicada
        const angleAtPointer = ((270 - normalizedRotation) % 360 + 360) % 360
        const selectedIndex = Math.floor(angleAtPointer / anglePerSegment) % names.length
        onSpinComplete(names[selectedIndex])
      }
    }

    requestAnimationFrame(animate)
  }

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-[520px] mx-auto">
      {/* Puntero SVG profesional */}
      <div className="absolute top-[-14px] sm:top-[-18px] z-10" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>
        <svg className="w-8 h-10 sm:w-10 sm:h-[50px]" viewBox="0 0 40 50" fill="none">
          <path
            d="M20 50 L4 8 C2 3, 6 0, 10 0 L30 0 C34 0, 38 3, 36 8 Z"
            fill="#DC2626"
            stroke="#B91C1C"
            strokeWidth="1.5"
          />
          <ellipse cx="20" cy="10" rx="6" ry="6" fill="white" />
          <ellipse cx="20" cy="10" rx="3.5" ry="3.5" fill="#DC2626" />
        </svg>
      </div>

      {/* Borde exterior decorativo */}
      <div
        className="rounded-full p-1.5 sm:p-2 w-full aspect-square"
        style={{
          background: 'linear-gradient(135deg, #e0e0e0 0%, #ffffff 50%, #d0d0d0 100%)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2), inset 0 2px 4px rgba(255,255,255,0.5)',
        }}
      >
        <div
          className="rounded-full overflow-hidden w-full aspect-square"
          style={{
            transform: `rotate(${rotation}deg)`,
            boxShadow: 'inset 0 0 10px rgba(0,0,0,0.1)',
          }}
        >
          <canvas
            ref={canvasRef}
            width={500}
            height={500}
            className="w-full h-full"
          />
        </div>
      </div>
    </div>
  )
}
