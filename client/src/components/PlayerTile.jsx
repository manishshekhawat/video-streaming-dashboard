import React, { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import SyncController from '../sync/SyncController'

export default function PlayerTile({ streamUrl, tileId }) {
  const videoRef = useRef(null)
  const [status, setStatus] = useState('idle')
  const hlsRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (Hls.isSupported()) {
      const hls = new Hls({ liveDurationInfinity: true, maxBufferLength: 30 })
      hlsRef.current = hls
      hls.attachMedia(video)
      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        hls.loadSource(streamUrl)
        setStatus('attached')
      })
      hls.on(Hls.Events.ERROR, (event, data) => {
        console.error('HLS error', event, data)
      })
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = streamUrl
    }

    // Register with SyncController
    SyncController.registerPlayer(tileId, {
      getVideo: () => videoRef.current,
      getStatus: () => status
    })

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy()
      }
      SyncController.unregisterPlayer(tileId)
    }
  }, [streamUrl])

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div>Stream {tileId}</div>
        <div style={{ fontSize: 12, color: '#9aa7bf' }}>{status}</div>
      </div>
      <div className="video-wrap">
        <video ref={videoRef} playsInline controls muted />
      </div>
      <div className="controls">
        <button onClick={() => videoRef.current && videoRef.current.play()}>Play</button>
        <button onClick={() => videoRef.current && videoRef.current.pause()}>Pause</button>
        <button onClick={() => SyncController.seekNow(tileId)}>Seek Live</button>
      </div>
    </div>
  )
}
