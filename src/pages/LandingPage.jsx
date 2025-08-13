import { Link, useNavigate } from 'react-router-dom'
import { Calendar, Users, Camera } from 'lucide-react'

function LandingPage() {
  const navigate = useNavigate()

  return (
    <>
      {/* Header with Login buttons */}
      <header className="header">
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <h2>EventInvite Pro</h2>
            </div>
            <div className="header-buttons">
              <Link to="/login?type=guest" className="login-btn secondary">
                Guest Login
              </Link>
              <Link to="/login?type=host" className="login-btn">
                Host Login
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="hero-section">
        <div className="container">
          <h1>Plan Your Perfect Wedding</h1>
          <p>Create a beautiful wedding experience with easy RSVP management and photo sharing</p>
          <div className="hero-buttons">
            <Link to="/signup?type=host" className="hero-cta">
              <button className="signup-btn">Create Wedding</button>
            </Link>
            <Link to="/signup?type=guest" className="hero-cta-secondary">
              <button className="signup-btn secondary">I'm a Guest</button>
            </Link>
          </div>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="container">
        <div className="feature-grid">
          <div className="feature-card">
            <Calendar className="feature-icon" />
            <h3>Easy Planning</h3>
            <p>Set up your wedding details and manage everything in one place</p>
          </div>
          
          <div className="feature-card">
            <Users className="feature-icon" />
            <h3>RSVP Management</h3>
            <p>Let guests RSVP online with dietary preferences and plus-ones</p>
          </div>
          
          <div className="feature-card">
            <Camera className="feature-icon" />
            <h3>Photo Collection</h3>
            <p>Guests can upload photos during your special day</p>
          </div>
        </div>

        {/* Wedding URL Section */}
        <div className="url-section">
          <div className="url-card">
            <h2>Have a Wedding URL?</h2>
            <p>Enter the unique code provided by the couple to access their wedding page</p>
            
            <div className="url-input-group">
              <input
                type="text"
                placeholder="Enter wedding URL code..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.target.value) {
                    navigate(`/wedding/${e.target.value}`)
                  }
                }}
              />
              <button
                onClick={(e) => {
                  const input = e.target.parentElement.querySelector('input')
                  if (input.value) {
                    navigate(`/wedding/${input.value}`)
                  }
                }}
              >
                Go to Wedding
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default LandingPage