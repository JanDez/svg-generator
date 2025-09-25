"use client"

// components/FlowerGenerator.tsx
import { type FC, useState } from "react"
import RandomPetal from "./RandomPetal"
import { Button } from "@/components/ui/button"

interface FlowerGeneratorProps {
  petalCount?: number
}

const FlowerGenerator: FC<FlowerGeneratorProps> = ({ petalCount = 8 }) => {
  const [key, setKey] = useState(0)
  const [currentPetalCount, setCurrentPetalCount] = useState(petalCount)

  // Función para regenerar la flor
  const regenerateFlower = () => {
    setKey((prev) => prev + 1)
  }

  // Función para cambiar el número de pétalos
  const changePetalCount = (count: number) => {
    setCurrentPetalCount(count)
    setKey((prev) => prev + 1)
  }

  // Generar un color base para toda la flor
  const baseHue = Math.floor(Math.random() * 360)

  return (
    <div className="flex flex-col items-center gap-6 p-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground mb-2">Generador de Flores SVG</h2>
        <p className="text-muted-foreground">Cada pétalo se genera proceduralmente con variaciones aleatorias</p>
      </div>

      {/* Controles */}
      <div className="flex flex-wrap gap-2 justify-center">
        <Button onClick={regenerateFlower} variant="default">
          Regenerar Flor
        </Button>
        <Button onClick={() => changePetalCount(6)} variant="outline">
          6 Pétalos
        </Button>
        <Button onClick={() => changePetalCount(8)} variant="outline">
          8 Pétalos
        </Button>
        <Button onClick={() => changePetalCount(12)} variant="outline">
          12 Pétalos
        </Button>
      </div>

      {/* Contenedor de la flor */}
      <div
        key={key}
        className="relative flex items-center justify-center"
        style={{
          width: "300px",
          height: "300px",
          background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)",
        }}
      >
        {/* Centro de la flor */}
        <div
          className="absolute z-10 rounded-full"
          style={{
            width: "20px",
            height: "20px",
            backgroundColor: `hsl(${(baseHue + 180) % 360}, 60%, 40%)`,
            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
          }}
        />

        {/* Pétalos distribuidos en círculo */}
        {Array.from({ length: currentPetalCount }).map((_, index) => {
          const angle = (360 / currentPetalCount) * index
          const hueVariation = baseHue + (Math.random() * 60 - 30) // Variación de ±30 grados

          return (
            <div
              key={index}
              className="absolute"
              style={{
                transform: `rotate(${angle}deg) translateY(-60px)`,
                transformOrigin: "center bottom",
              }}
            >
              <RandomPetal
                hue={hueVariation}
                size={25 + Math.random() * 15}
                rotation={Math.random() * 30 - 15} // Pequeña variación adicional
              />
            </div>
          )
        })}
      </div>

      {/* Información técnica */}
      <div className="text-sm text-muted-foreground text-center max-w-md">
        <p>
          Cada pétalo usa un componente SVG parametrizado con propiedades aleatorias para color (HSL), tamaño y
          rotación. La flor se regenera completamente con cada actualización.
        </p>
      </div>
    </div>
  )
}

export default FlowerGenerator
