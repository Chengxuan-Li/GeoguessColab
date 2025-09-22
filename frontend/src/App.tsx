import { Routes, Route } from 'react-router-dom'
import { SocketProvider } from './providers/SocketProvider'
import { AuthProvider } from './providers/AuthProvider'
import { Layout } from './components/Layout'
import { LandingPage } from './pages/LandingPage'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { ContenderJoinPage } from './pages/ContenderJoinPage'
import { LobbyPage } from './pages/LobbyPage'
import { GamePage } from './pages/GamePage'
import { ResultsPage } from './pages/ResultsPage'
import { NotFoundPage } from './pages/NotFoundPage'

function App() {
  console.log('App component rendering')
  
  return (
    <AuthProvider>
      <SocketProvider>
        <Layout>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/join/:sessionKey" element={<ContenderJoinPage />} />
            <Route path="/join" element={<ContenderJoinPage />} />
            
            {/* Admin routes */}
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/dashboard/:sessionKey" element={<AdminDashboardPage />} />
            
            {/* Game routes */}
            <Route path="/lobby/:sessionKey" element={<LobbyPage />} />
            <Route path="/game/:sessionKey" element={<GamePage />} />
            <Route path="/results/:sessionKey" element={<ResultsPage />} />
            
            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </SocketProvider>
    </AuthProvider>
  )
}

export default App
