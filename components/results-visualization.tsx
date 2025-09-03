"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"

interface PredictionResult {
  filename: string
  human_prob: number
  ai_prob: number
  label: "Human" | "AI"
  confidence: number
}

interface ResultsVisualizationProps {
  results: PredictionResult[]
}

export default function ResultsVisualization({ results }: ResultsVisualizationProps) {
  const humanCount = results.filter((r) => r.label === "Human").length
  const aiCount = results.filter((r) => r.label === "AI").length

  const pieData = [
    { name: "Authentic", value: humanCount, color: "#10b981" },
    { name: "Synthetic", value: aiCount, color: "#ef4444" },
  ]

  const barData = results.map((result) => ({
    name: result.filename.length > 12 ? result.filename.substring(0, 12) + "..." : result.filename,
    Authentic: result.human_prob,
    Synthetic: result.ai_prob,
    fullName: result.filename,
  }))

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-black/90 border border-white/20 rounded p-4 shadow-2xl backdrop-blur-sm">
          <p className="text-white font-light mb-2 text-sm">{data.fullName}</p>
          <p className="text-green-400 text-sm font-light">Authentic: {data.Authentic}%</p>
          <p className="text-red-400 text-sm font-light">Synthetic: {data.Synthetic}%</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="grid lg:grid-cols-2 gap-12">
      <Card className="bg-white/[0.02] border-white/10 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-center font-light text-white tracking-wide">Detection Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="bg-white/[0.02] border-white/10 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-center font-light text-white tracking-wide">Confidence Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis
                dataKey="name"
                stroke="#ffffff40"
                fontSize={11}
                angle={-45}
                textAnchor="end"
                height={80}
                fontWeight="300"
              />
              <YAxis stroke="#ffffff40" fontSize={11} fontWeight="300" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Authentic" fill="#10b981" name="Authentic %" />
              <Bar dataKey="Synthetic" fill="#ef4444" name="Synthetic %" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
