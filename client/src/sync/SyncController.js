

const players = new Map()
let lastTarget = null

function parseProgramDateFromPlaylist(text) {
  
  const lines = text.split(/\r?\n/).reverse()
  for (const line of lines) {
    if (line.startsWith('#EXT-X-PROGRAM-DATE-TIME:')) {
      const iso = line.split(':')[1]
      const dt = new Date(iso)
      if (!isNaN(dt.getTime())) return dt.getTime()
    }
  }
  return null
}

async function fetchPlaylist(url) {
  // Add cache buster
  const resp = await fetch(url + '?_=' + Date.now(), { cache: 'no-store' })
  if (!resp.ok) throw new Error('Playlist fetch failed')
  return await resp.text()
}

async function computeTarget(url) {
  const txt = await fetchPlaylist(url)
  const ms = parseProgramDateFromPlaylist(txt)
  if (!ms) throw new Error('No program date found')
  const now = Date.now()
  const safetyMs = 2500 // safety margin to ensure segments are present
  const targetSeconds = (now - ms - safetyMs) / 1000.0
  lastTarget = targetSeconds
  return targetSeconds
}

function getBufferedRange(video) {
  const buf = video.buffered
  if (!buf || buf.length === 0) return null
  return { start: buf.start(0), end: buf.end(buf.length - 1) }
}

async function syncToWallClock(playlistUrl) {
  const target = await computeTarget(playlistUrl)
  // Seek all players to target
  players.forEach(({ getVideo }, id) => {
    const video = getVideo()
    if (!video) return
    try {
      const buff = getBufferedRange(video)
      // If target within buffered range, seek
      if (buff && target >= buff.start && target <= buff.end) {
        video.currentTime = target
      } else {
        // try to set currentTime anyway (browser will clamp)
        video.currentTime = Math.max(0, target)
      }
      // Ensure playing
      const p = video.play()
      if (p && p.catch) p.catch(()=>{})
    } catch (err) {
      console.warn('Seek error', err)
    }
  })
  return target
}

export default {
  init() {
    // nothing for minimal
  },
  registerPlayer(id, obj) {
    players.set(id, obj)
  },
  unregisterPlayer(id) {
    players.delete(id)
  },
  async syncToWallClock(playlistUrl) {
    return syncToWallClock(playlistUrl)
  },
  seekNow(id) {
    const entry = players.get(id)
    if (!entry) return
    const video = entry.getVideo()
    if (!video) return
    if (lastTarget !== null) {
      try { video.currentTime = lastTarget } catch (e) {}
      video.play && video.play().catch(()=>{})
    }
  },
  playAll() {
    players.forEach(({ getVideo }) => {
      try { getVideo().play().catch(()=>{}) } catch (e) {}
    })
  },
  pauseAll() {
    players.forEach(({ getVideo }) => { try { getVideo().pause() } catch (e) {} })
  }
}
