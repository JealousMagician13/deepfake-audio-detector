import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const modelFile = formData.get("model") as File
    const audioFiles = formData.getAll("audio_files") as File[]

    if (!modelFile || audioFiles.length === 0) {
      return NextResponse.json({ error: "Missing model or audio files" }, { status: 400 })
    }

    // Here you would integrate with your Python backend
    // For now, we'll return mock results
    const results = audioFiles.map((file) => {
      const humanProb = Math.random() * 100
      const aiProb = 100 - humanProb

      return {
        filename: file.name,
        human_prob: Math.round(humanProb * 10) / 10,
        ai_prob: Math.round(aiProb * 10) / 10,
        label: humanProb > 50 ? "Human" : "AI",
        confidence: Math.max(humanProb, aiProb),
      }
    })

    return NextResponse.json({ results })
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 })
  }
}
