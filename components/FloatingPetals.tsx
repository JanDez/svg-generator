'use client'

import { useEffect, useState, useCallback, useMemo, memo } from 'react'

interface FloatingPetal {
  id: number
  x: number
  y: number
  rotation: number
  scale: number
  speed: number
  verticalOffset: number // For subtle up/down movement
  colorVariant: {
    primary: string
    secondary: string
    opacity: number
  }
}

interface FloatingPetalsProps {
  layer: number
  count: number
  baseSpeed?: number
  baseScale?: number
  colorVariety?: number
}

const FloatingPetals = ({ 
  layer, 
  count,
  baseSpeed = 1,
  baseScale = 1,
  colorVariety = 1.0,
}: FloatingPetalsProps) => {
  const [petals, setPetals] = useState<FloatingPetal[]>([])
  const [time, setTime] = useState(0)

  // Color variations for different flower types
  const flowerColors = [
    // Pink Camellia
    {
      primary: 'rgba(255, 182, 193, 0.8)',
      secondary: 'rgba(255, 192, 203, 0.3)',
      opacity: 0.8
    },
    // Red Rose
    {
      primary: 'rgba(220, 20, 60, 0.8)',
      secondary: 'rgba(220, 20, 60, 0.3)',
      opacity: 0.7
    },
    // Purple Orchid
    {
      primary: 'rgba(147, 112, 219, 0.8)',
      secondary: 'rgba(147, 112, 219, 0.3)',
      opacity: 0.75
    },
    // White Lily
    {
      primary: 'rgba(255, 250, 250, 0.8)',
      secondary: 'rgba(255, 250, 250, 0.3)',
      opacity: 0.85
    },
    // Yellow Sunflower
    {
      primary: 'rgba(255, 215, 0, 0.8)',
      secondary: 'rgba(255, 215, 0, 0.3)',
      opacity: 0.75
    },
    // Blue Hydrangea
    {
      primary: 'rgba(100, 149, 237, 0.8)',
      secondary: 'rgba(100, 149, 237, 0.3)',
      opacity: 0.7
    },
    // Coral Peony
    {
      primary: 'rgba(255, 127, 80, 0.8)',
      secondary: 'rgba(255, 127, 80, 0.3)',
      opacity: 0.75
    },
    // Lavender
    {
      primary: 'rgba(230, 230, 250, 0.8)',
      secondary: 'rgba(230, 230, 250, 0.3)',
      opacity: 0.8
    }
  ]

  // Initialize petals with positions starting from the left
  const initializePetals = useCallback(() => {
    const newPetals: FloatingPetal[] = []
    for (let i = 0; i < count; i++) {
      // Distribute petals across the left side of the screen
      const startX = -50 - (Math.random() * window.innerWidth) // Spread out the starting positions
      
      // Use colorVariety to determine how many colors to use
      const availableColors = Math.max(1, Math.floor(flowerColors.length * colorVariety))
      const colorVariant = flowerColors[Math.floor(Math.random() * availableColors)]
      
      newPetals.push({
        id: i,
        x: startX,
        y: Math.random() * window.innerHeight, // Random vertical position
        rotation: Math.random() * 360,
        scale: (Math.random() * 0.5 + 0.5) * baseScale,
        speed: (Math.random() * 0.5 + 0.5) * baseSpeed,
        verticalOffset: Math.random() * 50 - 25, // Range of -25 to 25 pixels
        colorVariant
      })
    }
    setPetals(newPetals)
  }, [count, baseSpeed, baseScale, colorVariety])

  useEffect(() => {
    initializePetals()
    
    let animationId: number
    const animate = () => {
      setTime(t => t + 1)
      animationId = requestAnimationFrame(animate)
    }
    animationId = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(animationId)
  }, [initializePetals])

  // Update petal positions (throttled for performance)
  useEffect(() => {
    if (time % 2 !== 0) return // Update every other frame for better performance
    
    setPetals(currentPetals => 
      currentPetals.map(petal => {
        // Move from left to right
        let newX = petal.x + (petal.speed * 6) // Compensate for throttling
        
        // Reset to left when reaching right edge
        if (newX > window.innerWidth + 50) {
          newX = -50 - Math.random() * 200 // Add some randomness to reset position
        }

        // Calculate subtle vertical movement using sine wave
        const verticalMovement = Math.sin(time * 0.01 * petal.speed) * petal.verticalOffset
        const newY = petal.y + verticalMovement * 0.005 // Reduced movement

        // Keep y position within bounds
        const boundedY = Math.max(0, Math.min(window.innerHeight, newY))

        return {
          ...petal,
          x: newX,
          y: boundedY,
          rotation: petal.rotation + (petal.speed * 2) // Compensate for throttling
        }
      })
    )
  }, [time])

  // Memoized petal shape
  const petalPath = useMemo(() => `
    M 0,0
    C 2,0 5,-5 5,-10
    C 5,-15 2,-20 0,-20
    C -2,-20 -5,-15 -5,-10
    C -5,-5 -2,0 0,0
    Z
  `, [])

  return (
    <div 
      className="fixed inset-0 pointer-events-none"
      style={{
        zIndex: layer,
        perspective: '1000px',
        transform: `translateZ(${layer * 50}px)`,
      }}
    >
      <svg className="w-full h-full">
        <defs>
          {petals.map(petal => (
            <radialGradient key={petal.id} id={`petalGradient-${layer}-${petal.id}`}>
              <stop offset="0%" stopColor={petal.colorVariant.primary} />
              <stop offset="100%" stopColor={petal.colorVariant.secondary} />
            </radialGradient>
          ))}
        </defs>
        {petals.map(petal => (
          <g
            key={petal.id}
            transform={`translate(${petal.x.toFixed(1)}, ${petal.y.toFixed(1)}) rotate(${petal.rotation.toFixed(1)}) scale(${petal.scale})`}
            style={{
              willChange: 'transform'
            }}
          >
            <path
              d={petalPath}
              fill={`url(#petalGradient-${layer}-${petal.id})`}
              stroke={petal.colorVariant.primary}
              strokeWidth="0.5"
              opacity={petal.colorVariant.opacity}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

export default memo(FloatingPetals)