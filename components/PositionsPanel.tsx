"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Position {
  id: string
  name: string
  assignedTo: string | null
}

interface PositionsPanelProps {
  positions: Position[]
}

export default function PositionsPanel({ positions }: PositionsPanelProps) {
  const occupiedCount = positions.filter(p => p.assignedTo !== null).length
  const totalCount = positions.length
  const progress = totalCount > 0 ? (occupiedCount / totalCount) * 100 : 0

  return (
    <Card className="w-full h-fit">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-gray-800">
          Estado de Cargos
        </CardTitle>
        <div className="space-y-2 mt-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Progreso</span>
            <span className="font-semibold text-gray-700">{occupiedCount}/{totalCount}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {positions.map((position) => (
            <div
              key={position.id}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 ${
                position.assignedTo
                  ? "bg-gradient-to-r from-green-50 to-emerald-50 border-green-200"
                  : "bg-gray-50 border-gray-200"
              }`}
            >
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  position.assignedTo ? "bg-green-500" : "bg-gray-300"
                }`} />
                <span className="font-medium text-gray-800 text-xs sm:text-sm">{position.name}</span>
              </div>
              {position.assignedTo ? (
                <span className="px-2 sm:px-3 py-1 bg-green-600 text-white rounded-full text-[10px] sm:text-xs font-bold tracking-wide truncate max-w-[140px] sm:max-w-none">
                  {position.assignedTo}
                </span>
              ) : (
                <span className="px-3 py-1 text-gray-400 text-xs italic">
                  Pendiente
                </span>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
