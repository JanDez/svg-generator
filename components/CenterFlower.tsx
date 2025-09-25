'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import CamelliaFlower from './CamelliaFlower'
import AnimationControls, { type TimeConfig, type TimeSettings } from './AnimationControls'
import FloatingPetals from './FloatingPetals'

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

const TIME_MULTIPLIERS = {
  'ms': 1,
  'sec': 1000,
  'min': 60 * 1000,
  'hour': 60 * 60 * 1000,
  'day': 24 * 60 * 60 * 1000
} as const

export default function CenterFlower() {
  const [size, setSize] = useState(0)
  const [petals, setPetals] = useState<PetalState[]>([])
  const [isRegenerating, setIsRegenerating] = useState(false)
  
  const [timeSettings, setTimeSettings] = useState<TimeSettings>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('flowerTimeSettings')
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch (e) {
          console.error('Failed to parse saved settings:', e)
        }
      }
    }
    return {
      dropInterval: { value: 500, unit: 'ms' },
      fallDuration: { value: 4, unit: 'sec' },
      regenerationDelay: { value: 2, unit: 'sec' }
    }
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('flowerTimeSettings', JSON.stringify(timeSettings))
    }
  }, [timeSettings])

  const timeValuesMs = useMemo(() => ({
    dropIntervalMs: timeSettings.dropInterval.value * TIME_MULTIPLIERS[timeSettings.dropInterval.unit],
    fallDurationMs: timeSettings.fallDuration.value * TIME_MULTIPLIERS[timeSettings.fallDuration.unit],
    regenerationDelayMs: timeSettings.regenerationDelay.value * TIME_MULTIPLIERS[timeSettings.regenerationDelay.unit]
  }), [timeSettings])

  const updateTimeSettings = useCallback((key: keyof TimeSettings, value: TimeConfig) => {
    setTimeSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }, [])

  const initializePetals = useCallback(() => {
    const newPetals: PetalState[] = []
    const layers = 7
    
    for (let layerIndex = 0; layerIndex < layers; layerIndex++) {
      const petalsInLayer = 8 + layerIndex * 2
      for (let petalIndex = 0; petalIndex < petalsInLayer; petalIndex++) {
        newPetals.push({
          layerIndex,
          petalIndex,
          isVisible: true,
          isFalling: false
        })
      }
    }
    
    setPetals(newPetals)
    setIsRegenerating(false)
  }, [])

  useEffect(() => {
    const updateDimensions = () => {
      const vwSize = window.innerWidth * 0.5 * 1.5
      const vhSize = window.innerHeight * 0.5 * 1.5
      setSize(Math.max(vwSize, vhSize))
    }

    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [])

  useEffect(() => {
    initializePetals()
  }, [initializePetals])

  const calculatePetalPosition = useCallback((layerIndex: number, petalIndex: number, petalsInLayer: number) => {
    const baseRotation = 360 / petalsInLayer
    const layerRotation = layerIndex % 2 ? baseRotation / 2 : 0
    const rotation = (petalIndex * baseRotation + layerRotation) * (Math.PI / 180)
    
    const flowerCenter = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2
    }

    const layerProgress = layerIndex / 6
    const radius = size * (0.4 - layerProgress * 0.3)

    const petalX = Math.sin(rotation) * radius
    const petalY = -Math.cos(rotation) * radius

    return {
      x: petalX,
      y: petalY,
      startX: flowerCenter.x + petalX,
      startY: flowerCenter.y + petalY
    }
  }, [size])

  const generateFallAnimation = useCallback((layerIndex: number, petalIndex: number, petalsInLayer: number) => {
    const position = calculatePetalPosition(layerIndex, petalIndex, petalsInLayer)
    
    const distanceToBottom = (window.innerHeight - position.startY) * 2
    const horizontalDrift = (Math.random() - 0.5) * 600
    const verticalVariation = Math.random() * 300
    const windEffect = Math.sin(position.startY * 0.01) * 200

    return {
      x: position.x + horizontalDrift + windEffect,
      y: position.y + distanceToBottom + verticalVariation + 200,
      rotation: Math.random() * 1080 - 540,
      scale: Math.random() * 0.4 + 0.6
    }
  }, [calculatePetalPosition])

  useEffect(() => {
    if (isRegenerating) return

    const interval = setInterval(() => {
      setPetals(currentPetals => {
        const availablePetals = currentPetals.filter(p => p.isVisible && !p.isFalling)
        
        if (availablePetals.length === 0) {
          if (currentPetals.every(p => !p.isVisible)) {
            setIsRegenerating(true)
            setTimeout(initializePetals, timeValuesMs.regenerationDelayMs)
          }
          return currentPetals
        }

        const randomIndex = Math.floor(Math.random() * availablePetals.length)
        const petalToRemove = availablePetals[randomIndex]
        const petalsInLayer = 8 + petalToRemove.layerIndex * 2

        return currentPetals.map(petal => 
          petal.layerIndex === petalToRemove.layerIndex && 
          petal.petalIndex === petalToRemove.petalIndex
            ? { 
                ...petal, 
                isFalling: true,
                fallAnimation: generateFallAnimation(
                  petal.layerIndex,
                  petal.petalIndex,
                  petalsInLayer
                )
              }
            : petal
        )
      })
    }, timeValuesMs.dropIntervalMs)

    return () => clearInterval(interval)
  }, [isRegenerating, generateFallAnimation, timeValuesMs, initializePetals])

  useEffect(() => {
    const cleanup = setInterval(() => {
      setPetals(currentPetals => 
        currentPetals.map(petal => 
          petal.isFalling 
            ? { ...petal, isVisible: false, isFalling: false }
            : petal
        )
      )
    }, timeValuesMs.fallDurationMs)

    return () => clearInterval(cleanup)
  }, [timeValuesMs.fallDurationMs])

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Layers */}
      <FloatingPetals layer={-5} count={20} baseSpeed={0.2} baseScale={0.8} direction="horizontal" />
      <FloatingPetals layer={-4} count={15} baseSpeed={0.4} baseScale={0.9} direction="horizontal" />
      <FloatingPetals layer={-3} count={10} baseSpeed={0.6} baseScale={1.0} direction="horizontal" />
      <FloatingPetals layer={-2} count={8} baseSpeed={0.8} baseScale={1.1} direction="horizontal" />
      <FloatingPetals layer={-1} count={5} baseSpeed={1.0} baseScale={1.2} direction="horizontal" />

      {/* Controls Panel - Layer 2 */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        <AnimationControls 
          timeSettings={timeSettings}
          onUpdateSettings={updateTimeSettings}
        />
      </div>

      {/* Main Flower - Layer 3 (top) */}
      <div 
        className="fixed inset-0 flex items-center justify-center"
        style={{ zIndex: 3 }}
      >
        <div
          style={{
            opacity: isRegenerating ? 0 : 1,
            transition: 'opacity 1s ease-in-out',
            transformStyle: 'preserve-3d'
          }}
        >
          <CamelliaFlower 
            size={size}
            variant="pink"
            layers={7}
            visiblePetals={petals}
          />
        </div>
      </div>

      {/* Depth gradient overlay */}
      <div 
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 50%, transparent 0%, rgba(0,0,0,0.1) 100%)',
          zIndex: 1
        }}
      />
    </div>
  )
}