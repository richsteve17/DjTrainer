import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { handleSpotifyCallback } from '../lib/spotify'

export default function Callback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState(null)

  useEffect(() => {
    const code = searchParams.get('code')
    const err = searchParams.get('error')

    if (err) {
      setError(err)
      return
    }

    if (code) {
      handleSpotifyCallback(code)
        .then(() => navigate('/learn'))
        .catch(e => setError(e.message))
    }
  }, [searchParams, navigate])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dj-bg">
        <div className="text-center p-6">
          <div className="text-2xl mb-3">⚠️</div>
          <p className="text-red-400 mb-4">{error}</p>
          <button onClick={() => navigate('/')} className="text-dj-neon underline text-sm">
            Go back home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dj-bg">
      <div className="text-center">
        <div className="text-2xl mb-3">🎵</div>
        <p className="text-dj-muted">Connecting to Spotify...</p>
      </div>
    </div>
  )
}
