import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { UserPlus, UserMinus, Check } from 'lucide-react'

function RSVPForm({ weddingId }) {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    attending: true,
    additionalGuests: []
  })

  const addGuest = () => {
    setFormData({
      ...formData,
      additionalGuests: [
        ...formData.additionalGuests,
        { firstName: '', lastName: '', dietaryRestrictions: '', songRequest: '' }
      ]
    })
  }

  const removeGuest = (index) => {
    setFormData({
      ...formData,
      additionalGuests: formData.additionalGuests.filter((_, i) => i !== index)
    })
  }

  const updateGuest = (index, field, value) => {
    const updatedGuests = [...formData.additionalGuests]
    updatedGuests[index][field] = value
    setFormData({ ...formData, additionalGuests: updatedGuests })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Create RSVP
      const { data: rsvpData, error: rsvpError } = await supabase
        .from('rsvps')
        .insert([
          {
            wedding_id: weddingId,
            primary_guest_first_name: formData.firstName,
            primary_guest_last_name: formData.lastName,
            email: formData.email,
            phone: formData.phone,
            attending: formData.attending,
            total_guests: formData.attending ? 1 + formData.additionalGuests.length : 0
          }
        ])
        .select()

      if (rsvpError) throw rsvpError

      // Add additional guests if attending
      if (formData.attending && formData.additionalGuests.length > 0) {
        const guestsToInsert = formData.additionalGuests.map(guest => ({
          rsvp_id: rsvpData[0].id,
          first_name: guest.firstName,
          last_name: guest.lastName,
          dietary_restrictions: guest.dietaryRestrictions,
          song_request: guest.songRequest
        }))

        const { error: guestsError } = await supabase
          .from('guests')
          .insert(guestsToInsert)

        if (guestsError) throw guestsError
      }

      setSubmitted(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="card text-center">
        <Check className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="mb-4">Thank You for Your RSVP!</h2>
        <p className="text-gray-600 mb-4">
          We've received your response and can't wait to {formData.attending ? 'celebrate with you' : "celebrate knowing you're with us in spirit"}.
        </p>
        {formData.attending && (
          <p className="text-gray-600">
            Don't forget to check back on the wedding day to upload photos!
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="card">
      <h2 className="text-center mb-6">RSVP</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="form-group">
            <label htmlFor="firstName">First Name *</label>
            <input
              id="firstName"
              type="text"
              required
              value={formData.firstName}
              onChange={(e) => setFormData({...formData, firstName: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Last Name *</label>
            <input
              id="lastName"
              type="text"
              required
              value={formData.lastName}
              onChange={(e) => setFormData({...formData, lastName: e.target.value})}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Will you be attending?</label>
          <div className="flex gap-4">
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="attending"
                className="mr-2 w-auto"
                checked={formData.attending === true}
                onChange={() => setFormData({...formData, attending: true})}
              />
              <span>Yes, I'll be there!</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="attending"
                className="mr-2 w-auto"
                checked={formData.attending === false}
                onChange={() => setFormData({...formData, attending: false, additionalGuests: []})}
              />
              <span>Sorry, can't make it</span>
            </label>
          </div>
        </div>

        {formData.attending && (
          <>
            <div className="border-t pt-6 mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3>Additional Guests</h3>
                <button
                  type="button"
                  onClick={addGuest}
                  className="flex items-center gap-2 text-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  Add Guest
                </button>
              </div>

              {formData.additionalGuests.map((guest, index) => (
                <div key={index} className="border rounded-lg p-4 mb-4 bg-gray-50">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="font-semibold">Guest {index + 1}</h4>
                    <button
                      type="button"
                      onClick={() => removeGuest(index)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <UserMinus className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="form-group">
                      <label>First Name *</label>
                      <input
                        type="text"
                        required
                        value={guest.firstName}
                        onChange={(e) => updateGuest(index, 'firstName', e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label>Last Name *</label>
                      <input
                        type="text"
                        required
                        value={guest.lastName}
                        onChange={(e) => updateGuest(index, 'lastName', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Dietary Restrictions / Allergies</label>
                    <input
                      type="text"
                      placeholder="Vegetarian, nut allergy, etc."
                      value={guest.dietaryRestrictions}
                      onChange={(e) => updateGuest(index, 'dietaryRestrictions', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Song Request</label>
                    <input
                      type="text"
                      placeholder="What song gets you on the dance floor?"
                      value={guest.songRequest}
                      onChange={(e) => updateGuest(index, 'songRequest', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {error && <div className="error mb-4">{error}</div>}

        <button type="submit" disabled={loading} className="w-full">
          {loading ? 'Submitting...' : 'Submit RSVP'}
        </button>
      </form>
    </div>
  )
}

export default RSVPForm