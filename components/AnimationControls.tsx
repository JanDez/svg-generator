'use client'

import { memo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type TimeUnit = 'ms' | 'sec' | 'min' | 'hour' | 'day'

export interface TimeConfig {
  value: number
  unit: TimeUnit
}

export interface TimeSettings {
  dropInterval: TimeConfig
  fallDuration: TimeConfig
  regenerationDelay: TimeConfig
}

export interface FloatingPetalSettings {
  layer1: { count: number; speed: number; scale: number }
  layer2: { count: number; speed: number; scale: number }
  layer3: { count: number; speed: number; scale: number }
  layer4: { count: number; speed: number; scale: number }
  colorVariety: number
}

// Time conversion multipliers for validation
const TIME_MULTIPLIERS = {
  'ms': 1,
  'sec': 1000,
  'min': 60 * 1000,
  'hour': 60 * 60 * 1000,
  'day': 24 * 60 * 60 * 1000
}

// Simple TimeInput component
const TimeInput = memo(({ value, onChange, label, min = 0 }: { 
  value: TimeConfig
  onChange: (value: TimeConfig) => void
  label: string
  min?: number // min in milliseconds
}) => {
  // Convert min value to current unit
  const getMinForCurrentUnit = (unit: TimeUnit): number => {
    const minMs = min // min is in milliseconds
    const unitMultiplier = TIME_MULTIPLIERS[unit]
    const minInUnit = minMs / unitMultiplier
    return Math.max(0, Math.ceil(minInUnit))
  }

  // Convert value to milliseconds for validation
  const valueInMs = value.value * TIME_MULTIPLIERS[value.unit]

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = Number(e.target.value)
    if (!isNaN(newValue)) {
      // Validate against minimum in milliseconds
      const newValueInMs = newValue * TIME_MULTIPLIERS[value.unit]
      if (newValueInMs >= min) {
        onChange({ ...value, value: newValue })
      } else {
        // If below minimum, set to minimum for current unit
        onChange({ ...value, value: getMinForCurrentUnit(value.unit) })
      }
    }
  }

  const handleUnitChange = (newUnit: TimeUnit) => {
    // Convert current value to milliseconds
    const currentMs = value.value * TIME_MULTIPLIERS[value.unit]
    // Convert milliseconds to new unit
    const newValue = currentMs / TIME_MULTIPLIERS[newUnit]
    // Round to 2 decimal places
    const roundedValue = Math.max(getMinForCurrentUnit(newUnit), Math.round(newValue * 100) / 100)
    onChange({ value: roundedValue, unit: newUnit })
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input
          type="number"
          min={getMinForCurrentUnit(value.unit)}
          value={value.value}
          onChange={handleValueChange}
          className="w-24"
        />
        <Select
          value={value.unit}
          onValueChange={handleUnitChange}
        >
          <SelectTrigger className="w-[140px] relative z-[1002]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent 
            className="z-[1003]"
            style={{ zIndex: 1003 }}
          >
            <SelectItem value="ms">Milliseconds</SelectItem>
            <SelectItem value="sec">Seconds</SelectItem>
            <SelectItem value="min">Minutes</SelectItem>
            <SelectItem value="hour">Hours</SelectItem>
            <SelectItem value="day">Days</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="text-xs text-muted-foreground">
        Min: {getMinForCurrentUnit(value.unit)} {value.unit}
      </div>
    </div>
  )
})

TimeInput.displayName = 'TimeInput'

interface AnimationControlsProps {
  timeSettings: TimeSettings
  onUpdateSettings: (key: keyof TimeSettings, value: TimeConfig) => void
  floatingPetalSettings: FloatingPetalSettings
  onUpdateFloatingPetals: (settings: FloatingPetalSettings) => void
  onResetFlower?: () => void
}

const AnimationControls = ({ 
  timeSettings, 
  onUpdateSettings, 
  floatingPetalSettings, 
  onUpdateFloatingPetals,
  onResetFlower
}: AnimationControlsProps) => {
  const handleUpdate = (key: keyof TimeSettings, value: TimeConfig) => {
    console.log('AnimationControls: Handling update:', key, value) // Debug log
    onUpdateSettings(key, value)
  }

  const handleFloatingPetalUpdate = (layer: keyof FloatingPetalSettings, property: string, value: number) => {
    if (layer === 'colorVariety') {
      onUpdateFloatingPetals({
        ...floatingPetalSettings,
        colorVariety: value
      })
    } else {
      onUpdateFloatingPetals({
        ...floatingPetalSettings,
        [layer]: {
          ...floatingPetalSettings[layer],
          [property]: value
        }
      })
    }
  }

  return (
    <div 
      className="fixed top-4 left-4 pointer-events-auto" 
      style={{ zIndex: 1001 }}
    >
      <Card className="w-[380px] shadow-lg bg-background/95 backdrop-blur-sm pointer-events-auto relative z-[1001]">
        <CardHeader>
          <CardTitle>Animation Controls</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" defaultValue={["flower-animation"]} className="w-full">
            <AccordionItem value="flower-animation">
              <AccordionTrigger>Flower Animation</AccordionTrigger>
              <AccordionContent className="space-y-4">
                <TimeInput
                  label="Time Between Falls"
                  value={timeSettings.dropInterval}
                  onChange={(value) => handleUpdate('dropInterval', value)}
                  min={100} // 100ms minimum
                />
                <TimeInput
                  label="Fall Duration"
                  value={timeSettings.fallDuration}
                  onChange={(value) => handleUpdate('fallDuration', value)}
                  min={100} // 100ms minimum
                />
                <TimeInput
                  label="Regeneration Delay"
                  value={timeSettings.regenerationDelay}
                  onChange={(value) => handleUpdate('regenerationDelay', value)}
                  min={100} // 100ms minimum
                />
                
                {onResetFlower && (
                  <div className="pt-4 border-t">
                    <Button 
                      onClick={onResetFlower}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      🌸 Reset Flower (Restore All Petals)
                    </Button>
                    <div className="text-xs text-muted-foreground mt-1 text-center">
                      Brings back all fallen petals
                    </div>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="floating-petals">
              <AccordionTrigger>Floating Petals</AccordionTrigger>
              <AccordionContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Color Variety</Label>
                  <Slider
                    value={[floatingPetalSettings.colorVariety * 100]}
                    onValueChange={(value) => handleFloatingPetalUpdate('colorVariety', '', value[0] / 100)}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                  <div className="text-xs text-muted-foreground">
                    {Math.round(floatingPetalSettings.colorVariety * 100)}% diversity
                  </div>
                </div>

                {(['layer1', 'layer2', 'layer3', 'layer4'] as const).map((layer, index) => (
                  <div key={layer} className="space-y-2 p-3 border rounded-md">
                    <Label className="font-medium">Layer {index + 1}</Label>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label className="text-xs">Count</Label>
                        <Input
                          type="number"
                          min={0}
                          max={50}
                          value={floatingPetalSettings[layer].count}
                          onChange={(e) => handleFloatingPetalUpdate(layer, 'count', parseInt(e.target.value) || 0)}
                          className="h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Speed</Label>
                        <Input
                          type="number"
                          min={0.1}
                          max={3}
                          step={0.1}
                          value={floatingPetalSettings[layer].speed}
                          onChange={(e) => handleFloatingPetalUpdate(layer, 'speed', parseFloat(e.target.value) || 0.1)}
                          className="h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Scale</Label>
                        <Input
                          type="number"
                          min={0.1}
                          max={2}
                          step={0.1}
                          value={floatingPetalSettings[layer].scale}
                          onChange={(e) => handleFloatingPetalUpdate(layer, 'scale', parseFloat(e.target.value) || 0.1)}
                          className="h-8"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </div>
  )
}

export default AnimationControls