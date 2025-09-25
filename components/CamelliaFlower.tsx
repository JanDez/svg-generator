import type { FC } from "react"

interface PetalState {
  layerIndex: number
  petalIndex: number
  isVisible: boolean
  isFalling?: boolean
  fallAnimation?: {
    x: number
    y: number
    rotation: number
    scale: number
  }
}

interface CamelliaFlowerProps {
  size?: number
  variant?: "pink" | "red" | "white"
  layers?: number
  visiblePetals?: PetalState[]
  style?: React.CSSProperties
}

const CamelliaFlower: FC<CamelliaFlowerProps> = ({
  size = 300,
  variant = "pink",
  layers = 7,
  visiblePetals = [],
  style
}) => {
  // Calculate viewBox dimensions first
  const viewBoxSize = size * 2
  const center = viewBoxSize / 2

  const getColorConfig = () => {
    switch (variant) {
      case "red":
        return {
          petal: "hsl(350, 80%, 45%)",
          stroke: "hsl(350, 80%, 35%)",
          center: {
            primary: "hsl(350, 90%, 40%)",
            secondary: "hsl(350, 85%, 35%)",
            glow: "hsl(350, 90%, 45%)",
          }
        }
      case "white":
        return {
          petal: "hsl(0, 0%, 92%)",
          stroke: "hsl(0, 0%, 75%)",
          center: {
            primary: "hsl(350, 80%, 85%)",
            secondary: "hsl(350, 75%, 75%)",
            glow: "hsl(350, 80%, 90%)",
          }
        }
      case "pink":
      default:
        return {
          petal: "hsl(350, 80%, 85%)",
          stroke: "hsl(350, 80%, 70%)",
          center: {
            primary: "hsl(350, 90%, 75%)",
            secondary: "hsl(350, 85%, 65%)",
            glow: "hsl(350, 90%, 80%)",
          }
        }
    }
  }

  const colors = getColorConfig()

  const createPetalPath = (length: number, heightFactor: number) => {
    const width = length * 0.25
    const tipWidth = width * 0.8
    const actualLength = length * heightFactor
    const controlPointOffset = width * 0.8
    
    return `
      M 0,0
      C ${controlPointOffset},-${actualLength * 0.1} ${width},-${actualLength * 0.2} ${width},-${actualLength * 0.3}
      C ${width},-${actualLength * 0.4} ${tipWidth},-${actualLength * 0.5} ${tipWidth},-${actualLength * 0.6}
      C ${tipWidth},-${actualLength * 0.8} ${width * 0.3},-${actualLength * 0.9} 0,-${actualLength}
      C -${width * 0.3},-${actualLength * 0.9} -${tipWidth},-${actualLength * 0.8} -${tipWidth},-${actualLength * 0.6}
      C -${tipWidth},-${actualLength * 0.5} -${width},-${actualLength * 0.4} -${width},-${actualLength * 0.3}
      C -${width},-${actualLength * 0.2} -${controlPointOffset},-${actualLength * 0.1} 0,0
      Z
    `.trim()
  }

  const getLayerConfig = (layerIndex: number, totalLayers: number) => {
    const progress = layerIndex / (totalLayers - 1)
    
    return {
      petalsCount: 8 + layerIndex * 2,
      heightFactor: 0.4 + progress * 0.8,
      baseSize: size * 0.45,
      opacity: 0.85 + progress * 0.1
    }
  }

  // Debug logging
  const hiddenPetals = visiblePetals.filter(p => !p.isVisible)
  if (hiddenPetals.length > 0) {
    console.log(`🌸 CamelliaFlower: ${hiddenPetals.length} hidden petals:`, hiddenPetals.map(p => `L${p.layerIndex}P${p.petalIndex}`))
  }

  return (
    <svg 
      width="100%"
      height="100%"
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      style={{
        background: 'transparent',
        ...style
      }}
    >
      <defs>
        <radialGradient
          id={`centerGlow-${variant}`}
          cx="50%"
          cy="50%"
          r="50%"
          fx="50%"
          fy="50%"
        >
          <stop offset="0%" stopColor={colors.center.glow} stopOpacity="0.7" />
          <stop offset="40%" stopColor={colors.center.glow} stopOpacity="0.4" />
          <stop offset="100%" stopColor={colors.center.glow} stopOpacity="0" />
        </radialGradient>
        
        <radialGradient
          id={`centerBase-${variant}`}
          cx="50%"
          cy="50%"
          r="50%"
        >
          <stop offset="0%" stopColor={colors.center.primary} stopOpacity="0.3" />
          <stop offset="100%" stopColor={colors.center.primary} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Bottom center layer */}
      <circle
        cx={center}
        cy={center}
        r={size * 0.15}
        fill={`url(#centerBase-${variant})`}
      />

      {/* Petals */}
      {Array.from({ length: layers }).reverse().map((_, reversedIndex) => {
        const layerIndex = layers - 1 - reversedIndex
        const { petalsCount, heightFactor, baseSize, opacity } = getLayerConfig(layerIndex, layers)
        const baseRotation = 360 / petalsCount
        const layerRotation = layerIndex % 2 ? baseRotation / 2 : 0

        return (
          <g key={layerIndex}>
            {Array.from({ length: petalsCount }).map((_, petalIndex) => {
              const petalState = visiblePetals.find(
                p => p.layerIndex === layerIndex && p.petalIndex === petalIndex
              )
              
              // Debug: Log when we're checking petals
              if (petalState && !petalState.isVisible) {
                console.log(`🔍 Checking petal L${layerIndex}P${petalIndex}: isVisible=${petalState.isVisible}, isFalling=${petalState.isFalling}`)
              }
              
              if (!petalState?.isVisible && !petalState?.isFalling) return null

              const rotation = (petalIndex * baseRotation) + layerRotation
              const baseTransform = `translate(${center}, ${center}) rotate(${rotation})`

              const transform = petalState?.isFalling
                ? `${baseTransform} 
                   translate(${petalState.fallAnimation?.x ?? 0}, ${petalState.fallAnimation?.y ?? 0})
                   rotate(${petalState.fallAnimation?.rotation ?? 0})
                   scale(${petalState.fallAnimation?.scale ?? 1})`
                : baseTransform

              return (
                <g
                  key={`${layerIndex}-${petalIndex}`}
                  transform={transform}
                  style={{
                    transition: petalState?.isFalling
                      ? 'transform 4s cubic-bezier(0.4, 0, 0.2, 1)'
                      : 'opacity 0.5s ease-out'
                  }}
                >
                  <path
                    d={createPetalPath(baseSize, heightFactor)}
                    fill={colors.petal}
                    stroke={colors.stroke}
                    strokeWidth={size * 0.004}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    opacity={opacity}
                  />
                  <path
                    d={createPetalPath(baseSize * 0.95, heightFactor)}
                    fill="none"
                    stroke="white"
                    strokeWidth={size * 0.003}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    opacity={0.25}
                  />
                </g>
              )
            })}
          </g>
        )
      })}

      {/* Center layers */}
      <g>
        <circle
          cx={center}
          cy={center}
          r={size * 0.12}
          fill={`url(#centerGlow-${variant})`}
        />
        
        <circle
          cx={center}
          cy={center}
          r={size * 0.08}
          fill={colors.center.primary}
          opacity={0.2}
        />
        <circle
          cx={center}
          cy={center}
          r={size * 0.06}
          fill={colors.center.secondary}
          opacity={0.15}
        />
        
        <circle
          cx={center}
          cy={center}
          r={size * 0.04}
          fill={colors.center.primary}
          opacity={0.1}
        />
        <circle
          cx={center}
          cy={center}
          r={size * 0.02}
          fill={colors.center.glow}
          opacity={0.2}
        />
      </g>
    </svg>
  )
}

export default CamelliaFlower