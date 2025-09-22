import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { useSocket } from '../providers/SocketProvider'
import { Users, ArrowLeft, Play } from 'lucide-react'
import toast from 'react-hot-toast'

export function ContenderJoinPage() {
  const { sessionKey: urlSessionKey } = useParams<{ sessionKey?: string }>()
  const [sessionKey, setSessionKey] = useState(urlSessionKey || '')
  const [nickname, setNickname] = useState('')
  const [isJoining, setIsJoining] = useState(false)
  const navigate = useNavigate()
  const { emit, on, off, isConnected } = useSocket()

  useEffect(() => {
    // Listen for session join success
    const handleSessionState = (data: any) => {
      if (data.sessionSnapshot) {
        navigate(`/lobby/${sessionKey}`)
      }
    }

    const handleError = (data: any) => {
      toast.error(data.message || 'Failed to join session')
      setIsJoining(false)
    }

    on('session:state', handleSessionState)
    on('error', handleError)

    return () => {
      off('session:state', handleSessionState)
      off('error', handleError)
    }
  }, [sessionKey, navigate, on, off])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!sessionKey.trim() || !nickname.trim()) {
      toast.error('Please enter both session key and nickname')
      return
    }

    if (!isConnected) {
      toast.error('Connection not available. Please check your internet connection.')
      return
    }

    setIsJoining(true)
    
    try {
      emit('session:join', {
        key: sessionKey.trim().toUpperCase(),
        nickname: nickname.trim(),
      })
    } catch (error) {
      toast.error('Failed to join session')
      setIsJoining(false)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Join Game</h1>
            <div className="w-5" /> {/* Spacer */}
          </div>
        </div>
        
        <div className="card-body">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="sessionKey" className="label">
                Session Key
              </label>
              <input
                id="sessionKey"
                type="text"
                value={sessionKey}
                onChange={(e) => setSessionKey(e.target.value.toUpperCase())}
                className="input"
                placeholder="Enter session key (e.g., ABC123)"
                disabled={isJoining || !!urlSessionKey}
                maxLength={10}
                autoComplete="off"
              />
              <p className="text-xs text-gray-500 mt-1">
                Get this from your game host
              </p>
            </div>

            <div>
              <label htmlFor="nickname" className="label">
                Your Nickname
              </label>
              <input
                id="nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="input"
                placeholder="Enter your nickname"
                disabled={isJoining}
                maxLength={20}
                autoComplete="off"
              />
              <p className="text-xs text-gray-500 mt-1">
                2-20 characters, letters, numbers, spaces, and underscores only
              </p>
            </div>

            <button
              type="submit"
              disabled={isJoining || !sessionKey.trim() || !nickname.trim() || !isConnected}
              className="btn-primary w-full"
            >
              {isJoining ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Joining...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <Play className="h-4 w-4 mr-2" />
                  Join Game
                </div>
              )}
            </button>
          </form>
        </div>
        
        <div className="card-footer">
          <div className="text-center text-sm text-gray-600">
            <p className="mb-2">Want to host your own game?</p>
            <Link
              to="/admin/login"
              className="text-primary-600 hover:text-primary-700 font-medium transition-colors"
            >
              Login as Admin
            </Link>
          </div>
        </div>
      </div>
      
      {/* Connection Status */}
      <div className="mt-4 text-center">
        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
          isConnected 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          <div className={`w-2 h-2 rounded-full mr-2 ${
            isConnected ? 'bg-green-500' : 'bg-red-500'
          }`}></div>
          {isConnected ? 'Connected' : 'Disconnected'}
        </div>
      </div>
      
      <div className="mt-6 text-center text-sm text-gray-500">
        <p>
          <Users className="inline h-4 w-4 mr-1" />
          Join a game session to compete with other players in real-time rounds.
        </p>
      </div>
    </div>
  )
}
