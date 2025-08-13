import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { format, isAfter, parseISO } from 'date-fns'
import RSVPForm from '../components/RSVPForm'
import PhotoUpload from '../components/PhotoUpload'
import { Calendar, Clock, MapPin, Heart, Settings, Users } from 'lucide-react'

function WeddingPage() {
  const { uniqueUrl } = useParams()
  const { user } = useAuth()
  const [wedding, setWedding] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showPhotoUpload, setShowPhotoUpload] = useState(false)
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => {
    fetchWedding()
  }, [uniqueUrl])

  const fetchWedding = async () => {
    try {
      const { data, error } = await supabase
        .from('weddings')
        .select('*')
        .eq('unique_url', uniqueUrl)
        .single()

      if (error) throw error
      
      setWedding(data)
      
      // Check if current user is the wedding owner
      setIsOwner(user && data.user_id === user.id)
      
      // Check if wedding date has passed
      const weddingDateTime = new Date(`${data.wedding_date}T${data.wedding_time}`)
      const now = new Date()
      setShowPhotoUpload(isAfter(now, weddingDateTime))
    } catch (err) {
      console.error('Error fetching wedding:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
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
        <p className="text-gray-600">Please check your URL and try again.</p>
      </div>
    )
  }

  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <Heart className="w-16 h-16 text-pink-500 mx-auto mb-4" />
          <h1 className="text-5xl mb-4 text-gray-800">{wedding.couple_names}</h1>
          <p className="text-xl text-gray-600">are getting married!</p>
        </div>

        <div className="card mb-8">
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <Calendar className="w-8 h-8 text-pink-500 mx-auto mb-2" />
              <p className="font-semibold">Date</p>
              <p className="text-gray-600">
                {format(parseISO(wedding.wedding_date), 'MMMM d, yyyy')}
              </p>
            </div>
            <div>
              <Clock className="w-8 h-8 text-pink-500 mx-auto mb-2" />
              <p className="font-semibold">Time</p>
              <p className="text-gray-600">
                {format(parseISO(`2000-01-01T${wedding.wedding_time}`), 'h:mm a')}
              </p>
            </div>
            {wedding.venue && (
              <div>
                <MapPin className="w-8 h-8 text-pink-500 mx-auto mb-2" />
                <p className="font-semibold">Venue</p>
                <p className="text-gray-600">{wedding.venue}</p>
              </div>
            )}
          </div>
        </div>

        {/* Wedding Management Buttons - Only visible to wedding owner */}
        {isOwner && (
          <div className="card mb-8">
            <h3 className="mb-4 text-center">Wedding Management</h3>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link 
                to={`/wedding/${uniqueUrl}/edit`}
                className="btn-secondary flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Edit Wedding Details
              </Link>
              <Link 
                to={`/wedding/${uniqueUrl}/rsvps`}
                className="btn-primary flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                View RSVPs
              </Link>
            </div>
          </div>
        )}

        {showPhotoUpload ? (
          <PhotoUpload wedding={wedding} />
        ) : (
          <RSVPForm weddingId={wedding.id} />
        )}

        {wedding.couple_names && (
          <div className="text-center mt-8">
            <a 
              href={`/wedding/${uniqueUrl}/gallery`}
              className="text-pink-500 hover:text-pink-600 underline"
            >
              View Photo Gallery (Couple Access)
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

export default WeddingPage