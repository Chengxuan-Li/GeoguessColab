import React from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Users, Clock, Trophy, ArrowRight, Play, Settings } from 'lucide-react'

export function LandingPage() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center">
            <MapPin className="h-8 w-8 text-primary-600" />
          </div>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
          GeoGuess
          <span className="text-primary-600">Colab</span>
        </h1>
        
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          A collaborative GeoGuessr-style game where admins host rounds and contenders 
          compete to guess locations from images. Real-time gameplay with live scoring!
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/join"
            className="btn-primary text-lg px-8 py-3 inline-flex items-center"
          >
            <Play className="h-5 w-5 mr-2" />
            Join Game
          </Link>
          
          <Link
            to="/admin/login"
            className="btn-secondary text-lg px-8 py-3 inline-flex items-center"
          >
            <Settings className="h-5 w-5 mr-2" />
            Admin Login
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-3 gap-8">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Users className="h-6 w-6 text-primary-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Multi-Player</h3>
          <p className="text-gray-600">
            Join sessions with friends and compete in real-time rounds with live leaderboards.
          </p>
        </div>
        
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Clock className="h-6 w-6 text-primary-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Real-Time</h3>
          <p className="text-gray-600">
            Server-controlled countdown timers and instant result reveals for exciting gameplay.
          </p>
        </div>
        
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Trophy className="h-6 w-6 text-primary-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Scoring</h3>
          <p className="text-gray-600">
            Distance-based scoring system that rewards accuracy with exponential point curves.
          </p>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">How It Works</h2>
        
        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-3">
              1
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Admin Setup</h4>
            <p className="text-sm text-gray-600">
              Admin creates a session and uploads question images with correct coordinates.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-3">
              2
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Join Game</h4>
            <p className="text-sm text-gray-600">
              Contenders join using a session key and wait in the lobby for the game to start.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-3">
              3
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Play Rounds</h4>
            <p className="text-sm text-gray-600">
              View images and place guesses on interactive maps before the timer expires.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-3">
              4
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">See Results</h4>
            <p className="text-sm text-gray-600">
              Watch reveals with distance calculations and updated leaderboards.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-600 rounded-2xl text-white p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Ready to Play?</h2>
        <p className="text-primary-100 mb-6 max-w-lg mx-auto">
          Join a game session or create your own as an admin to start playing right away!
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/join"
            className="bg-white text-primary-600 hover:bg-gray-100 inline-flex items-center justify-center px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Join Game Session
            <ArrowRight className="h-4 w-4 ml-2" />
          </Link>
          
          <Link
            to="/admin/login"
            className="border border-white text-white hover:bg-white hover:text-primary-600 inline-flex items-center justify-center px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Host Your Own Game
          </Link>
        </div>
      </div>
    </div>
  )
}
