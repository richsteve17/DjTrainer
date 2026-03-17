import { useState, useEffect } from 'react'
import {
  isConfigured, isLoggedIn, redirectToSpotifyAuth, logout,
  searchTracks, getUserPlaylists, getPlaylistTracks, getUserTopTracks,
  getMultipleTrackFeatures, formatTrackForDJ,
} from '../lib/spotify'

function TrackRow({ track, onSelect, selected }) {
  return (
    <button
      onClick={() => onSelect(track)}
      className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-left transition-colors ${
        selected ? 'bg-violet-950 border border-purple-500' : 'hover:bg-gray-800 border border-transparent'
      }`}
    >
      {track.albumArtSmall ? (
        <img src={track.albumArtSmall} alt="" className="w-10 h-10 rounded flex-shrink-0" />
      ) : (
        <div className="w-10 h-10 rounded bg-gray-700 flex-shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <div className="text-sm text-white font-semibold truncate">{track.name}</div>
        <div className="text-xs text-gray-400 truncate">{track.artist}</div>
      </div>
      <div className="text-right flex-shrink-0">
        {track.bpm && <div className="text-xs text-blue-400 font-mono">{track.bpm} BPM</div>}
        {track.camelotKey && <div className="text-xs text-green-400">{track.camelotKey}</div>}
      </div>
    </button>
  )
}

export default function SpotifyBrowser({ onLoadTrack, deckLabel }) {
  const [tab, setTab] = useState('search')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [playlists, setPlaylists] = useState([])
  const [selectedPlaylist, setSelectedPlaylist] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const configured = isConfigured()
  const loggedIn = isLoggedIn()

  // Load playlists on mount
  useEffect(() => {
    if (loggedIn && tab === 'playlists' && playlists.length === 0) {
      loadPlaylists()
    }
  }, [tab, loggedIn])

  async function handleSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    try {
      const data = await searchTracks(query)
      const tracks = data.tracks?.items || []
      const ids = tracks.map(t => t.id)
      const features = ids.length > 0 ? await getMultipleTrackFeatures(ids) : { audio_features: [] }
      const formatted = tracks.map((t, i) => formatTrackForDJ(t, features.audio_features?.[i]))
      setResults(formatted)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadPlaylists() {
    setLoading(true)
    try {
      const data = await getUserPlaylists()
      setPlaylists(data.items || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadPlaylistTracks(playlist) {
    setSelectedPlaylist(playlist)
    setLoading(true)
    setError(null)
    try {
      const data = await getPlaylistTracks(playlist.id)
      const tracks = (data.items || []).map(i => i.track).filter(Boolean)
      const ids = tracks.map(t => t.id)
      const features = ids.length > 0 ? await getMultipleTrackFeatures(ids.slice(0, 50)) : { audio_features: [] }
      const formatted = tracks.slice(0, 50).map((t, i) => formatTrackForDJ(t, features.audio_features?.[i]))
      setResults(formatted)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadTopTracks() {
    setLoading(true)
    setError(null)
    try {
      const data = await getUserTopTracks()
      const tracks = data.items || []
      const ids = tracks.map(t => t.id)
      const features = ids.length > 0 ? await getMultipleTrackFeatures(ids) : { audio_features: [] }
      const formatted = tracks.map((t, i) => formatTrackForDJ(t, features.audio_features?.[i]))
      setResults(formatted)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!configured) {
    return (
      <div className="p-5 text-center">
        <div className="text-2xl mb-3">🎵</div>
        <h3 className="text-white font-bold mb-2">Connect Spotify</h3>
        <p className="text-sm text-gray-400 mb-4 leading-relaxed">
          Add your Spotify Client ID to load real tracks with BPM, key, and energy data.
        </p>
        <div className="rounded-lg bg-gray-900 p-3 text-left mb-3">
          <p className="text-xs text-gray-500 mb-1">Create a <code>.env</code> file in the project root:</p>
          <code className="text-xs text-green-400 block">VITE_SPOTIFY_CLIENT_ID=your_client_id_here</code>
        </div>
        <p className="text-xs text-gray-500">
          Get one at developer.spotify.com/dashboard
        </p>
      </div>
    )
  }

  if (!loggedIn) {
    return (
      <div className="p-5 text-center">
        <div className="text-2xl mb-3">🎵</div>
        <h3 className="text-white font-bold mb-2">Connect Your Spotify</h3>
        <p className="text-sm text-gray-400 mb-4">
          Browse your library and load real tracks with BPM &amp; key data.
        </p>
        <button
          onClick={() => redirectToSpotifyAuth()}
          className="px-6 py-2.5 rounded-full font-bold text-sm text-white"
          style={{ background: '#1DB954' }}
        >
          Log in with Spotify
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-800">
        <span className="text-xs font-bold text-green-400">
          🎵 Load to {deckLabel || 'Deck'}
        </span>
        <button onClick={logout} className="text-xs text-gray-500 hover:text-red-400">
          Disconnect
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800">
        {[
          ['search', 'Search'],
          ['playlists', 'Playlists'],
          ['top', 'Top Tracks'],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => {
              setTab(id)
              if (id === 'top') loadTopTracks()
            }}
            className={`flex-1 py-2 text-xs font-semibold transition-colors ${
              tab === id ? 'text-green-400 border-b-2 border-green-400' : 'text-gray-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Search bar */}
      {tab === 'search' && (
        <form onSubmit={handleSearch} className="flex gap-2 p-2">
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search tracks..."
            className="flex-1 bg-gray-800 text-white text-sm rounded-lg px-3 py-2 border border-gray-700 focus:border-green-500 outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-3 py-2 rounded-lg text-sm font-semibold text-white"
            style={{ background: '#1DB954' }}
          >
            {loading ? '...' : 'Go'}
          </button>
        </form>
      )}

      {/* Playlist selector */}
      {tab === 'playlists' && !selectedPlaylist && (
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {playlists.map(pl => (
            <button
              key={pl.id}
              onClick={() => loadPlaylistTracks(pl)}
              className="w-full flex items-center gap-3 p-2 rounded-lg text-left hover:bg-gray-800"
            >
              {pl.images?.[0] ? (
                <img src={pl.images[0].url} alt="" className="w-10 h-10 rounded flex-shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded bg-gray-700 flex-shrink-0 flex items-center justify-center text-gray-500">🎵</div>
              )}
              <div className="flex-1 min-w-0">
                <div className="text-sm text-white truncate">{pl.name}</div>
                <div className="text-xs text-gray-500">{pl.tracks?.total} tracks</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Back button for playlist view */}
      {tab === 'playlists' && selectedPlaylist && (
        <button
          onClick={() => { setSelectedPlaylist(null); setResults([]) }}
          className="text-xs text-gray-400 hover:text-white px-3 py-1.5 text-left"
        >
          ← {selectedPlaylist.name}
        </button>
      )}

      {/* Error */}
      {error && (
        <div className="mx-2 mt-1 p-2 rounded-lg bg-red-950 border border-red-800 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Results */}
      {(tab !== 'playlists' || selectedPlaylist) && (
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {loading && (
            <div className="text-center py-8 text-gray-500 text-sm">Loading...</div>
          )}
          {!loading && results.length === 0 && tab === 'search' && (
            <div className="text-center py-8 text-gray-600 text-sm">Search for tracks to get started</div>
          )}
          {results.map(track => (
            <TrackRow
              key={track.id}
              track={track}
              onSelect={onLoadTrack}
            />
          ))}
        </div>
      )}
    </div>
  )
}
