import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Calendar, Clock, MapPin, Lock, Users, LogOut, Link2, CheckCircle, XCircle } from 'lucide-react'

function CreateWedding() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [customUrl, setCustomUrl] = useState('')
  const [urlAvailable, setUrlAvailable] = useState(null)
  const [checkingUrl, setCheckingUrl] = useState(false)
  const [useCustomUrl, setUseCustomUrl] = useState(false)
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

  const generateSuggestedUrl = () => {
    if (formData.coupleNames && formData.weddingDate) {
      const names = formData.coupleNames.toLowerCase().replace(/[^a-z0-9]/g, '-')
      const date = formData.weddingDate.replace(/-/g, '')
      return `${names}-${date}`
    }
    return ''
  }

  useEffect(() => {
    const checkUrlAvailability = async () => {
      if (!customUrl || customUrl.length < 3) {
        setUrlAvailable(null)
        return
      }

      setCheckingUrl(true)
      try {
        const { data, error } = await supabase
          .from('weddings')
          .select('unique_url')
          .eq('unique_url', customUrl)
          .single()

        if (error && error.code === 'PGRST116') {
          // No rows returned means URL is available
          setUrlAvailable(true)
        } else {
          setUrlAvailable(false)
        }
      } catch (err) {
        console.error('Error checking URL:', err)
      } finally {
        setCheckingUrl(false)
      }
    }

    const timeoutId = setTimeout(checkUrlAvailability, 500)
    return () => clearTimeout(timeoutId)
  }, [customUrl])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Check if custom URL is being used and is available
    if (useCustomUrl && !urlAvailable) {
      setError('Please choose an available URL')
      setLoading(false)
      return
    }

    try {
      const uniqueUrl = useCustomUrl && customUrl ? customUrl : generateUniqueUrl()
      
      const { data, error } = await supabase
        .from('weddings')
        .insert([
          {
            couple_names: formData.coupleNames,
            wedding_date: formData.weddingDate,
            wedding_time: formData.weddingTime,
            venue: formData.venue,
            photo_password: formData.photoPassword,
            unique_url: uniqueUrl,
            user_id: user.id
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
              <label htmlFor="customUrl">
                <Link2 className="inline w-4 h-4 mr-2" />
                Custom Wedding URL
              </label>
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="checkbox"
                  id="useCustomUrl"
                  className="w-auto"
                  checked={useCustomUrl}
                  onChange={(e) => {
                    setUseCustomUrl(e.target.checked)
                    if (e.target.checked && !customUrl) {
                      setCustomUrl(generateSuggestedUrl())
                    }
                  }}
                />
                <label htmlFor="useCustomUrl" className="text-sm font-normal">
                  Choose a custom URL for your wedding page
                </label>
              </div>
              
              {useCustomUrl && (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">eventinvite-pro.com/wedding/</span>
                    <input
                      id="customUrl"
                      type="text"
                      placeholder="sarah-john-2024"
                      value={customUrl}
                      onChange={(e) => {
                        const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
                        setCustomUrl(value)
                      }}
                      className="flex-1"
                      pattern="[a-z0-9-]+"
                      minLength="3"
                      maxLength="50"
                    />
                    {checkingUrl && (
                      <span className="text-gray-500">Checking...</span>
                    )}
                    {!checkingUrl && urlAvailable === true && (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                    {!checkingUrl && urlAvailable === false && (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    {urlAvailable === false && "This URL is already taken. Please choose another."}
                    {urlAvailable === true && "Great! This URL is available."}
                    {urlAvailable === null && customUrl.length < 3 && "URL must be at least 3 characters long"}
                    {urlAvailable === null && customUrl.length >= 3 && "Use letters, numbers, and hyphens only"}
                  </p>
                </div>
              )}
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