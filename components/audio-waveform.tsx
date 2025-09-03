"use client"

import { useEffect, useRef } from "react"

interface AudioWaveformProps {
  filename: string
}

export default function AudioWaveform({ filename }: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const centerY = height / 2

    ctx.clearRect(0, 0, width, height)

    // Create subtle gradient
    const gradient = ctx.createLinearGradient(0, 0, width, 0)
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.1)")
    gradient.addColorStop(0.5, "rgba(255, 255, 255, 0.3)")
    gradient.addColorStop(1, "rgba(255, 255, 255, 0.1)")

    ctx.strokeStyle = gradient
    ctx.lineWidth = 1
    ctx.beginPath()

    // Generate consistent waveform based on filename
    const seed = filename.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)

    for (let x = 0; x < width; x += 1) {
      const frequency = 0.015 + (seed % 8) * 0.001
      const amplitude = 8 + (seed % 15)
      const noise = (Math.random() - 0.5) * 0.3
      const y = centerY + Math.sin(x * frequency + seed) * amplitude * (0.7 + noise)

      if (x === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    }

    ctx.stroke()
  }, [filename])

  return (
    <div className="mt-6">
      <p className="text-xs text-white/40 mb-3 font-light tracking-wide uppercase">Spectral Analysis</p>
      <canvas ref={canvasRef} width={600} height={40} className="w-full h-10 bg-white/[0.01] border border-white/10" />
    </div>
  )
}
