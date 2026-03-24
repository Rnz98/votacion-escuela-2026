"use client"

import { useState } from "react"
import SpinningWheel from "@/components/SpinningWheel"
import PositionsPanel from "@/components/PositionsPanel"
import Confetti from "@/components/Confetti"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select } from "@/components/ui/select"

interface Position {
  id: string
  name: string
  assignedTo: string | null
}

const INITIAL_NAMES = [
  "STEFANO GAEL",
  "KEYLOR GAEL",
  "JIHOO BENJAMIN",
  "UZIEL NAHUM",
  "ZOEMI ASHLEY",
  "BRIAN DAYIRO",
  "JEZNEEL MESHEZAHEEL",
  "ALEXA NICOLL",
  "ADRIEL RICARDO",
  "CRISTIANO ALESSIO",
  "ANDRÉ DYLAN",
  "MARIA FERNANDA",
  "SAMIRA JANA",
  "ZOE SHANTAL",
  "JHOSEF LHAM MARCELO",
  "LIAM FARITH",
  "JESUS GABRIEL",
  "JHANFRANCO EFRAÍN",
  "ALEXANDER AMERICO",
  "VALENTIN RODRIGO",
  "DAVID ANDY",
  "MIGUEL ANGEL RONAL",
  "ALISSON LISBETH",
  "MATEO JORGE RODRIGO",
]

const INITIAL_POSITIONS: Position[] = [
  { id: "1", name: "Presidente", assignedTo: null },
  { id: "2", name: "Vicepresidente", assignedTo: null },
  { id: "3", name: "Secretario", assignedTo: null },
  { id: "4", name: "Tesorero", assignedTo: null },
  { id: "5", name: "Vocal 1", assignedTo: null },
  { id: "6", name: "Vocal 2", assignedTo: null },
]

export default function Home() {
  const [positions, setPositions] = useState<Position[]>(INITIAL_POSITIONS)
  const [availableNames, setAvailableNames] = useState<string[]>(INITIAL_NAMES)
  const [isSpinning, setIsSpinning] = useState(false)
  const [selectedName, setSelectedName] = useState<string | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [selectedPositionId, setSelectedPositionId] = useState<string>("")
  const [lastWinner, setLastWinner] = useState<{ name: string; position: string } | null>(null)
  const [pendingRemoval, setPendingRemoval] = useState<string | null>(null)

  const handleSpin = () => {
    if (availableNames.length === 0) {
      alert("No hay más nombres disponibles para girar")
      return
    }

    if (!selectedPositionId) {
      alert("Por favor selecciona un cargo para sortear")
      return
    }

    const position = positions.find(p => p.id === selectedPositionId)
    if (position?.assignedTo) {
      alert("Este cargo ya está ocupado")
      return
    }

    setIsSpinning(true)
    setSelectedName(null)
    setShowConfetti(false)
  }

  const handleSpinComplete = (name: string) => {
    setIsSpinning(false)
    setSelectedName(name)
    setShowConfetti(true)

    const position = positions.find(p => p.id === selectedPositionId)

    if (position) {
      setLastWinner({ name, position: position.name })
      setPositions(prev =>
        prev.map(p =>
          p.id === selectedPositionId ? { ...p, assignedTo: name } : p
        )
      )
      setPendingRemoval(name)
      setSelectedPositionId("")
    }

    // Desactivar confeti después de 3 segundos
    setTimeout(() => setShowConfetti(false), 3000)
  }

  const handleReset = () => {
    if (confirm("¿Estás seguro de que quieres resetear todo? Se perderán todas las asignaciones.")) {
      setPositions(INITIAL_POSITIONS)
      setAvailableNames(INITIAL_NAMES)
      setSelectedName(null)
      setIsSpinning(false)
      setShowConfetti(false)
      setSelectedPositionId("")
      setLastWinner(null)
      setPendingRemoval(null)
    }
  }

  const selectedPosition = positions.find(p => p.id === selectedPositionId)
  const allPositionsFilled = positions.every(p => p.assignedTo !== null)
  const availablePositions = positions.filter(p => p.assignedTo === null)

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-8">
      <Confetti active={showConfetti} />
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            🎡 Ruleta de Votación 2do Grado
          </h1>
          <p className="text-gray-600 text-sm sm:text-lg">
            Sistema de selección aleatoria de cargos
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="flex flex-col items-center justify-center p-3 sm:p-6">
            <CardHeader className="w-full">
              <CardTitle className="text-center space-y-4">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Selecciona el cargo a sortear:
                  </label>
                  <Select
                    value={selectedPositionId}
                    onChange={(e) => {
                      setSelectedPositionId(e.target.value)
                      setLastWinner(null)
                      if (pendingRemoval) {
                        setAvailableNames(prev => prev.filter(n => n !== pendingRemoval))
                        setPendingRemoval(null)
                      }
                    }}
                    disabled={isSpinning}
                  >
                    <option value="">-- Seleccionar cargo --</option>
                    {availablePositions.map((pos) => (
                      <option key={pos.id} value={pos.id}>
                        {pos.name}
                      </option>
                    ))}
                  </Select>
                </div>
                {selectedPosition ? (
                  <span className="text-lg sm:text-2xl font-bold text-indigo-600">
                    Sorteando: {selectedPosition.name}
                  </span>
                ) : allPositionsFilled ? (
                  <span className="text-lg sm:text-2xl font-bold text-green-600">
                    ¡Todos los cargos asignados!
                  </span>
                ) : (
                  <span className="text-base sm:text-xl text-gray-500">
                    Selecciona un cargo para comenzar
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4 sm:gap-6 w-full">
              <SpinningWheel
                names={availableNames}
                onSpinComplete={handleSpinComplete}
                isSpinning={isSpinning}
              />

              <div className="flex gap-3 w-full justify-center flex-wrap">
                <Button
                  onClick={handleSpin}
                  disabled={isSpinning || !selectedPositionId || allPositionsFilled || availableNames.length === 0}
                  size="lg"
                  className="text-base sm:text-lg px-6 sm:px-10 py-4 sm:py-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all"
                >
                  {isSpinning ? "Girando..." : "Girar Ruleta"}
                </Button>
                <Button
                  onClick={handleReset}
                  variant="outline"
                  size="lg"
                  disabled={isSpinning}
                  className="py-4 sm:py-6"
                >
                  Resetear
                </Button>
              </div>

              <div className="flex gap-4 sm:gap-6 text-xs sm:text-sm text-gray-500">
                <span>Participantes: <strong className="text-gray-700">{availableNames.length}</strong></span>
                <span>Cargos libres: <strong className="text-gray-700">{positions.filter(p => p.assignedTo === null).length}</strong></span>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <PositionsPanel positions={positions} />

            {lastWinner && !isSpinning && (
              <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50 min-h-[180px] sm:min-h-[220px] flex items-center justify-center">
                <CardContent className="p-4 sm:p-6 text-center animate-bounce">
                  <div className="text-4xl sm:text-5xl mb-2">🎉</div>
                  <div className="text-lg sm:text-2xl font-bold text-purple-600 break-words">
                    {lastWinner.name}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-500 mt-1">
                    Asignado a: {lastWinner.position}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {allPositionsFilled && (
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-300">
            <CardContent className="p-4 sm:p-6 text-center">
              <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">🎊</div>
              <h2 className="text-xl sm:text-3xl font-bold text-green-700 mb-2">
                ¡Proceso Completado!
              </h2>
              <p className="text-green-600 text-sm sm:text-lg">
                Todos los cargos han sido asignados exitosamente
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
