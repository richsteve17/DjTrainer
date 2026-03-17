// Spotify Web API integration using PKCE auth flow (no client secret needed)

const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || ''
const REDIRECT_URI = import.meta.env.VITE_SPOTIFY_REDIRECT_URI || window.location.origin + '/callback'
const SCOPES = 'user-read-private user-library-read playlist-read-private user-top-read'

// PKCE helpers
function generateRandomString(length) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const array = new Uint8Array(length)
  crypto.getRandomValues(array)
  return Array.from(array, b => chars[b % chars.length]).join('')
}

async function generateCodeChallenge(verifier) {
  const encoder = new TextEncoder()
  const data = encoder.encode(verifier)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

// Auth
export async function redirectToSpotifyAuth() {
  if (!CLIENT_ID) {
    throw new Error('Set VITE_SPOTIFY_CLIENT_ID in your .env file')
  }
  const verifier = generateRandomString(128)
  const challenge = await generateCodeChallenge(verifier)

  localStorage.setItem('spotify_verifier', verifier)

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: SCOPES,
    code_challenge_method: 'S256',
    code_challenge: challenge,
  })

  window.location.href = `https://accounts.spotify.com/authorize?${params}`
}

export async function handleSpotifyCallback(code) {
  const verifier = localStorage.getItem('spotify_verifier')
  if (!verifier) throw new Error('No PKCE verifier found')

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: verifier,
    }),
  })

  const data = await res.json()
  if (data.error) throw new Error(data.error_description || data.error)

  localStorage.setItem('spotify_token', data.access_token)
  localStorage.setItem('spotify_refresh', data.refresh_token)
  localStorage.setItem('spotify_expires', String(Date.now() + data.expires_in * 1000))
  localStorage.removeItem('spotify_verifier')

  return data.access_token
}

async function refreshToken() {
  const refresh = localStorage.getItem('spotify_refresh')
  if (!refresh) return null

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'refresh_token',
      refresh_token: refresh,
    }),
  })

  const data = await res.json()
  if (data.error) {
    logout()
    return null
  }

  localStorage.setItem('spotify_token', data.access_token)
  if (data.refresh_token) localStorage.setItem('spotify_refresh', data.refresh_token)
  localStorage.setItem('spotify_expires', String(Date.now() + data.expires_in * 1000))

  return data.access_token
}

export function getToken() {
  const token = localStorage.getItem('spotify_token')
  const expires = Number(localStorage.getItem('spotify_expires') || 0)
  if (!token) return null
  if (Date.now() > expires) return null // expired, need refresh
  return token
}

async function getValidToken() {
  let token = getToken()
  if (token) return token
  token = await refreshToken()
  return token
}

export function isLoggedIn() {
  return !!localStorage.getItem('spotify_token')
}

export function logout() {
  localStorage.removeItem('spotify_token')
  localStorage.removeItem('spotify_refresh')
  localStorage.removeItem('spotify_expires')
  localStorage.removeItem('spotify_verifier')
}

export function isConfigured() {
  return !!CLIENT_ID
}

// API calls
async function spotifyFetch(endpoint) {
  const token = await getValidToken()
  if (!token) throw new Error('Not authenticated')

  const res = await fetch(`https://api.spotify.com/v1${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (res.status === 401) {
    // Token expired mid-request
    const newToken = await refreshToken()
    if (!newToken) throw new Error('Session expired')
    const retry = await fetch(`https://api.spotify.com/v1${endpoint}`, {
      headers: { Authorization: `Bearer ${newToken}` },
    })
    return retry.json()
  }

  return res.json()
}

export async function searchTracks(query, limit = 20) {
  const params = new URLSearchParams({ q: query, type: 'track', limit: String(limit) })
  return spotifyFetch(`/search?${params}`)
}

export async function getUserPlaylists(limit = 50) {
  return spotifyFetch(`/me/playlists?limit=${limit}`)
}

export async function getPlaylistTracks(playlistId, limit = 50) {
  return spotifyFetch(`/playlists/${playlistId}/tracks?limit=${limit}`)
}

export async function getUserTopTracks(limit = 20) {
  return spotifyFetch(`/me/top/tracks?limit=${limit}&time_range=short_term`)
}

export async function getTrackFeatures(trackId) {
  return spotifyFetch(`/audio-features/${trackId}`)
}

export async function getMultipleTrackFeatures(trackIds) {
  const ids = trackIds.join(',')
  return spotifyFetch(`/audio-features?ids=${ids}`)
}

// Helper to extract useful DJ info from a track + features
export function formatTrackForDJ(track, features) {
  return {
    id: track.id,
    name: track.name,
    artist: track.artists.map(a => a.name).join(', '),
    album: track.album?.name,
    albumArt: track.album?.images?.[0]?.url,
    albumArtSmall: track.album?.images?.[2]?.url || track.album?.images?.[0]?.url,
    duration: track.duration_ms,
    previewUrl: track.preview_url,
    bpm: features?.tempo ? Math.round(features.tempo) : null,
    key: features?.key != null ? keyNumberToName(features.key, features.mode) : null,
    energy: features?.energy,
    danceability: features?.danceability,
    camelotKey: features?.key != null ? toCamelot(features.key, features.mode) : null,
  }
}

// Key number to name
const KEY_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
function keyNumberToName(key, mode) {
  if (key < 0 || key > 11) return '?'
  return KEY_NAMES[key] + (mode === 0 ? 'm' : '')
}

// Camelot wheel mapping
const CAMELOT_MAJOR = ['8B', '3B', '10B', '5B', '12B', '7B', '2B', '9B', '4B', '11B', '6B', '1B']
const CAMELOT_MINOR = ['5A', '12A', '7A', '2A', '9A', '4A', '11A', '6A', '1A', '8A', '3A', '10A']
function toCamelot(key, mode) {
  if (key < 0 || key > 11) return '?'
  return mode === 1 ? CAMELOT_MAJOR[key] : CAMELOT_MINOR[key]
}
