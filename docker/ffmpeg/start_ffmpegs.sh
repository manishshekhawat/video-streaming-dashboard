#!/bin/bash

RTSP_URL="rtsp://13.60.76.79:8554/live"
OUTPUT_DIR="/var/www/hls"

echo "Starting 6 FFmpeg workers to generate HLS streams..."

for i in 1 2 3 4 5 6; do
    echo "Starting stream $i ..."

    ffmpeg -rtsp_transport tcp -i "$RTSP_URL" \
        -c:v libx264 -preset veryfast -g 50 -sc_threshold 0 \
        -c:a aac -ar 44100 -ac 2 \
        -f hls \
        -hls_time 2 \
        -hls_list_size 5 \
        -hls_flags delete_segments+append_list+program_date_time \
        -hls_segment_filename "$OUTPUT_DIR/stream${i}_%05d.ts" \
        "$OUTPUT_DIR/stream${i}.m3u8" \
        > /var/www/hls/ffmpeg_stream${i}.log 2>&1 &

done

echo "All 6 FFmpeg streams started."
wait
