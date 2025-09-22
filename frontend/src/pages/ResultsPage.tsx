import React from 'react'
import { Trophy, Download, Share } from 'lucide-react'

export function ResultsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="card">
        <div className="card-body">
          <h1 className="text-3xl font-bold text-gray-900 mb-4 flex items-center">
            <Trophy className="h-8 w-8 mr-3 text-yellow-500" />
            Game Results
          </h1>
          
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="h-8 w-8 text-yellow-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Final Leaderboard</h2>
            <p className="text-gray-600 mb-6">
              Congratulations to all players! Here are the final results.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-primary inline-flex items-center">
                <Download className="h-4 w-4 mr-2" />
                Export Results
              </button>
              
              <button className="btn-secondary inline-flex items-center">
                <Share className="h-4 w-4 mr-2" />
                Share Game
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Coming Soon</h2>
        <p className="text-gray-600">
          The results page is under development. Detailed scoring and leaderboards will be available soon!
        </p>
      </div>
    </div>
  )
}
