document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("background-animation-canvas") || document.getElementById("background-canvas")
  if (!canvas) return

  const ctx = canvas.getContext("2d")

  // Read line color from CSS variable; fall back to a subtle dark line for light bg.
  const rootStyles = getComputedStyle(document.documentElement)
  const cssLineColor = rootStyles.getPropertyValue("--line-color").trim()
  const lineColor = cssLineColor || "rgba(17, 24, 39, 0.12)"

  let lines = []
  const numLines = 100
  const maxLineLength = 180
  const minLineLength = 60
  const maxThickness = 1.5
  const minThickness = 0.5
  const maxScrollParallax = 0.8
  const minScrollParallax = 0.2
  const maxDriftSpeed = 0.3
  const minDriftSpeed = 0.05
  const maxRotationSpeed = 0.0005

  function resizeCanvas() {
    canvas.width = window.innerWidth
    canvas.height = document.body.scrollHeight
    initLines()
  }

  function initLines() {
    lines = []
    for (let i = 0; i < numLines; i++) {
      lines.push(createLine())
    }
  }

  function createLine() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      length: Math.random() * (maxLineLength - minLineLength) + minLineLength,
      angle: Math.random() * Math.PI * 2,
      scrollParallax: Math.random() * (maxScrollParallax - minScrollParallax) + minScrollParallax,
      driftX: (Math.random() - 0.5) * maxDriftSpeed,
      driftY: (Math.random() - 0.5) * maxDriftSpeed,
      rotationSpeed: (Math.random() - 0.5) * maxRotationSpeed,
      thickness: Math.random() * (maxThickness - minThickness) + minThickness,
    }
  }

  function drawLines() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    lines.forEach((line) => {
      ctx.save()
      ctx.translate(line.x, line.y)
      ctx.rotate(line.angle)

      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(line.length, 0)

      ctx.strokeStyle = lineColor // <-- now theme-aware
      ctx.lineWidth = line.thickness
      ctx.stroke()
      ctx.restore()
    })
  }

  let lastScrollY = window.scrollY
  let animationFrameId

  function animate() {
    const currentScrollY = window.scrollY
    const scrollDelta = currentScrollY - lastScrollY

    lines.forEach((line) => {
      line.y += scrollDelta * line.scrollParallax
      line.x += line.driftX
      line.y += line.driftY
      line.angle += line.rotationSpeed

      if (line.y > canvas.height + maxLineLength) {
        line.y = -maxLineLength
        line.x = Math.random() * canvas.width
      } else if (line.y < -maxLineLength) {
        line.y = canvas.height + maxLineLength
        line.x = Math.random() * canvas.width
      }

      if (line.x > canvas.width + maxLineLength) {
        line.x = -maxLineLength
      } else if (line.x < -maxLineLength) {
        line.x = canvas.width + maxLineLength
      }
    })

    drawLines()
    lastScrollY = currentScrollY
    animationFrameId = requestAnimationFrame(animate)
  }

  window.addEventListener("resize", () => {
    cancelAnimationFrame(animationFrameId)
    resizeCanvas()
    animationFrameId = requestAnimationFrame(animate)
  })

  resizeCanvas()
  animate()
})
