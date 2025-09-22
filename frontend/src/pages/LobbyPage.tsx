import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useSocket } from '../providers/SocketProvider'
import { SessionSnapshot } from '@geoguesscolab/shared'
import { Users, Clock, Settings, Trophy, Play } from 'lucide-react'
import toast from 'react-hot-toast'

export function LobbyPage() {
  const { sessionKey } = useParams<{ sessionKey: string }>()
  const [sessionState, setSessionState] = useState<SessionSnapshot | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasRequestedState, setHasRequestedState] = useState(false)
  const { on, off, emit, isConnected } = useSocket()

  useEffect(() => {
    if (!sessionKey || hasRequestedState) return

    const handleSessionState = (data: any) => {
      setSessionState(data.sessionSnapshot)
      setIsLoading(false)
    }

    const handleLobbyUpdate = (data: any) => {
      setSessionState(prevState => {
        if (prevState) {
          return {
            ...prevState,
            contenders: data.contenders,
          }
        }
        return prevState
      })
    }

    const handleRoundBegin = () => {
      // Navigate to game page when round starts
      window.location.href = `/game/${sessionKey}`
    }

    const handleError = (data: any) => {
      toast.error(data.message || 'An error occurred')
      setIsLoading(false)
      // If it's a "Session not found" error, clear the session state
      if (data.message && data.message.includes('not found')) {
        setSessionState(null)
      }
    }

    on('session:state', handleSessionState)
    on('lobby:update', handleLobbyUpdate)
    on('round:begin', handleRoundBegin)
    on('error' as any, handleError)

    // Request current session state when joining lobby (only once)
    emit('session:request', { key: sessionKey })
    setHasRequestedState(true)
    
    // Set a timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      if (isLoading) {
        toast.error('Session request timed out')
        setIsLoading(false)
      }
    }, 10000) // 10 second timeout
    
    return () => {
      clearTimeout(timeout)
      off('session:state', handleSessionState)
      off('lobby:update', handleLobbyUpdate)
      off('round:begin', handleRoundBegin)
      off('error' as any, handleError)
    }
  }, [sessionKey, on, off, emit, hasRequestedState])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading lobby...</p>
        </div>
      </div>
    )
  }

  if (!sessionState) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Session Not Found</h2>
        <p className="text-gray-600">The session you're looking for doesn't exist or has ended.</p>
      </div>
    )
  }

  const { session, contenders } = sessionState

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Session Header */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-900">
              Game Session: {session.key}
            </h1>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              session.status === 'LOBBY' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-blue-100 text-blue-800'
            }`}>
              {session.status === 'LOBBY' ? 'Waiting' : 'Active'}
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-gray-400 mr-2" />
              <span className="text-gray-600">
                {session.settings.roundDurationSec}s per round
              </span>
            </div>
            <div className="flex items-center">
              <Settings className="h-4 w-4 text-gray-400 mr-2" />
              <span className="text-gray-600">
                {session.settings.roundsTotal} rounds total
              </span>
            </div>
            <div className="flex items-center">
              <Trophy className="h-4 w-4 text-gray-400 mr-2" />
              <span className="text-gray-600">
                {session.settings.selectionMode} selection
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Players List */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Users className="h-5 w-5 mr-2" />
            Players ({contenders.length})
          </h2>
        </div>
        <div className="card-body">
          {contenders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No players have joined yet. Share the session key with others to get started!
            </p>
          ) : (
            <div className="grid gap-3">
              {contenders.map((contender) => (
                <div
                  key={contender.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    contender.connected 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-3 ${
                      contender.connected ? 'bg-green-500' : 'bg-gray-400'
                    }`}></div>
                    <span className="font-medium text-gray-900">
                      {contender.nickname}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {contender.connected ? 'Online' : 'Offline'}
                  </div>
                </div>
              ))}
            </div>
          )}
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

      {/* Waiting Message */}
      {session.status === 'LOBBY' && (
        <div className="text-center py-8">
          <div className="animate-pulse-slow">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Waiting for game to start
            </h3>
            <p className="text-gray-600">
              The admin will start the game when ready. You'll be automatically redirected when it begins.
            </p>
          </div>
        </div>
      )}

      {/* Round in Progress Message */}
      {session.status === 'IN_ROUND' && (
        <div className="text-center py-8">
          <div className="animate-pulse-slow">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Play className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Round in Progress
            </h3>
            <p className="text-gray-600">
              A round is currently active. You'll be able to participate in the next round.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
