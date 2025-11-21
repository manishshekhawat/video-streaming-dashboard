import React, { useEffect, useState } from 'react'
import PlayerTile from './components/PlayerTile'
import SyncController from './sync/SyncController'

const HLS_BASE = (import.meta.env.VITE_HLS_BASE || 'http://localhost:8080/hls').replace(/\/$/, '')

export default function App() {
  const streamCount = 6
  const urls = Array.from({ length: streamCount }, (_, i) => `${HLS_BASE}/stream${i+1}.m3u8`)
  const [syncStatus, setSyncStatus] = useState('idle')

  useEffect(() => {
    SyncController.init()
    const interval = setInterval(async () => {
      setSyncStatus('syncing')
      try {
        await SyncController.syncToWallClock(urls[0])
        setSyncStatus('ok')
      } catch (err) {
        console.error('Sync error', err)
        setSyncStatus('error')
      }
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div>
      <div className="header">
        <h1>Video Streaming Dashboard — Minimal</h1>
        <div>
          <button className="small" onClick={() => SyncController.playAll()}>Play All</button>
          <button className="small" onClick={() => SyncController.pauseAll()}>Pause All</button>
          <span className="status">Sync: {syncStatus}</span>
        </div>
      </div>

      <div className="grid">
        {urls.map((u, idx) => (
          <div className="tile" key={u}>
            <PlayerTile streamUrl={u} tileId={idx+1} />
          </div>
        ))}
      </div>
    </div>
  )
}
