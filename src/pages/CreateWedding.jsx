import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Calendar, Clock, MapPin, Lock, Users, LogOut } from 'lucide-react'

function CreateWedding() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    coupleNames: '',
    weddingDate: '',
    weddingTime: '',
    venue: '',
    photoPassword: ''
  })

  const generateUniqueUrl = () => {
    return Math.random().toString(36).substring(2, 8) + Date.now().toString(36).substring(-4)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const uniqueUrl = generateUniqueUrl()
      
      const { data, error } = await supabase
        .from('weddings')
        .insert([
          {
            couple_names: formData.coupleNames,
            wedding_date: formData.weddingDate,
            wedding_time: formData.weddingTime,
            venue: formData.venue,
            photo_password: formData.photoPassword,
            unique_url: uniqueUrl
          }
        ])
        .select()

      if (error) throw error

      navigate(`/wedding/${uniqueUrl}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="container py-12">
      <div className="user-header">
        <p>Welcome, {user?.email}</p>
        <button onClick={handleSignOut} className="logout-btn">
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </button>
      </div>
      
      <div className="max-w-2xl mx-auto">
        <h1 className="text-center mb-8 text-gray-800">Create Your Wedding Page</h1>
        
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="coupleNames">
                <Users className="inline w-4 h-4 mr-2" />
                Couple Names
              </label>
              <input
                id="coupleNames"
                type="text"
                placeholder="Sarah & John"
                required
                value={formData.coupleNames}
                onChange={(e) => setFormData({...formData, coupleNames: e.target.value})}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="form-group">
                <label htmlFor="weddingDate">
                  <Calendar className="inline w-4 h-4 mr-2" />
                  Wedding Date
                </label>
                <input
                  id="weddingDate"
                  type="date"
                  required
                  value={formData.weddingDate}
                  onChange={(e) => setFormData({...formData, weddingDate: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label htmlFor="weddingTime">
                  <Clock className="inline w-4 h-4 mr-2" />
                  Wedding Time
                </label>
                <input
                  id="weddingTime"
                  type="time"
                  required
                  value={formData.weddingTime}
                  onChange={(e) => setFormData({...formData, weddingTime: e.target.value})}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="venue">
                <MapPin className="inline w-4 h-4 mr-2" />
                Venue
              </label>
              <input
                id="venue"
                type="text"
                placeholder="The Grand Ballroom, 123 Main St"
                value={formData.venue}
                onChange={(e) => setFormData({...formData, venue: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label htmlFor="photoPassword">
                <Lock className="inline w-4 h-4 mr-2" />
                Photo Upload Password
              </label>
              <input
                id="photoPassword"
                type="password"
                placeholder="Create a password for guests to upload photos"
                required
                value={formData.photoPassword}
                onChange={(e) => setFormData({...formData, photoPassword: e.target.value})}
              />
              <p className="text-sm text-gray-600 mt-2">
                Share this password with your guests on the wedding day
              </p>
            </div>

            {error && <div className="error mb-4">{error}</div>}

            <button type="submit" disabled={loading} className="w-full">
              {loading ? 'Creating...' : 'Create Wedding Page'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateWedding