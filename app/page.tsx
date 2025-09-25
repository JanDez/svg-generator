'use client'

import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import CamelliaFlower from "@/components/CamelliaFlower"
import AnimationControls, { TimeSettings, TimeConfig, FloatingPetalSettings } from "@/components/AnimationControls"
import FloatingPetals from "@/components/FloatingPetals"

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


export default function Home() {
  const [isMounted, setIsMounted] = useState(false)
  
  // Load settings from localStorage or use defaults
  const [timeSettings, setTimeSettings] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('camellia-time-settings')
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch (e) {
          console.warn('Failed to parse saved time settings')
        }
      }
    }
    return {
      dropInterval: { value: 8, unit: 'sec' as const },
      fallDuration: { value: 4, unit: 'sec' as const },
      regenerationDelay: { value: 3, unit: 'sec' as const }
    }
  })

  const [floatingPetalSettings, setFloatingPetalSettings] = useState<FloatingPetalSettings>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('camellia-floating-petal-settings')
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch (e) {
          console.warn('Failed to parse saved floating petal settings')
        }
      }
    }
    return {
      layer1: { count: 8, speed: 0.4, scale: 0.5 },
      layer2: { count: 12, speed: 0.6, scale: 0.7 },
      layer3: { count: 6, speed: 0.8, scale: 0.9 },
      layer4: { count: 4, speed: 1.0, scale: 1.1 },
      colorVariety: 0.6
    }
  })

  // Create default petals function
  const createDefaultPetals = useCallback((): PetalState[] => {
    const petals: PetalState[] = []
    const layers = 7
    for (let layerIndex = 0; layerIndex < layers; layerIndex++) {
      const petalsInLayer = 8 + layerIndex * 2
      for (let petalIndex = 0; petalIndex < petalsInLayer; petalIndex++) {
        petals.push({
          layerIndex,
          petalIndex,
          isVisible: true
        })
      }
    }
    return petals
  }, [])

  // Initialize petals state - start with empty to avoid hydration mismatch
  const [visiblePetals, setVisiblePetals] = useState<PetalState[]>([])

  const hasInitialized = useRef(false)

  // Initialize flower state after mount (avoiding hydration issues)
  useEffect(() => {
    if (hasInitialized.current) return
    hasInitialized.current = true

    // Try to load from localStorage first
    try {
      const saved = localStorage.getItem('camellia-flower-state')
      if (saved) {
        const savedState = JSON.parse(saved)
        if (Array.isArray(savedState) && savedState.length > 0 && 
            savedState[0]?.layerIndex !== undefined && 
            savedState[0]?.petalIndex !== undefined && 
            savedState[0]?.isVisible !== undefined) {
          
          const fallenCount = savedState.filter(p => !p.isVisible).length
          console.log(`🌸 RESTORED: ${fallenCount} fallen petals`)
          console.log('Sample restored petals:', savedState.slice(0, 10))
          console.log('Fallen petals:', savedState.filter(p => !p.isVisible).map(p => `L${p.layerIndex}P${p.petalIndex}`))
          setVisiblePetals(savedState)
          setIsMounted(true)
          return
        }
      }
    } catch (e) {
      console.warn('Could not load saved state:', e)
    }

    // No valid saved state, use default
    console.log('🌸 Fresh flower initialized')
    setVisiblePetals(createDefaultPetals())
    setIsMounted(true)
  }, [createDefaultPetals])

  // Add keyboard shortcut for testing (Ctrl+Shift+R to clear localStorage)
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'R') {
        e.preventDefault()
        localStorage.removeItem('camellia-flower-state')
        console.log('🗑️ Cleared flower state from localStorage')
        window.location.reload()
      }
    }
    
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [])

  // Debounced localStorage saves for better performance
  useEffect(() => {
    if (!isMounted) return
    
    const timeoutId = setTimeout(() => {
      localStorage.setItem('camellia-time-settings', JSON.stringify(timeSettings))
    }, 500) // Debounce by 500ms

    return () => clearTimeout(timeoutId)
  }, [timeSettings, isMounted])

  useEffect(() => {
    if (!isMounted) return
    
    const timeoutId = setTimeout(() => {
      localStorage.setItem('camellia-floating-petal-settings', JSON.stringify(floatingPetalSettings))
    }, 500) // Debounce by 500ms

    return () => clearTimeout(timeoutId)
  }, [floatingPetalSettings, isMounted])

  // Auto-save flower state whenever it changes
  useEffect(() => {
    if (!hasInitialized.current || visiblePetals.length === 0) return
    
    const timeoutId = setTimeout(() => {
      const essentialState = visiblePetals.map(petal => ({
        layerIndex: petal.layerIndex,
        petalIndex: petal.petalIndex,
        isVisible: petal.isVisible,
        isFalling: petal.isFalling || false
      }))
      const fallenCount = essentialState.filter(p => !p.isVisible).length
      localStorage.setItem('camellia-flower-state', JSON.stringify(essentialState))
      console.log(`💾 Auto-saved: ${fallenCount} fallen petals`)
    }, 1000)

    return () => clearTimeout(timeoutId)
  }, [visiblePetals])

  // Convert time config to milliseconds
  const convertToMs = (timeConfig: TimeConfig): number => {
    const multipliers = {
      'ms': 1,
      'sec': 1000,
      'min': 60 * 1000,
      'hour': 60 * 60 * 1000,
      'day': 24 * 60 * 60 * 1000
    }
    return timeConfig.value * multipliers[timeConfig.unit]
  }

  // Petal falling animation system
  useEffect(() => {
    if (!isMounted || !hasInitialized.current) return

    const dropIntervalMs = convertToMs(timeSettings.dropInterval)
    const fallDurationMs = convertToMs(timeSettings.fallDuration)
    const regenerationDelayMs = convertToMs(timeSettings.regenerationDelay)

    const interval = setInterval(() => {
      // Find all visible petals
      const visiblePetalIndices = visiblePetals
        .map((petal, index) => ({ ...petal, originalIndex: index }))
        .filter(petal => petal.isVisible && !petal.isFalling)

      if (visiblePetalIndices.length === 0) return

      // Pick a random petal to fall
      const randomIndex = Math.floor(Math.random() * visiblePetalIndices.length)
      const selectedPetal = visiblePetalIndices[randomIndex]

      console.log('Petal falling: Layer', selectedPetal.layerIndex, 'Petal', selectedPetal.petalIndex)

      // Start the falling animation
      setVisiblePetals(prev => prev.map((petal, index) => {
        if (index === selectedPetal.originalIndex) {
          return {
            ...petal,
            isFalling: true,
            fallAnimation: {
              x: Math.random() * 200 - 100, // Random horizontal drift
              y: window.innerHeight + 100, // Fall below screen
              rotation: Math.random() * 360, // Random rotation
              scale: 0.5 + Math.random() * 0.5 // Random scale
            }
          }
        }
        return petal
      }))

      // After fall duration, hide the petal and start regeneration
      setTimeout(() => {
        setVisiblePetals(prev => prev.map((petal, index) => {
          if (index === selectedPetal.originalIndex) {
            return {
              ...petal,
              isVisible: false,
              isFalling: false,
              fallAnimation: undefined
            }
          }
          return petal
        }))

        // After regeneration delay, make the petal visible again
        setTimeout(() => {
          setVisiblePetals(prev => prev.map((petal, index) => {
            if (index === selectedPetal.originalIndex) {
              return {
                ...petal,
                isVisible: true,
                isFalling: false,
                fallAnimation: undefined
              }
            }
            return petal
          }))
        }, regenerationDelayMs)
      }, fallDurationMs)

    }, dropIntervalMs)

    return () => clearInterval(interval)
  }, [isMounted, timeSettings.dropInterval, timeSettings.fallDuration, timeSettings.regenerationDelay])

  const handleUpdateSettings = useCallback((
    key: keyof TimeSettings,
    value: TimeConfig
  ) => {
    setTimeSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }, [])

  const handleUpdateFloatingPetals = useCallback((
    settings: FloatingPetalSettings
  ) => {
    setFloatingPetalSettings(settings)
  }, [])

  const handleResetFlower = useCallback(() => {
    // Reset all petals to visible state
    const resetPetals: PetalState[] = []
    const layers = 7
    for (let layerIndex = 0; layerIndex < layers; layerIndex++) {
      const petalsInLayer = 8 + layerIndex * 2
      for (let petalIndex = 0; petalIndex < petalsInLayer; petalIndex++) {
        resetPetals.push({
          layerIndex,
          petalIndex,
          isVisible: true
        })
      }
    }
    setVisiblePetals(resetPetals)
    
    // Immediately save the reset state
    if (typeof window !== 'undefined') {
      localStorage.setItem('camellia-flower-state', JSON.stringify(resetPetals))
      console.log('🔄 Flower reset and saved to localStorage')
    }
  }, [])


  return (
    <>
      <main className="h-screen w-screen bg-background/95 relative overflow-hidden">
        {/* Floating petals in different layers */}
        {isMounted && (
          <>
            <FloatingPetals 
              layer={1} 
              count={floatingPetalSettings.layer1.count} 
              baseSpeed={floatingPetalSettings.layer1.speed} 
              baseScale={floatingPetalSettings.layer1.scale}
              colorVariety={floatingPetalSettings.colorVariety}
            />
            <FloatingPetals 
              layer={2} 
              count={floatingPetalSettings.layer2.count} 
              baseSpeed={floatingPetalSettings.layer2.speed} 
              baseScale={floatingPetalSettings.layer2.scale}
              colorVariety={floatingPetalSettings.colorVariety}
            />
            <FloatingPetals 
              layer={3} 
              count={floatingPetalSettings.layer3.count} 
              baseSpeed={floatingPetalSettings.layer3.speed} 
              baseScale={floatingPetalSettings.layer3.scale}
              colorVariety={floatingPetalSettings.colorVariety}
            />
            <FloatingPetals 
              layer={4} 
              count={floatingPetalSettings.layer4.count} 
              baseSpeed={floatingPetalSettings.layer4.speed} 
              baseScale={floatingPetalSettings.layer4.scale}
              colorVariety={floatingPetalSettings.colorVariety}
            />
          </>
        )}

        {/* Animation Controls */}
        <AnimationControls
          timeSettings={timeSettings}
          onUpdateSettings={handleUpdateSettings}
          floatingPetalSettings={floatingPetalSettings}
          onUpdateFloatingPetals={handleUpdateFloatingPetals}
          onResetFlower={handleResetFlower}
        />

        {/* Main Camellia Display */}
        <div 
          className="relative" 
          style={{ 
            width: '100vw', 
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <div 
            style={{ 
              width: 'min(100vw, 100vh)', 
              height: 'min(100vw, 100vh)', 
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {isMounted ? (
              <CamelliaFlower
                size={600}
                variant="pink"
                layers={7}
                visiblePetals={visiblePetals}
                style={{
                  width: '100%',
                  height: '100%'
                }}
              />
            ) : (
              <div 
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'radial-gradient(circle, rgba(255, 182, 193, 0.1) 0%, transparent 70%)'
                }}
              >
                <div className="text-foreground/50">Loading...</div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Title - Fixed at bottom of screen */}
      <div 
        className="fixed bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-none"
        style={{ zIndex: 1001 }}
      >
        <h1 className="text-2xl font-semibold text-foreground/80 text-center">
          Camellia SVG Pattern
        </h1>
      </div>
    </>
  )
}
