import React, { useRef, useEffect, useState } from 'react'
import { Coordinate } from '@geoguesscolab/shared'
import { MapPin, Target } from 'lucide-react'

interface InteractiveMapProps {
  onGuessSubmit?: (coordinate: Coordinate) => void
  center?: Coordinate
  markers?: Array<{
    id: string
    position: Coordinate
    type: 'guess' | 'truth'
    contenderId?: string
    nickname?: string
  }>
  disabled?: boolean
  className?: string
}

export function InteractiveMap({
  onGuessSubmit,
  center = { lat: 20, lng: 0 },
  markers = [],
  disabled = false,
  className = '',
}: InteractiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [selectedPosition, setSelectedPosition] = useState<Coordinate | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    // Simulate map loading
    const timer = setTimeout(() => setMapLoaded(true), 1000)
    return () => clearTimeout(timer)
  }, [])

  const handleMapClick = (event: React.MouseEvent) => {
    if (disabled || !onGuessSubmit) return

    const rect = mapRef.current?.getBoundingClientRect()
    if (!rect) return

    // Simple coordinate calculation (this would be replaced with actual map library)
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    
    // Convert click position to approximate lat/lng
    const lat = center.lat + (0.5 - y / rect.height) * 180
    const lng = center.lng + (x / rect.width - 0.5) * 360
    
    const coordinate = { lat, lng }
    setSelectedPosition(coordinate)
    onGuessSubmit(coordinate)
  }

  return (
    <div className={`relative bg-gray-100 rounded-lg overflow-hidden ${className}`}>
      <div
        ref={mapRef}
        className="w-full h-full min-h-[400px] relative cursor-crosshair"
        onClick={handleMapClick}
      >
        {!mapLoaded ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-2"></div>
              <p className="text-gray-600">Loading map...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Simple world map background */}
            <div className="absolute inset-0 bg-gradient-to-b from-blue-400 via-green-400 to-blue-600 opacity-30"></div>
            
            {/* Grid overlay */}
            <div className="absolute inset-0 opacity-20">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="absolute w-full h-px bg-gray-400" style={{ top: `${i * 10}%` }} />
              ))}
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={i} className="absolute h-full w-px bg-gray-400" style={{ left: `${i * 5}%` }} />
              ))}
            </div>

            {/* Markers */}
            {markers.map((marker) => (
              <div
                key={marker.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${50 + (marker.position.lng - center.lng) * 0.5}%`,
                  top: `${50 - (marker.position.lat - center.lat) * 0.5}%`,
                }}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                  marker.type === 'truth' 
                    ? 'bg-green-600 ring-2 ring-green-300' 
                    : 'bg-blue-600 ring-2 ring-blue-300'
                }`}>
                  {marker.type === 'truth' ? '✓' : 'G'}
                </div>
                {marker.nickname && (
                  <div className="absolute top-7 left-1/2 transform -translate-x-1/2 text-xs bg-black bg-opacity-75 text-white px-2 py-1 rounded whitespace-nowrap">
                    {marker.nickname}
                  </div>
                )}
              </div>
            ))}

            {/* Selected position */}
            {selectedPosition && (
              <div
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${50 + (selectedPosition.lng - center.lng) * 0.5}%`,
                  top: `${50 - (selectedPosition.lat - center.lat) * 0.5}%`,
                }}
              >
                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white animate-pulse">
                  <Target className="h-4 w-4" />
                </div>
              </div>
            )}

            {/* Instructions */}
            {!disabled && onGuessSubmit && (
              <div className="absolute top-4 left-4 bg-white bg-opacity-90 rounded-lg p-3 text-sm">
                <div className="flex items-center text-gray-700">
                  <MapPin className="h-4 w-4 mr-2" />
                  Click on the map to place your guess
                </div>
              </div>
            )}

            {/* Coordinate display */}
            {selectedPosition && (
              <div className="absolute bottom-4 left-4 bg-white bg-opacity-90 rounded-lg p-3 text-sm">
                <div className="text-gray-700">
                  <div>Lat: {selectedPosition.lat.toFixed(4)}°</div>
                  <div>Lng: {selectedPosition.lng.toFixed(4)}°</div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Loading overlay */}
      {disabled && (
        <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
          <div className="bg-white rounded-lg p-4 text-center">
            <p className="text-gray-700">Map disabled</p>
          </div>
        </div>
      )}
    </div>
  )
}
