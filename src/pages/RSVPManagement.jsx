import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { format, parseISO } from 'date-fns'
import { ArrowLeft, Users, CheckCircle, XCircle, Mail, Phone, Utensils, Music, Download } from 'lucide-react'

function RSVPManagement() {
  const { uniqueUrl } = useParams()
  const { user } = useAuth()
  const [wedding, setWedding] = useState(null)
  const [rsvps, setRsvps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({
    total: 0,
    attending: 0,
    notAttending: 0,
    totalGuests: 0
  })

  useEffect(() => {
    fetchWeddingAndRSVPs()
  }, [uniqueUrl])

  const fetchWeddingAndRSVPs = async () => {
    try {
      // First fetch the wedding to verify ownership
      const { data: weddingData, error: weddingError } = await supabase
        .from('weddings')
        .select('*')
        .eq('unique_url', uniqueUrl)
        .single()

      if (weddingError) throw weddingError

      // Check if current user is the wedding owner
      if (!user || weddingData.user_id !== user.id) {
        setError('You do not have permission to view this page')
        setLoading(false)
        return
      }

      setWedding(weddingData)

      // Fetch RSVPs with guest details
      const { data: rsvpData, error: rsvpError } = await supabase
        .from('rsvps')
        .select(`
          *,
          guests (*)
        `)
        .eq('wedding_id', weddingData.id)
        .order('created_at', { ascending: false })

      if (rsvpError) throw rsvpError

      setRsvps(rsvpData)

      // Calculate stats
      const attending = rsvpData.filter(rsvp => rsvp.attending).length
      const notAttending = rsvpData.filter(rsvp => !rsvp.attending).length
      const totalGuests = rsvpData
        .filter(rsvp => rsvp.attending)
        .reduce((sum, rsvp) => sum + (rsvp.total_guests || 1), 0)

      setStats({
        total: rsvpData.length,
        attending,
        notAttending,
        totalGuests
      })

    } catch (err) {
      console.error('Error fetching data:', err)
      setError('Failed to load RSVP data')
    } finally {
      setLoading(false)
    }
  }

  const exportCSV = () => {
    if (rsvps.length === 0) return

    const headers = [
      'Name',
      'Email',
      'Phone',
      'Attending',
      'Total Guests',
      'RSVP Date',
      'Guest Names',
      'Dietary Restrictions',
      'Song Requests'
    ]

    const csvData = rsvps.map(rsvp => {
      const guestNames = rsvp.guests.map(guest => `${guest.first_name} ${guest.last_name}`).join('; ')
      const dietaryRestrictions = rsvp.guests
        .filter(guest => guest.dietary_restrictions)
        .map(guest => `${guest.first_name}: ${guest.dietary_restrictions}`)
        .join('; ')
      const songRequests = rsvp.guests
        .filter(guest => guest.song_request)
        .map(guest => `${guest.first_name}: ${guest.song_request}`)
        .join('; ')

      return [
        `${rsvp.primary_guest_first_name} ${rsvp.primary_guest_last_name}`,
        rsvp.email || '',
        rsvp.phone || '',
        rsvp.attending ? 'Yes' : 'No',
        rsvp.total_guests || 1,
        format(parseISO(rsvp.created_at), 'MM/dd/yyyy'),
        guestNames,
        dietaryRestrictions,
        songRequests
      ]
    })

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${wedding.couple_names.replace(/[^a-zA-Z0-9]/g, '_')}_RSVPs.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="container py-12 text-center">
        <p className="text-gray-600">Loading RSVP data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container py-12 text-center">
        <h2 className="mb-4 text-red-600">Error</h2>
        <p className="text-gray-600">{error}</p>
        <Link to="/" className="text-pink-500 hover:text-pink-600 mt-4 inline-block">
          Return to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-12">
      <Link to={`/wedding/${uniqueUrl}`} className="inline-flex items-center gap-2 text-pink-500 hover:text-pink-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Wedding Page
      </Link>
      
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl mb-4 text-gray-800">RSVP Management</h1>
          <h2 className="text-xl text-gray-600">{wedding.couple_names}</h2>
          <p className="text-gray-500">
            {format(parseISO(wedding.wedding_date), 'MMMM d, yyyy')}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <div className="card text-center">
            <Users className="w-8 h-8 text-pink-500 mx-auto mb-2" />
            <h3 className="text-2xl font-bold">{stats.total}</h3>
            <p className="text-gray-600">Total RSVPs</p>
          </div>
          <div className="card text-center">
            <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <h3 className="text-2xl font-bold">{stats.attending}</h3>
            <p className="text-gray-600">Attending</p>
          </div>
          <div className="card text-center">
            <XCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
            <h3 className="text-2xl font-bold">{stats.notAttending}</h3>
            <p className="text-gray-600">Not Attending</p>
          </div>
          <div className="card text-center">
            <Users className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <h3 className="text-2xl font-bold">{stats.totalGuests}</h3>
            <p className="text-gray-600">Total Guests</p>
          </div>
        </div>

        {/* Export Button */}
        <div className="mb-6 text-center">
          <button 
            onClick={exportCSV}
            className="btn-secondary"
            disabled={rsvps.length === 0}
          >
            <Download className="w-4 h-4 mr-2" />
            Export to CSV
          </button>
        </div>

        {/* RSVP List */}
        <div className="card">
          <h3 className="mb-6">All RSVPs</h3>
          
          {rsvps.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No RSVPs yet</p>
            </div>
          ) : (
            <div className="space-y-6">
              {rsvps.map((rsvp) => (
                <div key={rsvp.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="text-lg font-semibold flex items-center gap-2">
                        {rsvp.primary_guest_first_name} {rsvp.primary_guest_last_name}
                        {rsvp.attending ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500" />
                        )}
                      </h4>
                      <p className="text-sm text-gray-500">
                        RSVP'd on {format(parseISO(rsvp.created_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                        rsvp.attending 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {rsvp.attending ? 'Attending' : 'Not Attending'}
                      </span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    {rsvp.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{rsvp.email}</span>
                      </div>
                    )}
                    {rsvp.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{rsvp.phone}</span>
                      </div>
                    )}
                  </div>

                  {rsvp.attending && (
                    <>
                      <p className="text-sm mb-3">
                        <strong>Total Guests:</strong> {rsvp.total_guests || 1}
                      </p>

                      {rsvp.guests && rsvp.guests.length > 0 && (
                        <div className="space-y-3">
                          <h5 className="font-medium">Guest Details:</h5>
                          {rsvp.guests.map((guest) => (
                            <div key={guest.id} className="bg-gray-50 p-3 rounded">
                              <p className="font-medium">{guest.first_name} {guest.last_name}</p>
                              {guest.dietary_restrictions && (
                                <div className="flex items-center gap-2 mt-1">
                                  <Utensils className="w-4 h-4 text-gray-400" />
                                  <span className="text-sm text-gray-600">
                                    Dietary: {guest.dietary_restrictions}
                                  </span>
                                </div>
                              )}
                              {guest.song_request && (
                                <div className="flex items-center gap-2 mt-1">
                                  <Music className="w-4 h-4 text-gray-400" />
                                  <span className="text-sm text-gray-600">
                                    Song: {guest.song_request}
                                  </span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default RSVPManagement