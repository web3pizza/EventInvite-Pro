import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Calendar, Clock, MapPin, Lock, Users, ArrowLeft, CheckCircle, XCircle, Link2 } from 'lucide-react'

function EditWedding() {
  const navigate = useNavigate()
  const { uniqueUrl } = useParams()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [wedding, setWedding] = useState(null)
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

  useEffect(() => {
    fetchWedding()
  }, [uniqueUrl])

  useEffect(() => {
    const checkUrlAvailability = async () => {
      if (!customUrl || customUrl.length < 3 || customUrl === uniqueUrl) {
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
  }, [customUrl, uniqueUrl])

  const fetchWedding = async () => {
    try {
      const { data, error } = await supabase
        .from('weddings')
        .select('*')
        .eq('unique_url', uniqueUrl)
        .single()

      if (error) throw error

      // Check if current user is the wedding owner
      if (!user || data.user_id !== user.id) {
        navigate('/')
        return
      }
      
      setWedding(data)
      setFormData({
        coupleNames: data.couple_names,
        weddingDate: data.wedding_date,
        weddingTime: data.wedding_time,
        venue: data.venue || '',
        photoPassword: data.photo_password
      })
      setCustomUrl(data.unique_url)
    } catch (err) {
      console.error('Error fetching wedding:', err)
      setError('Wedding not found')
    } finally {
      setInitialLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    // Check if custom URL is being used and is available
    if (useCustomUrl && customUrl !== uniqueUrl && !urlAvailable) {
      setError('Please choose an available URL')
      setLoading(false)
      return
    }

    try {
      const updateData = {
        couple_names: formData.coupleNames,
        wedding_date: formData.weddingDate,
        wedding_time: formData.weddingTime,
        venue: formData.venue,
        photo_password: formData.photoPassword,
        updated_at: new Date().toISOString()
      }

      // Only update URL if it's changed and custom URL is enabled
      if (useCustomUrl && customUrl !== uniqueUrl) {
        updateData.unique_url = customUrl
      }
      
      const { error } = await supabase
        .from('weddings')
        .update(updateData)
        .eq('id', wedding.id)

      if (error) throw error

      setSuccess('Wedding details updated successfully!')
      
      // If URL changed, redirect to new URL
      if (useCustomUrl && customUrl !== uniqueUrl) {
        setTimeout(() => {
          navigate(`/wedding/${customUrl}`)
        }, 1500)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="container py-12 text-center">
        <p className="text-gray-600">Loading wedding details...</p>
      </div>
    )
  }

  if (!wedding) {
    return (
      <div className="container py-12 text-center">
        <h2 className="mb-4">Wedding Not Found</h2>
        <p className="text-gray-600">Please check your permissions and try again.</p>
      </div>
    )
  }

  return (
    <div className="container py-12">
      <Link to={`/wedding/${uniqueUrl}`} className="inline-flex items-center gap-2 text-pink-500 hover:text-pink-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Wedding Page
      </Link>
      
      <div className="max-w-2xl mx-auto">
        <h1 className="text-center mb-8 text-gray-800">Edit Wedding Details</h1>
        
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
                Wedding URL
              </label>
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="checkbox"
                  id="useCustomUrl"
                  className="w-auto"
                  checked={useCustomUrl}
                  onChange={(e) => setUseCustomUrl(e.target.checked)}
                />
                <label htmlFor="useCustomUrl" className="text-sm font-normal">
                  Change wedding URL
                </label>
              </div>
              
              {useCustomUrl ? (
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
                    {!checkingUrl && urlAvailable === true && customUrl !== uniqueUrl && (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                    {!checkingUrl && urlAvailable === false && (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    {urlAvailable === false && "This URL is already taken. Please choose another."}
                    {urlAvailable === true && customUrl !== uniqueUrl && "Great! This URL is available."}
                    {customUrl === uniqueUrl && "This is your current URL."}
                    {urlAvailable === null && customUrl.length < 3 && "URL must be at least 3 characters long"}
                  </p>
                </div>
              ) : (
                <div className="bg-gray-100 p-3 rounded">
                  <span className="text-gray-500">Current URL: eventinvite-pro.com/wedding/</span>
                  <span className="font-medium">{uniqueUrl}</span>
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
                placeholder="Password for guests to upload photos"
                required
                value={formData.photoPassword}
                onChange={(e) => setFormData({...formData, photoPassword: e.target.value})}
              />
              <p className="text-sm text-gray-600 mt-2">
                Share this password with your guests on the wedding day
              </p>
            </div>

            {error && <div className="error mb-4">{error}</div>}
            {success && <div className="success mb-4">{success}</div>}

            <button type="submit" disabled={loading} className="w-full">
              {loading ? 'Updating...' : 'Update Wedding Details'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default EditWedding