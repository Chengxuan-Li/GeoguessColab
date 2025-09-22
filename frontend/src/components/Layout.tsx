import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'
import { MapPin, Users, Settings, LogOut } from 'lucide-react'

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth()
  const location = useLocation()

  const isActiveRoute = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <MapPin className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">GeoGuessColab</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link
                to="/"
                className={`text-sm font-medium transition-colors ${
                  isActiveRoute('/') 
                    ? 'text-primary-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Home
              </Link>
              
              {user?.role === 'admin' && (
                <Link
                  to="/admin/dashboard"
                  className={`text-sm font-medium transition-colors ${
                    isActiveRoute('/admin') 
                      ? 'text-primary-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Settings className="inline h-4 w-4 mr-1" />
                  Admin
                </Link>
              )}
            </nav>

            {/* User menu */}
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <Users className="h-4 w-4 text-primary-600" />
                    </div>
                    <div className="hidden sm:block">
                      <p className="text-sm font-medium text-gray-900">
                        {user.role === 'admin' ? 'Admin' : user.nickname}
                      </p>
                      {user.role === 'contender' && (
                        <p className="text-xs text-gray-500">
                          Session: {user.sessionId?.slice(0, 6)}...
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={logout}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/admin/login"
                    className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    Admin Login
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>
              Built with React, TypeScript, and Socket.IO •{' '}
              <a
                href="https://github.com/your-repo"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 hover:text-primary-700 transition-colors"
              >
                View Source
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
