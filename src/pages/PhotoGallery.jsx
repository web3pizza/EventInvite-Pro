import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Download, Lock, Image, X } from 'lucide-react'

function PhotoGallery() {
  const { uniqueUrl } = useParams()
  const [wedding, setWedding] = useState(null)
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [downloading, setDownloading] = useState(false)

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
    } catch (err) {
      console.error('Error fetching wedding:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchPhotos = async () => {
    try {
      const { data, error } = await supabase
        .from('photos')
        .select('*')
        .eq('wedding_id', wedding.id)
        .order('uploaded_at', { ascending: false })

      if (error) throw error

      // Get public URLs for all photos
      const photosWithUrls = await Promise.all(
        data.map(async (photo) => {
          const { data: urlData } = supabase.storage
            .from('wedding-photos')
            .getPublicUrl(photo.file_path)
          
          return {
            ...photo,
            url: urlData.publicUrl
          }
        })
      )

      setPhotos(photosWithUrls)
    } catch (err) {
      console.error('Error fetching photos:', err)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (password === wedding.photo_password) {
      setAuthenticated(true)
      setError('')
      await fetchPhotos()
    } else {
      setError('Incorrect password. Please try again.')
    }
  }

  const downloadPhoto = async (photo) => {
    try {
      const response = await fetch(photo.url)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `wedding-photo-${photo.id}.jpg`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      console.error('Error downloading photo:', err)
    }
  }

  const downloadAllPhotos = async () => {
    setDownloading(true)
    try {
      for (const photo of photos) {
        await downloadPhoto(photo)
        // Add small delay between downloads
        await new Promise(resolve => setTimeout(resolve, 500))
      }
    } catch (err) {
      console.error('Error downloading photos:', err)
    } finally {
      setDownloading(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-12 text-center">
        <p className="text-gray-600">Loading gallery...</p>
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

  if (!authenticated) {
    return (
      <div className="container py-12">
        <div className="max-w-md mx-auto">
          <div className="card">
            <div className="text-center mb-6">
              <Lock className="w-16 h-16 text-pink-500 mx-auto mb-4" />
              <h2 className="mb-2">Photo Gallery Access</h2>
              <p className="text-gray-600">
                Enter the photo password to view and download all wedding photos.
              </p>
            </div>
            
            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label htmlFor="password">Photo Password</label>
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
                Access Gallery
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-12">
      <div className="text-center mb-8">
        <h1 className="mb-4">{wedding.couple_names}</h1>
        <p className="text-xl text-gray-600 mb-6">Wedding Photo Gallery</p>
        
        {photos.length > 0 && (
          <div className="flex justify-center gap-4">
            <p className="text-gray-600">
              {photos.length} photo{photos.length !== 1 ? 's' : ''} uploaded
            </p>
            <button
              onClick={downloadAllPhotos}
              disabled={downloading}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {downloading ? 'Downloading...' : 'Download All'}
            </button>
          </div>
        )}
      </div>

      {photos.length === 0 ? (
        <div className="card text-center max-w-2xl mx-auto">
          <Image className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="mb-2">No Photos Yet</h3>
          <p className="text-gray-600">
            Photos will appear here once guests start uploading them.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="relative group cursor-pointer overflow-hidden rounded-lg"
              onClick={() => setSelectedPhoto(photo)}
            >
              <img
                src={photo.url}
                alt="Wedding photo"
                className="w-full h-48 object-cover transition-transform group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity flex items-center justify-center">
                <Download
                  className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation()
                    downloadPhoto(photo)
                  }}
                />
              </div>
              {photo.uploaded_by && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                  <p className="text-white text-sm truncate">
                    By: {photo.uploaded_by}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-gray-300"
            onClick={() => setSelectedPhoto(null)}
          >
            <X className="w-8 h-8" />
          </button>
          
          <img
            src={selectedPhoto.url}
            alt="Wedding photo"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          
          <button
            className="absolute bottom-4 right-4 flex items-center gap-2 bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-100"
            onClick={(e) => {
              e.stopPropagation()
              downloadPhoto(selectedPhoto)
            }}
          >
            <Download className="w-5 h-5" />
            Download
          </button>
        </div>
      )}
    </div>
  )
}

export default PhotoGallery