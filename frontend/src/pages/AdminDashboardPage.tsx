import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSocket } from '../providers/SocketProvider'
import { useAuth } from '../providers/AuthProvider'
import { Settings, Users, Play, Upload, Copy, Share, Plus } from 'lucide-react'
import { SessionSnapshot } from '@geoguesscolab/shared'
import toast from 'react-hot-toast'

export function AdminDashboardPage() {
  const { sessionKey: urlSessionKey } = useParams<{ sessionKey?: string }>()
  const [sessionKey, setSessionKey] = useState(urlSessionKey || '')
  const [sessionState, setSessionState] = useState<SessionSnapshot | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const navigate = useNavigate()
  const { user } = useAuth()
  const { emit, on, off, isConnected } = useSocket()

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/admin/login')
      return
    }

    const handleSessionState = (data: any) => {
      setSessionState(data.sessionSnapshot)
      setIsCreating(false)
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

    const handleError = (data: any) => {
      toast.error(data.message || 'An error occurred')
      setIsCreating(false)
    }

    on('session:state', handleSessionState)
    on('lobby:update', handleLobbyUpdate)
    on('error', handleError)

    // First authenticate with Socket.IO, then proceed with session logic
    if (isConnected) {
      emit('admin:login', { adminPassword: 'admin123' }) // Use the same password from config
      
      // Wait a moment for authentication, then proceed
      setTimeout(() => {
        if (urlSessionKey && urlSessionKey !== sessionKey) {
          setSessionKey(urlSessionKey)
          emit('session:request', { key: urlSessionKey })
        } else if (!urlSessionKey && !sessionState) {
          emit('admin:getCurrentSession', {})
        }
      }, 500)
    }

    return () => {
      off('session:state', handleSessionState)
      off('lobby:update', handleLobbyUpdate)
      off('error', handleError)
    }
  }, [user, navigate, on, off, emit, urlSessionKey, sessionKey, isConnected])

  const handleCreateSession = async () => {
    if (!isConnected) {
      toast.error('Connection not available')
      return
    }

    setIsCreating(true)
    emit('admin:session:createNew', { key: sessionKey || undefined })
  }

  const handleJoinSession = async () => {
    if (!sessionKey.trim()) {
      toast.error('Please enter a session key')
      return
    }

    if (!isConnected) {
      toast.error('Connection not available')
      return
    }

    setIsCreating(true)
    emit('admin:session:createOrJoin', { key: sessionKey.trim().toUpperCase() })
  }

  const handleStartRound = async () => {
    if (!isConnected) {
      toast.error('Connection not available')
      return
    }

    emit('admin:round:start', {})
  }

  const handleForceEndRound = async () => {
    if (!isConnected) {
      toast.error('Connection not available')
      return
    }

    emit('admin:round:forceEnd', {})
  }

  const copySessionKey = () => {
    if (sessionState?.session.key) {
      navigator.clipboard.writeText(sessionState.session.key)
      toast.success('Session key copied to clipboard!')
    }
  }

  const shareSession = () => {
    if (sessionState?.session.key) {
      const url = `${window.location.origin}/join/${sessionState.session.key}`
      navigator.clipboard.writeText(url)
      toast.success('Join link copied to clipboard!')
    }
  }

  if (!user || user.role !== 'admin') {
    return null
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="card">
        <div className="card-body">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Admin Dashboard</h1>
          <p className="text-gray-600 mb-6">
            Manage your game sessions, question bank, and monitor live games.
          </p>
        </div>
      </div>

      {/* Session Management */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold text-gray-900">Session Management</h2>
        </div>
        <div className="card-body">
          {!sessionState ? (
            <div className="space-y-4">
              <div>
                <label htmlFor="sessionKey" className="label">
                  Session Key (optional)
                </label>
                <input
                  id="sessionKey"
                  type="text"
                  value={sessionKey}
                  onChange={(e) => setSessionKey(e.target.value.toUpperCase())}
                  className="input"
                  placeholder="Enter session key or leave empty for auto-generated"
                  maxLength={10}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Leave empty to auto-generate a session key
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleCreateSession}
                  disabled={isCreating || !isConnected}
                  className="btn-primary flex items-center"
                >
                  {isCreating ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  {isCreating ? 'Creating...' : 'Create New Session'}
                </button>

                {sessionKey && (
                  <button
                    onClick={handleJoinSession}
                    disabled={isCreating || !isConnected}
                    className="btn-secondary flex items-center"
                  >
                    Join Existing Session
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Session Info */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    Session: {sessionState.session.key}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Status: <span className="font-medium">{sessionState.session.status}</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    Players: {sessionState.contenders.length}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={copySessionKey}
                    className="btn-ghost text-sm"
                    title="Copy session key"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={shareSession}
                    className="btn-ghost text-sm"
                    title="Copy join link"
                  >
                    <Share className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Game Controls */}
              <div className="flex gap-4">
                {sessionState.session.status === 'LOBBY' && (
                  <button
                    onClick={handleStartRound}
                    disabled={!isConnected || sessionState.contenders.length === 0}
                    className="btn-primary flex items-center"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Start Round
                  </button>
                )}

                {(sessionState.session.status === 'IN_ROUND') && (
                  <button
                    onClick={handleForceEndRound}
                    disabled={!isConnected}
                    className="btn-danger flex items-center"
                  >
                    Force End Round
                  </button>
                )}

                {sessionState.contenders.length === 0 && (
                  <p className="text-sm text-gray-500 flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    No players have joined yet. Share the session key to get started!
                  </p>
                )}
              </div>

              {/* Session Settings */}
              <div className="card">
                <div className="card-header">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Settings className="h-5 w-5 mr-2" />
                    Game Settings
                  </h3>
                </div>
                <div className="card-body">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="roundsTotal" className="label">
                        Total Rounds
                      </label>
                      <input
                        id="roundsTotal"
                        type="number"
                        value={sessionState.session.settings?.roundsTotal || 0}
                        onChange={(e) =>
                          emit('admin:settings:update', {
                            settings: { roundsTotal: parseInt(e.target.value, 10) },
                          })
                        }
                        className="input"
                        min="1"
                      />
                    </div>
                    <div>
                      <label htmlFor="roundDuration" className="label">
                        Round Duration (seconds)
                      </label>
                      <input
                        id="roundDuration"
                        type="number"
                        value={sessionState.session.settings?.roundDurationSec || 0}
                        onChange={(e) =>
                          emit('admin:settings:update', {
                            settings: { roundDurationSec: parseInt(e.target.value, 10) },
                          })
                        }
                        className="input"
                        min="10"
                      />
                    </div>
                    <div>
                      <label htmlFor="selectionMode" className="label">
                        Question Selection Mode
                      </label>
                      <select
                        id="selectionMode"
                        value={sessionState.session.settings?.selectionMode || 'random'}
                        onChange={(e) =>
                          emit('admin:settings:update', {
                            settings: { selectionMode: e.target.value as 'random' | 'ordered' },
                          })
                        }
                        className="input"
                      >
                        <option value="random">Random</option>
                        <option value="ordered">Ordered</option>
                      </select>
                    </div>
                    <div className="flex items-center">
                      <input
                        id="allowReguess"
                        type="checkbox"
                        checked={sessionState.session.settings?.allowReguess || false}
                        onChange={(e) =>
                          emit('admin:settings:update', {
                            settings: { allowReguess: e.target.checked },
                          })
                        }
                        className="checkbox"
                      />
                      <label htmlFor="allowReguess" className="ml-2 label-inline">
                        Allow Re-guess
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-primary-50 rounded-lg border border-primary-200">
          <Settings className="h-8 w-8 text-primary-600 mb-2" />
          <h3 className="font-semibold text-gray-900">Game Settings</h3>
          <p className="text-sm text-gray-600">Configure rounds and timing</p>
        </div>
        
        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
          <Users className="h-8 w-8 text-green-600 mb-2" />
          <h3 className="font-semibold text-gray-900">Active Players</h3>
          <p className="text-sm text-gray-600">{sessionState?.contenders.length || 0} connected</p>
        </div>
        
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Play className="h-8 w-8 text-blue-600 mb-2" />
          <h3 className="font-semibold text-gray-900">Game Status</h3>
          <p className="text-sm text-gray-600">{sessionState?.session.status || 'No session'}</p>
        </div>
        
        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
          <Upload className="h-8 w-8 text-purple-600 mb-2" />
          <h3 className="font-semibold text-gray-900">Question Bank</h3>
          <p className="text-sm text-gray-600">Upload images (coming soon)</p>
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
