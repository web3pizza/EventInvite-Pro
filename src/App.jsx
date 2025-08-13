import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LandingPage from './pages/LandingPage'
import SignUp from './pages/SignUp'
import Login from './pages/Login'
import CreateWedding from './pages/CreateWedding'
import WeddingPage from './pages/WeddingPage'
import EditWedding from './pages/EditWedding'
import RSVPManagement from './pages/RSVPManagement'
import PhotoGallery from './pages/PhotoGallery'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/create" element={
            <ProtectedRoute>
              <CreateWedding />
            </ProtectedRoute>
          } />
          <Route path="/wedding/:uniqueUrl" element={<WeddingPage />} />
          <Route path="/wedding/:uniqueUrl/edit" element={
            <ProtectedRoute>
              <EditWedding />
            </ProtectedRoute>
          } />
          <Route path="/wedding/:uniqueUrl/rsvps" element={
            <ProtectedRoute>
              <RSVPManagement />
            </ProtectedRoute>
          } />
          <Route path="/wedding/:uniqueUrl/gallery" element={<PhotoGallery />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
