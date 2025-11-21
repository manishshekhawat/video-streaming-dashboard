# Video Streaming Dashboard (Minimal) — RTSP -> 6 HLS streams + React dashboard

## Summary
This minimal project converts the RTSP source `rtsp://13.60.76.79:8554/live` into 6 HLS streams using FFmpeg (each stream is a separate `.m3u8`) and serves the HLS files using nginx. The React frontend plays the 6 streams in a responsive grid and uses playlist `EXT-X-PROGRAM-DATE-TIME` timestamps to synchronize players.

## Folder structure
See the repository tree in the instructions. Important folders:
- `docker/` — nginx config, ffmpeg start script
- `client/` — React/Vite app

## Prerequisites
- Docker Desktop installed and running (Windows/Mac)
- Node 18+ and npm (for running the React client)
- Internet access to `rtsp://13.60.76.79:8554/live` (the RTSP must be reachable)

## How to run (recommended order)
1. Start Docker Desktop.
2. From the project root:
   ```bash
   cd video-streaming-dashboard/docker
   docker compose up --build
