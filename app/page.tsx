"use client"

import { useState, useCallback } from "react"
import { Shield, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import FileUpload from "@/components/file-upload"
import ResultsVisualization from "@/components/results-visualization"
import AudioWaveform from "@/components/audio-waveform"

interface PredictionResult {
  filename: string
  human_prob: number
  ai_prob: number
  label: "Human" | "AI"
  confidence: number
}

export default function DeepfakeDetector() {
  const [audioFiles, setAudioFiles] = useState<File[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState<PredictionResult[]>([])
  const [error, setError] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState<string>("")

  const handleAudioUpload = useCallback((files: File[]) => {
    setAudioFiles(files)
    setError(null)
  }, [])

  const simulateProcessing = async () => {
    setIsProcessing(true)
    setProgress(0)
    setError(null)
    setResults([])

    const steps = [
      "Loading neural network...",
      "Extracting spectral features...",
      "Analyzing voice patterns...",
      "Computing authenticity scores...",
      "Finalizing detection results...",
    ]

    for (let i = 0; i < steps.length; i++) {
      setCurrentStep(steps[i])
      await new Promise((resolve) => setTimeout(resolve, 1200))
      setProgress((i + 1) * 20)
    }

    // Simulate results
    const mockResults: PredictionResult[] = audioFiles.map((file, index) => {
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

    setResults(mockResults)
    setIsProcessing(false)
    setCurrentStep("")
  }

  const handleAnalyze = async () => {
    if (audioFiles.length === 0) {
      setError("Please upload at least one audio file")
      return
    }
    await simulateProcessing()
  }

  const totalFiles = audioFiles.length
  const humanFiles = results.filter((r) => r.label === "Human").length
  const aiFiles = results.filter((r) => r.label === "AI").length

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Geometric background pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <svg className="w-full h-full" viewBox="0 0 1200 800">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <path
            d="M200,100 L400,200 L600,150 L800,300 L1000,250"
            stroke="white"
            strokeWidth="1"
            fill="none"
            opacity="0.3"
          />
          <path
            d="M100,400 L300,350 L500,450 L700,400 L900,500"
            stroke="white"
            strokeWidth="1"
            fill="none"
            opacity="0.2"
          />
          <circle cx="300" cy="200" r="2" fill="white" opacity="0.4" />
          <circle cx="700" cy="400" r="2" fill="white" opacity="0.4" />
          <circle cx="900" cy="300" r="2" fill="white" opacity="0.4" />
        </svg>
      </div>

      <div className="relative z-10 container mx-auto px-6 py-16">
        {/* Header */}
        <div className="text-center mb-20">
          <div className="flex items-center justify-center mb-8">
            <Shield className="w-6 h-6 text-white/60 mr-4" />
            <span className="text-white/60 text-sm tracking-[0.2em] uppercase font-light">Neural Audio Analysis</span>
          </div>

          <h1 className="text-7xl md:text-8xl lg:text-9xl font-light tracking-tight text-white mb-8 leading-[0.9]">
            BECAUSE
            <br />
            <span className="font-extralight">FAKE VOICES</span>
            <br />
            ARE BAD FOR
            <br />
            <span className="italic font-light">BUSINESS</span>
          </h1>

          <div className="max-w-md ml-auto mr-0 text-right">
            <p className="text-white/40 text-sm leading-relaxed font-light tracking-wide">
              Advanced deepfake detection using state-of-the-art machine learning algorithms to identify AI-generated
              audio content with unprecedented accuracy and precision.
            </p>
          </div>
        </div>

        {error && (
          <Alert className="mb-8 border-red-900/20 bg-red-950/10 max-w-2xl mx-auto">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <AlertDescription className="text-red-300 font-light">{error}</AlertDescription>
          </Alert>
        )}

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {!isProcessing && results.length === 0 && (
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Upload Section */}
              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl font-light text-white mb-4 tracking-wide">Upload Audio Files</h2>
                  <p className="text-white/50 font-light leading-relaxed">
                    Select your audio files for analysis. Supported formats include FLAC and M4A.
                  </p>
                </div>

                <FileUpload
                  onFilesSelected={handleAudioUpload}
                  acceptedTypes={[".flac", ".m4a", ".wav", ".mp3"]}
                  maxFiles={10}
                  uploadedFiles={audioFiles}
                />

                {audioFiles.length > 0 && (
                  <div className="pt-8">
                    <Button
                      onClick={handleAnalyze}
                      size="lg"
                      className="bg-white text-black hover:bg-white/90 font-light tracking-wide px-12 py-6 text-lg"
                    >
                      Begin Analysis
                    </Button>
                  </div>
                )}
              </div>

              {/* Info Section */}
              <div className="space-y-12">
                <div className="space-y-8">
                  <div className="border-l border-white/10 pl-8">
                    <h3 className="text-xl font-light text-white mb-3 tracking-wide">Neural Detection</h3>
                    <p className="text-white/40 font-light leading-relaxed text-sm">
                      Our advanced neural network analyzes spectral patterns, voice characteristics, and acoustic
                      anomalies to detect AI-generated content.
                    </p>
                  </div>

                  <div className="border-l border-white/10 pl-8">
                    <h3 className="text-xl font-light text-white mb-3 tracking-wide">Real-time Processing</h3>
                    <p className="text-white/40 font-light leading-relaxed text-sm">
                      Get instant results with confidence scores and detailed analysis of each audio file's
                      authenticity.
                    </p>
                  </div>

                  <div className="border-l border-white/10 pl-8">
                    <h3 className="text-xl font-light text-white mb-3 tracking-wide">Enterprise Ready</h3>
                    <p className="text-white/40 font-light leading-relaxed text-sm">
                      Built for scale with batch processing capabilities and comprehensive reporting for business
                      applications.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Processing State */}
          {isProcessing && (
            <div className="text-center py-20">
              <div className="max-w-md mx-auto space-y-8">
                <div className="w-16 h-16 mx-auto border border-white/20 rounded-full flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                </div>

                <div>
                  <h3 className="text-2xl font-light text-white mb-4 tracking-wide">{currentStep}</h3>
                  <Progress value={progress} className="w-full h-1" />
                  <p className="text-white/40 text-sm mt-4 font-light">{progress}% Complete</p>
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          {results.length > 0 && (
            <div className="space-y-16">
              {/* Summary */}
              <div className="text-center py-12">
                <h2 className="text-4xl font-light text-white mb-8 tracking-wide">Analysis Complete</h2>
                <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
                  <div className="text-center">
                    <div className="text-3xl font-light text-green-400 mb-2">{humanFiles}</div>
                    <div className="text-white/40 text-sm font-light tracking-wide uppercase">Authentic</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-light text-red-400 mb-2">{aiFiles}</div>
                    <div className="text-white/40 text-sm font-light tracking-wide uppercase">Synthetic</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-light text-white mb-2">{totalFiles}</div>
                    <div className="text-white/40 text-sm font-light tracking-wide uppercase">Total</div>
                  </div>
                </div>
              </div>

              <ResultsVisualization results={results} />

              {/* Detailed Results */}
              <div className="space-y-6">
                <h3 className="text-2xl font-light text-white tracking-wide">Detailed Analysis</h3>
                <div className="space-y-4">
                  {results.map((result, index) => (
                    <Card key={index} className="bg-white/[0.02] border-white/10 backdrop-blur-sm">
                      <CardContent className="p-8">
                        <div className="flex items-center justify-between mb-6">
                          <h4 className="font-light text-white text-lg tracking-wide truncate max-w-md">
                            {result.filename}
                          </h4>
                          <Badge
                            variant={result.label === "Human" ? "default" : "destructive"}
                            className={`${
                              result.label === "Human"
                                ? "bg-green-500/20 text-green-300 border-green-500/30"
                                : "bg-red-500/20 text-red-300 border-red-500/30"
                            } font-light tracking-wide`}
                          >
                            {result.label}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-8 mb-6">
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-white/60 text-sm font-light">Authentic Voice</span>
                              <span className="text-green-300 text-sm font-light">{result.human_prob}%</span>
                            </div>
                            <Progress value={result.human_prob} className="h-1" />
                          </div>
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-white/60 text-sm font-light">Synthetic Voice</span>
                              <span className="text-red-300 text-sm font-light">{result.ai_prob}%</span>
                            </div>
                            <Progress value={result.ai_prob} className="h-1" />
                          </div>
                        </div>

                        <AudioWaveform filename={result.filename} />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Reset Button */}
              <div className="text-center pt-12">
                <Button
                  onClick={() => {
                    setResults([])
                    setAudioFiles([])
                    setError(null)
                  }}
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/5 font-light tracking-wide px-8"
                >
                  Analyze New Files
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
