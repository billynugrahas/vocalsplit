# YouTube Vocal Extraction Feature Design

**Date:** 2025-02-02
**Status:** Design Approved
**Author:** Claude Code + User Collaboration

## Overview

Add a new API endpoint `/separate-vocals/youtube` that accepts a YouTube URL, downloads the audio, converts it to MP3, separates the vocals using Spleeter, and returns the vocal MP3 as a direct download.

### Endpoint Specification

```
POST /separate-vocals/youtube
Content-Type: application/json

Request Body:
{
  "url": "https://youtu.be/Fp8msa5uYsc?si=ukAjzpsFYaw0_hGq"
}

Response:
- Status 200: audio/mpeg (vocal MP3 file)
- Status 400: Invalid URL or video too long
- Status 500: Processing error
```

### Key Constraints
- Maximum video duration: 10 minutes
- Supported: All YouTube URLs (watch, short, youtu.be)
- Processing: Synchronous (same as current endpoint)
- Output format: MP3 vocals only

## Architecture & Components

### New Components

1. **`app/youtube_downloader.py`** (new module)
   - Uses `yt-dlp` to download YouTube audio
   - Validates video duration before downloading
   - Converts directly to MP3 during download (efficient)
   - Returns path to temporary MP3 file
   - Handles yt-dlp errors and updates

2. **New endpoint in `app/main.py`**
   - `/separate-vocals/youtube` - POST endpoint
   - Accepts JSON with `url` field
   - Validates YouTube URL format
   - Calls `youtube_downloader.py` to get MP3
   - Reuses existing `separate_vocals()` function
   - Returns same FileResponse format as current endpoint

### Integration Flow

```
YouTube URL → Validate URL → Check duration → Download as MP3 →
Call separate_vocals() → Return FileResponse → Cleanup
```

### Dependencies

**New:**
- `yt-dlp` - YouTube download library

**Existing:**
- `ffmpeg` - Used by Spleeter, can reuse for conversion

### File Changes
- `app/youtube_downloader.py` - new file
- `app/main.py` - add new endpoint (+ imports)
- `requirements.txt` - add yt-dlp
- `Dockerfile` - ensure yt-dlp installed

## Data Flow & Processing

### Request Processing Steps

1. **URL Validation** (0.1s)
   - Parse YouTube URL using regex
   - Extract video ID
   - Validate format (watch, short, youtu.be)
   - Return 400 if invalid

2. **Duration Check** (2-5s)
   - Use yt-dlp to get video metadata
   - Check duration ≤ 10 minutes
   - Return 400 with helpful message if too long
   - No download yet - lightweight operation

3. **Download & Convert** (30-60s for 10min video)
   - yt-dlp downloads audio directly as MP3
   - Saves to temp file: `UPLOAD_DIR/{job_id}_youtube.mp3`
   - Progress tracking via yt-dlp hooks (optional enhancement)
   - Return 500 if download fails

4. **Vocal Separation** (30-120s depending on length)
   - Call existing `separate_vocals()` function
   - Uses same Spleeter 2stems model
   - Output: `OUTPUT_DIR/{job_id}/vocals.mp3`
   - Same cleanup pattern as current endpoint

5. **Response** (instant)
   - FileResponse with vocal MP3
   - Background cleanup of temp files
   - Filename: `vocals_{video_title}.mp3`

### Expected Performance
- 3-minute video: ~60-90 seconds total
- 10-minute video: ~3-5 minutes total
- First request: +30 seconds (TensorFlow loading)

## Error Handling & Edge Cases

### Input Validation Errors (400)

1. **Invalid URL format**
   - Missing URL field
   - Not a YouTube URL
   - Malformed URL
   - Response: `{"detail": "Invalid YouTube URL format"}`

2. **Video too long**
   - Duration > 10 minutes
   - Response: `{"detail": "Video too long: 15:30 (maximum: 10 minutes). Please use a shorter video."}`

3. **Video unavailable**
   - Private video, deleted, region-locked
   - Response: `{"detail": "Video unavailable: [reason from yt-dlp]"}`

4. **Age-restricted or premium content**
   - Cannot be accessed
   - Response: `{"detail": "Cannot access video: age-restricted or premium content"}`

### Processing Errors (500)

1. **Download failure**
   - Network issues, yt-dlp errors
   - Response: `{"detail": "Error downloading video: [specific error]"}`

2. **Conversion failure**
   - FFmpeg errors, corrupt audio
   - Response: `{"detail": "Error converting audio: [specific error]"}`

3. **Separation failure**
   - Reuses existing error handling from current endpoint
   - Response: `{"detail": "Error processing audio: [specific error]}"`

### Cleanup on Error
- Always cleanup downloaded MP3
- Always cleanup Spleeter output directory
- Same pattern as existing endpoint

### Edge Cases Handled
- YouTube Shorts (vertical video)
- Live streams (rejected - not downloadable)
- Playlists (rejected - must be single video)
- Age-gated content (rejected with clear message)

## Implementation Details

### Pydantic Model

```python
from pydantic import BaseModel

class YoutubeRequest(BaseModel):
    url: str

    class Config:
        json_schema_extra = {
            "example": {
                "url": "https://youtu.be/Fp8msa5uYsc?si=ukAjzpsFYaw0_hGq"
            }
        }
```

### YouTube Downloader Module Structure

```python
# app/youtube_downloader.py

import re
from pathlib import Path

def is_valid_youtube_url(url: str) -> bool:
    """Validate YouTube URL format"""
    pass

def get_video_duration(url: str) -> int:
    """Get video duration in seconds"""
    pass

def download_audio_as_mp3(url: str, output_path: str) -> str:
    """Download audio and convert to MP3"""
    pass
```

### Configuration Updates

```python
# Add to app/main.py configuration
MAX_VIDEO_DURATION_MINUTES = int(os.getenv("MAX_VIDEO_DURATION_MINUTES", "10"))
```

### Example Usage

```bash
curl -X POST http://localhost:5555/separate-vocals/youtube \
  -H "Content-Type: application/json" \
  -d '{"url": "https://youtu.be/Fp8msa5uYsc?si=ukAjzpsFYaw0_hGq"}' \
  -o vocals.mp3
```

```javascript
// JavaScript/React example
const response = await fetch('http://localhost:5555/separate-vocals/youtube', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ url: 'https://youtu.be/Fp8msa5uYsc?si=ukAjzpsFYaw0_hGq' })
});

const blob = await response.blob();
// Handle download...
```

## Security Considerations

1. **URL validation** - Prevent SSRF attacks
   - Only allow youtube.com and youtu.be domains
   - Reject private IPs, internal URLs

2. **Resource limits**
   - Duration limit prevents abuse
   - Max file size still applies (after download)
   - Consider rate limiting for production

3. **File cleanup**
   - Same pattern as existing endpoint
   - Background task to remove temp files

## Testing Strategy

### Unit Tests (pytest)

1. **`test_youtube_downloader.py`**
   - Test URL validation (valid/invalid formats)
   - Test duration checking (under/over limit)
   - Test download success/failure
   - Mock yt-dlp responses

2. **`test_main.py` - new endpoint tests**
   - Test valid YouTube URL returns MP3
   - Test invalid URL returns 400
   - Test too-long video returns 400
   - Test unavailable video returns 400

### Integration Tests

1. **Small video test** (~30 seconds)
   - Real YouTube URL
   - Verify download → separate → response
   - Check returned file is valid MP3
   - Verify vocals are separated

2. **Edge case tests**
   - YouTube Shorts URL
   - youtu.be short URL
   - Private video (expect 400)
   - 11-minute video (expect 400)

### Manual Testing Checklist

- [ ] 1-minute video → success
- [ ] 10-minute video → success
- [ ] 11-minute video → rejected
- [ ] Invalid URL → rejected
- [ ] Deleted video → rejected
- [ ] YouTube Short → success
- [ ] Concurrent requests → no interference

### Performance Testing
- Test max duration (10 min) - measure actual time
- Test concurrent requests (2-3 simultaneous)
- Monitor memory usage during processing

## Future Enhancements (NOT for MVP)

- Batch playlist processing
- Progress websocket for long videos
- Quality/bitrate selection
- Cache previously processed videos
- Async job queue for very long videos

## OpenAPI Documentation

The endpoint will include comprehensive OpenAPI docs:

```python
@app.post(
    "/separate-vocals/youtube",
    tags=["audio"],
    summary="Extract vocals from YouTube video",
    description="""Upload a YouTube URL and receive only the vocal track.

**Processing Details:**

* Downloads audio from YouTube
* Converts to MP3 format
* Uses Spleeter's `2stems` model (vocals + accompaniment)
* Returns the vocal track as an MP3 file
* Processing time varies by video length

**Limits:**

* Maximum video length: 10 minutes
* Supported formats: All YouTube URLs (watch, shorts, youtu.be)
* Processing time: ~2-5 minutes for a 10-minute video

**Error Cases:**

* `400` - Invalid YouTube URL format
* `400` - Video too long (>10 minutes)
* `400` - Video unavailable or restricted
* `500` - Download or processing failed
"""
)
```

## Deployment Notes

### Environment Variables

Add to `.env` or `docker-compose.yml`:
```bash
MAX_VIDEO_DURATION_MINUTES=10
```

### Dockerfile Updates

Ensure yt-dlp is installed:
```dockerfile
RUN pip install yt-dlp
```

### docker-compose Updates

No changes needed - will inherit from Dockerfile

## Success Criteria

- [ ] Endpoint accepts YouTube URL and returns vocal MP3
- [ ] Duration validation works (rejects >10min)
- [ ] URL validation works (accepts all YouTube formats)
- [ ] Error handling covers all edge cases
- [ ] File cleanup works on success and failure
- [ ] Integration tests pass
- [ ] Manual testing completes successfully
- [ ] OpenAPI documentation is complete
