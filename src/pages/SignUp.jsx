import { useState } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Mail, Lock, ArrowLeft, Users, Crown } from 'lucide-react'

function SignUp() {
  const navigate = useNavigate()
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)
  const userType = searchParams.get('type') || 'host' // default to host
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [step, setStep] = useState('email') // 'email' or 'otp'

  const handleSendOTP = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email,
        options: {
          shouldCreateUser: true,
        }
      })

      if (error) throw error

      setSuccess('Check your email for the verification code!')
      setStep('otp')
    } catch (err) {
      setError(err.message || 'Failed to send verification code')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email,
        token: otp,
        type: 'email'
      })

      if (error) throw error

      // Successfully signed up and logged in - redirect based on user type
      if (userType === 'host') {
        navigate('/create')
      } else {
        // For guests, redirect to home or a guest dashboard
        navigate('/')
      }
    } catch (err) {
      setError(err.message || 'Invalid verification code')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setLoading(true)
    setError('')

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email,
        options: {
          shouldCreateUser: true,
        }
      })

      if (error) throw error
      setSuccess('New verification code sent!')
    } catch (err) {
      setError(err.message || 'Failed to resend code')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <Link to="/" className="back-link">
        <ArrowLeft className="w-5 h-5" />
        Back to Home
      </Link>

      <div className="auth-card">
        <div className="auth-header">
          {userType === 'host' ? (
            <Crown className="w-8 h-8 text-pink-500 mx-auto mb-2" />
          ) : (
            <Users className="w-8 h-8 text-pink-500 mx-auto mb-2" />
          )}
          <h1>{userType === 'host' ? 'Host Sign Up' : 'Guest Sign Up'}</h1>
        </div>
        <p className="auth-subtitle">
          {step === 'email' 
            ? userType === 'host' 
              ? 'Create your account to start planning your perfect wedding'
              : 'Create your account to access wedding features'
            : 'Enter the 6-digit code sent to your email'
          }
        </p>

        {step === 'email' ? (
          <form onSubmit={handleSendOTP}>
            <div className="form-group">
              <label htmlFor="email">
                <Mail className="inline w-4 h-4 mr-2" />
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                autoFocus
              />
            </div>

            {error && <div className="error">{error}</div>}
            {success && <div className="success">{success}</div>}

            <button type="submit" disabled={loading} className="w-full">
              {loading ? 'Sending...' : 'Send Verification Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP}>
            <div className="email-display">
              <p>Sending code to: <strong>{email}</strong></p>
              <button 
                type="button" 
                onClick={() => {setStep('email'); setOtp(''); setSuccess('');}}
                className="change-email-btn"
              >
                Change email
              </button>
            </div>

            <div className="form-group">
              <label htmlFor="otp">
                <Lock className="inline w-4 h-4 mr-2" />
                Verification Code
              </label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                pattern="[0-9]{6}"
                maxLength="6"
                required
                autoFocus
                className="otp-input"
              />
            </div>

            {error && <div className="error">{error}</div>}
            {success && <div className="success">{success}</div>}

            <button type="submit" disabled={loading || otp.length !== 6} className="w-full">
              {loading ? 'Verifying...' : 'Verify & Sign Up'}
            </button>

            <div className="resend-section">
              <p>Didn't receive the code?</p>
              <button 
                type="button" 
                onClick={handleResendOTP}
                disabled={loading}
                className="resend-btn"
              >
                Resend Code
              </button>
            </div>
          </form>
        )}

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Login</Link></p>
        </div>
      </div>
    </div>
  )
}

export default SignUp