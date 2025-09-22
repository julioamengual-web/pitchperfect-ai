import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import RolePlay from './components/RolePlay'
import Gamification from './components/Gamification'
import Onboarding from './components/Onboarding'
import Login from './components/Login'
import Library from './components/Library'
import Community from './components/Community'
import SessionHistory from './components/SessionHistory'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false)

  const handleLogin = (userData) => {
    setIsAuthenticated(true)
    setUser(userData)
    // Verificar si el usuario ya completó el onboarding
    const hasCompletedOnboarding = localStorage.getItem('onboarding_complete')
    setIsOnboardingComplete(!!hasCompletedOnboarding)
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setUser(null)
    setIsOnboardingComplete(false)
  }

  const handleOnboardingComplete = (profileData) => {
    // Guardar datos del perfil
    localStorage.setItem('user_profile', JSON.stringify(profileData))
    localStorage.setItem('onboarding_complete', 'true')
    
    // Actualizar usuario con datos del perfil
    setUser(prev => ({
      ...prev,
      profile: profileData,
      name: profileData.preferredName || profileData.fullName || prev.name
    }))
    
    setIsOnboardingComplete(true)
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />
  }

  if (!isOnboardingComplete) {
    return <Onboarding onComplete={handleOnboardingComplete} />
  }

  return (
    <Router>
      <div className="min-h-screen bg-pitchperfect-gradient">
        <Routes>
          <Route 
            path="/" 
            element={<Dashboard user={user} onLogout={handleLogout} />} 
          />
          <Route 
            path="/roleplay/:scenario?" 
            element={<RolePlay user={user} />} 
          />
          <Route 
            path="/gamification" 
            element={<Gamification user={user} />} 
          />
          <Route 
            path="/library" 
            element={<Library user={user} />} 
          />
          <Route 
            path="/community" 
            element={<Community user={user} />} 
          />
          <Route 
            path="/history" 
            element={<SessionHistory user={user} />} 
          />
        </Routes>
      </div>
    </Router>
  )
}

export default App
