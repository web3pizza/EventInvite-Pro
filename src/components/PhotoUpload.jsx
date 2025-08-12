import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Camera, Upload, Lock, Check } from 'lucide-react'

function PhotoUpload({ wedding }) {
  const [password, setPassword] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [error, setError] = useState('')
  const [uploadedBy, setUploadedBy] = useState('')

  const handlePasswordSubmit = (e) => {
    e.preventDefault()
    if (password === wedding.photo_password) {
      setAuthenticated(true)
      setError('')
    } else {
      setError('Incorrect password. Please try again.')
    }
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    setError('')
    setUploadSuccess(false)

    try {
      // Generate unique file name
      const fileExt = file.name.split('.').pop()
      const fileName = `${wedding.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('wedding-photos')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      // Save photo record to database
      const { error: dbError } = await supabase
        .from('photos')
        .insert([
          {
            wedding_id: wedding.id,
            file_path: fileName,
            uploaded_by: uploadedBy || 'Guest'
          }
        ])

      if (dbError) throw dbError

      setUploadSuccess(true)
      
      // Reset after 3 seconds
      setTimeout(() => {
        setUploadSuccess(false)
        e.target.value = null
      }, 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  if (!authenticated) {
    return (
      <div className="card">
        <div className="text-center mb-6">
          <Lock className="w-16 h-16 text-pink-500 mx-auto mb-4" />
          <h2 className="mb-2">Share Your Photos!</h2>
          <p className="text-gray-600">
            Enter the password provided by the couple to upload photos from the wedding.
          </p>
        </div>
        
        <form onSubmit={handlePasswordSubmit}>
          <div className="form-group">
            <label htmlFor="password">Photo Upload Password</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>
          
          {error && <div className="error mb-4">{error}</div>}
          
          <button type="submit" className="w-full">
            Unlock Photo Upload
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="text-center mb-6">
        <Camera className="w-16 h-16 text-pink-500 mx-auto mb-4" />
        <h2 className="mb-2">Share Your Photos!</h2>
        <p className="text-gray-600">
          Upload your favorite moments from {wedding.couple_names}'s special day.
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="uploadedBy">Your Name (Optional)</label>
        <input
          id="uploadedBy"
          type="text"
          value={uploadedBy}
          onChange={(e) => setUploadedBy(e.target.value)}
          placeholder="Enter your name"
        />
      </div>

      <div className="relative">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          disabled={uploading}
          className="hidden"
          id="photo-upload"
        />
        
        <label
          htmlFor="photo-upload"
          className={`
            flex flex-col items-center justify-center
            border-2 border-dashed border-pink-300
            rounded-lg p-8 cursor-pointer
            hover:border-pink-400 hover:bg-pink-50
            transition-colors
            ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          {uploadSuccess ? (
            <>
              <Check className="w-12 h-12 text-green-500 mb-2" />
              <span className="text-green-600 font-semibold">Photo uploaded successfully!</span>
            </>
          ) : (
            <>
              <Upload className="w-12 h-12 text-pink-400 mb-2" />
              <span className="text-gray-700 font-semibold mb-1">
                {uploading ? 'Uploading...' : 'Click to upload a photo'}
              </span>
              <span className="text-gray-500 text-sm">
                or drag and drop
              </span>
            </>
          )}
        </label>
      </div>

      {error && <div className="error mt-4">{error}</div>}

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          You can upload multiple photos. Each photo will be added to the couple's gallery.
        </p>
      </div>
    </div>
  )
}

export default PhotoUpload