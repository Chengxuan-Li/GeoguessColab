import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { MapPin, Clock, Target, Image } from 'lucide-react'
import { useSocket } from '../providers/SocketProvider'
import { InteractiveMap } from '../components/InteractiveMap'
import { Coordinate } from '@geoguesscolab/shared'
import toast from 'react-hot-toast'

export function GamePage() {
  const { sessionKey } = useParams<{ sessionKey: string }>()
  const [timeRemaining, setTimeRemaining] = useState(60)
  const [roundData, setRoundData] = useState<{
    roundIndex: number
    total: number
    imageUrl: string
    timeRemainingSec: number
  } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { emit, on, off, isConnected } = useSocket()

  useEffect(() => {
    const handleRoundBegin = (data: any) => {
      setRoundData(data)
      setTimeRemaining(data.timeRemainingSec)
    }

    const handleRoundTick = (data: any) => {
      setTimeRemaining(data.timeRemainingSec)
    }

    const handleRoundLocked = () => {
      toast.info('Round locked! No more guesses accepted.')
    }

    const handleGuessReceived = (data: any) => {
      setIsSubmitting(false)
      if (data.success) {
        toast.success('Guess submitted!')
      }
    }

    const handleError = (data: any) => {
      toast.error(data.message || 'An error occurred')
      setIsSubmitting(false)
    }

    on('round:begin', handleRoundBegin)
    on('round:tick', handleRoundTick)
    on('round:locked', handleRoundLocked)
    on('guess:received', handleGuessReceived)
    on('error', handleError)

    return () => {
      off('round:begin', handleRoundBegin)
      off('round:tick', handleRoundTick)
      off('round:locked', handleRoundLocked)
      off('guess:received', handleGuessReceived)
      off('error', handleError)
    }
  }, [on, off])

  const handleGuessSubmit = (coordinate: Coordinate) => {
    if (!isConnected || isSubmitting) return
    
    setIsSubmitting(true)
    emit('guess:submit', coordinate)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (!roundData) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="card">
          <div className="card-body text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Waiting for round to start</h2>
            <p className="text-gray-600">The admin will start the round when ready.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Round Header */}
      <div className="card">
        <div className="card-body">
          <h1 className="text-3xl font-bold text-gray-900 mb-4 flex items-center">
            <MapPin className="h-8 w-8 mr-3 text-primary-600" />
            Round {roundData.roundIndex + 1} of {roundData.total}
          </h1>
          
          <div className="flex items-center justify-between mb-6">
            <div className={`flex items-center text-lg px-4 py-2 rounded-lg ${
              timeRemaining <= 10 ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
            }`}>
              <Clock className="h-5 w-5 mr-2" />
              <span className="font-mono">{formatTime(timeRemaining)}</span>
            </div>
            
            <div className="flex items-center text-lg">
              <Target className="h-5 w-5 mr-2 text-gray-400" />
              <span>{timeRemaining > 0 ? 'Make your guess!' : 'Round ended'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Game Interface */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Question Image */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <Image className="h-5 w-5 mr-2" />
              Question Image
            </h2>
          </div>
          <div className="card-body">
            <div className="relative bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={roundData.imageUrl}
                alt="Question location"
                className="w-full h-80 object-cover"
                onError={(e) => {
                  // Fallback for missing images
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                  const parent = target.parentElement
                  if (parent) {
                    parent.innerHTML = `
                      <div class="w-full h-80 flex items-center justify-center bg-gray-200">
                        <div class="text-center">
                          <Image class="h-12 w-12 text-gray-400 mx-auto mb-2" />
                          <p class="text-gray-500">Sample Question Image</p>
                          <p class="text-sm text-gray-400 mt-1">Where is this location?</p>
                        </div>
                      </div>
                    `
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* Interactive Map */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Interactive Map
            </h2>
          </div>
          <div className="card-body p-0">
            <InteractiveMap
              onGuessSubmit={timeRemaining > 0 ? handleGuessSubmit : undefined}
              disabled={timeRemaining <= 0 || isSubmitting}
              className="h-80"
            />
          </div>
        </div>
      </div>

      {/* Connection Status */}
      <div className="text-center">
        <div className={`inline-flex items-center px-4 py-2 rounded-lg ${
          isConnected 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          <div className={`w-2 h-2 rounded-full mr-2 ${
            isConnected ? 'bg-green-500' : 'bg-red-500'
          }`}></div>
          {isConnected ? 'Connected to game server' : 'Disconnected - trying to reconnect...'}
        </div>
      </div>
    </div>
  )
}
