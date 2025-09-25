// components/RandomPetal.tsx
import type { FC } from "react"

// Interfaz para definir las propiedades del pétalo
interface PetalProps {
  hue?: number // Tono base para el color (0-360)
  size?: number // Tamaño base del pétalo
  rotation?: number // Rotación del pétalo en grados
}

const RandomPetal: FC<PetalProps> = ({
  hue = Math.floor(Math.random() * 360), // Valor aleatorio por defecto
  size = 20 + Math.random() * 30, // Entre 20 y 50
  rotation = Math.floor(Math.random() * 360), // Rotación aleatoria
}) => {
  // Función para generar un color con variación aleatoria en saturación y luminosidad
  const generateColor = (baseHue: number) => {
    const saturation = 70 + Math.random() * 30 // 70-100%
    const lightness = 50 + Math.random() * 20 // 50-70%
    return `hsl(${baseHue}, ${saturation}%, ${lightness}%)`
  }

  // Define un path (trayectoria) simple para un pétalo.
  // Puedes hacer esta forma mucho más compleja.
  const petalPath = `M 0,0
                     C ${size / 2},${size / 3} ${size},${size / 4} ${size},0
                     C ${size},-${size / 4} ${size / 2},-${size / 3} 0,0
                     Z`

  return (
    <svg
      width={size * 1.2}
      height={size * 1.2}
      viewBox={`-${size * 0.1} -${size * 0.6} ${size * 1.2} ${size * 1.2}`}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      {/* Path del pétalo */}
      <path d={petalPath} fill={generateColor(hue)} stroke="hsl(0, 0%, 20%)" strokeWidth="1" />
    </svg>
  )
}

export default RandomPetal
