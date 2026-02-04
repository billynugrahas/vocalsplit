# YouTube Audio Download Endpoint Design

**Date:** 2025-02-04
**Status:** Design Approved
**Author:** Claude Code + User Collaboration

## Overview

Add a new API endpoint `/download-youtube-audio` that downloads audio from a YouTube URL and returns it as an MP3 file. This is the first step in a two-step workflow for extracting vocals from YouTube videos.

### Two-Step Workflow

1. **Download:** `POST /download-youtube-audio` - YouTube URL → MP3 file
2. **Extract:** `POST /separate-vocals` - MP3 file → Vocals MP3 (existing endpoint)

### Endpoint Specification

```
POST /download-youtube-audio
Content-Type: application/json

Request Body:
{
  "url": "https://www.youtube.com/watch?v=..."
}

Response Success (200):
- Content-Type: audio/mpeg
- Body: MP3 file download
- Header: Content-Disposition: attachment; filename="<video_title>.mp3"

Response Errors:
- 400: Invalid YouTube URL format
- 500: Download or conversion failed
```

### Key Characteristics
- No duration or file size limits (keep it simple)
- Supports all YouTube URL formats (watch, shorts, youtu.be)
- Synchronous processing
- Returns MP3 file directly
- Background cleanup of temporary files

## Architecture & Components

### New Components

1. **`app/youtube_downloader.py`** (new module)
   - `is_valid_youtube_url()` - Basic regex validation for YouTube URLs
   - `download_audio()` - Downloads and converts YouTube audio to MP3 using yt-dlp
   - Returns path to temporary MP3 file
   - Handles yt-dlp errors

2. **New endpoint in `app/main.py`**
   - POST `/download-youtube-audio`
   - Accepts JSON with Pydantic model `YoutubeUrl(url: str)`
   - Validates YouTube URL format
   - Calls `youtube_downloader.py` to get MP3
   - Returns FileResponse with MP3 file
   - Background cleanup of temp files

### Integration Flow

```
YouTube URL → Validate URL → Download as MP3 →
Return FileResponse → Background Cleanup
```

### Dependencies

**New:**
- `yt-dlp` - YouTube download library (actively maintained)

**Existing:**
- `ffmpeg` - Already required by Spleeter, used by yt-dlp for audio conversion

## Implementation Details

### YouTube Downloader Module

```python
# app/youtube_downloader.py

import re
import yt_dlp
from pathlib import Path

def is_valid_youtube_url(url: str) -> bool:
    """Basic validation for YouTube URL"""
    pattern = r'^(https?://)?(www\.)?(youtube\.com|youtu\.be)/.+$'
    return bool(re.match(pattern, url))

def download_audio(url: str, output_path: Path) -> Path:
    """
    Download audio from YouTube and convert to MP3

    Args:
        url: YouTube video URL
        output_path: Base path for output file (without extension)

    Returns:
        Path to downloaded MP3 file

    Raises:
        Exception: If download or conversion fails
    """
    ydl_opts = {
        'format': 'bestaudio/best',
        'postprocessors': [{
            'key': 'FFmpegExtractAudio',
            'preferredcodec': 'mp3',
            'preferredquality': '192',
        }],
        'outtmpl': str(output_path),
        'quiet': True,
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([url])

    # Return actual MP3 path (yt-dlp adds .mp3 extension)
    mp3_path = Path(str(output_path) + '.mp3')
    return mp3_path
```

### New Endpoint Implementation

```python
# In app/main.py - add after imports

from pydantic import BaseModel

class YoutubeUrl(BaseModel):
    url: str

@app.post(
    "/download-youtube-audio",
    tags=["audio"],
    summary="Download audio from YouTube",
    description="""Download audio from a YouTube URL and receive it as an MP3 file.

**Processing Details:**

* Downloads audio from YouTube video
* Converts to MP3 format (192kbps)
* Returns the MP3 file directly

**Supported Formats:**

* YouTube watch URLs: youtube.com/watch?v=...
* YouTube Shorts: youtube.com/shorts/...
* Short URLs: youtu.be/...

**Error Cases:**

* `400` - Invalid YouTube URL format
* `500` - Download or conversion failed
"""
)
async def download_youtube_audio(request: YoutubeUrl):
    """
    Download YouTube Audio

    Downloads the audio track from a YouTube video and converts it to MP3 format.
    The MP3 file is returned directly as a download.
    """
    from .youtube_downloader import is_valid_youtube_url, download_audio

    # Validate URL
    if not is_valid_youtube_url(request.url):
        raise HTTPException(
            status_code=400,
            detail="Invalid YouTube URL"
        )

    # Generate unique temp filename
    job_id = str(uuid.uuid4())
    temp_path = UPLOAD_DIR / f"{job_id}_youtube"

    try:
        # Download audio
        mp3_path = download_audio(request.url, temp_path)

        # Return MP3 file
        return FileResponse(
            path=mp3_path,
            media_type="audio/mpeg",
            filename=mp3_path.name,
            background=lambda: cleanup_file(mp3_path)
        )

    except Exception as e:
        # Cleanup on error
        cleanup_file(temp_path)
        if 'mp3_path' in locals() and mp3_path.exists():
            cleanup_file(mp3_path)

        raise HTTPException(
            status_code=500,
            detail=f"Download failed: {str(e)}"
        )
```

### File Changes

1. **`app/youtube_downloader.py`** - New file with YouTube download logic
2. **`app/main.py`** - Add new endpoint + Pydantic import
3. **`requirements.txt`** - Add `yt-dlp>=2023.0.0`
4. **No changes needed** - Dockerfile, docker-compose.yml (yt-dlp via pip)

## Error Handling & Edge Cases

### Input Validation Errors (400)

**Invalid URL format:**
```json
{
  "detail": "Invalid YouTube URL"
}
```

### Processing Errors (500)

**Download/conversion failure:**
```json
{
  "detail": "Download failed: <specific error from yt-dlp>"
}
```

Common causes:
- Video is private or deleted
- Network connectivity issues
- Age-restricted content
- Geographic restrictions
- Live streams (not downloadable)

### Accepted Edge Cases (For Simplicity)

- **Very long videos** - No duration limit (user's responsibility)
- **Large file sizes** - No size limit on download
- **Playlists** - yt-dlp may attempt to download all (will timeout or fail)
- **Live streams** - yt-dlp will fail with clear error message

These cases are handled naturally by yt-dlp's error handling.

### Cleanup Behavior

- **Success:** Temp MP3 file deleted after download completes (FileResponse background callback)
- **Failure:** Any partial/temp files cleaned up immediately

## User Workflow Example

### Step 1: Download YouTube Audio

```bash
curl -X POST http://localhost:5555/download-youtube-audio \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}' \
  -o downloaded.mp3
```

### Step 2: Extract Vocals

```bash
curl -X POST http://localhost:5555/separate-vocals \
  -F "file=@downloaded.mp3" \
  -o vocals.mp3
```

### JavaScript Example

```javascript
// Step 1: Download
const downloadResponse = await fetch('http://localhost:5555/download-youtube-audio', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ url: 'https://youtu.be/dQw4w9WgXcQ' })
});
const mp3Blob = await downloadResponse.blob();

// Step 2: Extract vocals
const formData = new FormData();
formData.append('file', mp3Blob, 'downloaded.mp3');

const extractResponse = await fetch('http://localhost:5555/separate-vocals', {
  method: 'POST',
  body: formData
});
const vocalsBlob = await extractResponse.blob();
```

## Testing Strategy

### Manual Testing (Recommended)

**Test 1: Standard YouTube URL**
```bash
curl -X POST http://localhost:5555/download-youtube-audio \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}' \
  -o test1.mp3
```

**Test 2: Short URL (youtu.be)**
```bash
curl -X POST http://localhost:5555/download-youtube-audio \
  -H "Content-Type: application/json" \
  -d '{"url": "https://youtu.be/dQw4w9WgXcQ"}' \
  -o test2.mp3
```

**Test 3: Invalid URL (expect 400)**
```bash
curl -X POST http://localhost:5555/download-youtube-audio \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
# Expected: {"detail": "Invalid YouTube URL"}
```

**Test 4: Full Workflow**
```bash
# Download
curl -X POST http://localhost:5555/download-youtube-audio \
  -H "Content-Type: application/json" \
  -d '{"url": "https://youtu.be/xxxxx"}' \
  -o video.mp3

# Extract vocals
curl -X POST http://localhost:5555/separate-vocals \
  -F "file=@video.mp3" \
  -o vocals.mp3
```

**Verification:**
- Check that `test1.mp3` and `test2.mp3` are valid MP3 files
- Play them in an audio player
- Check file size is reasonable (not 0 bytes, not corrupted)
- Verify vocals are extracted in Test 4

## Configuration

### Environment Variables (Optional)

For future flexibility, these can be added:

```bash
# In .env or docker-compose.yml
YOUTUBE_DL_QUALITY=192  # MP3 bitrate in kbps
```

For the initial implementation, quality is hardcoded to 192kbps.

### Dependencies

**requirements.txt:**
```
# Add this line
yt-dlp>=2023.0.0
```

**Dockerfile:** No changes needed (yt-dlp installed via pip)

## Security Considerations

1. **URL validation** - Prevents SSRF by only accepting youtube.com and youtu.be domains
2. **No authentication** - Public endpoint (same as existing endpoints)
3. **Resource limits** - No limits in this simple version (could be abused)
   - Consider adding rate limiting for production
   - Consider adding duration limits for production
4. **File cleanup** - Background tasks prevent disk space issues

## Deployment Notes

### Prerequisites

- ffmpeg must be installed (already present for Spleeter)
- Internet access for downloading from YouTube
- Sufficient disk space for temp files

### Docker Updates

No changes to Dockerfile or docker-compose.yml needed. yt-dlp will be installed via requirements.txt.

### Expected Performance

- Short video (1-2 min): ~10-20 seconds
- Medium video (5 min): ~30-60 seconds
- Long video (10+ min): ~1-3 minutes

## Success Criteria

- [ ] Endpoint accepts valid YouTube URLs and returns MP3
- [ ] URL validation rejects non-YouTube URLs (400)
- [ ] yt-dlp errors are returned with clear messages (500)
- [ ] Temp files are cleaned up after download
- [ ] Downloaded MP3 files are valid and playable
- [ ] Manual testing completes successfully
- [ ] Full workflow (download + extract) works end-to-end

## Future Enhancements (NOT for MVP)

- Duration validation with configurable limit
- Quality/bitrate selection
- Progress websocket for long downloads
- Cache previously downloaded videos
- Single-step endpoint (download + extract in one call)
- Batch download from playlists
- Metadata extraction (title, duration, thumbnail)

## Related Documentation

- Original design (different approach): `docs/plans/2025-02-02-youtube-vocal-extraction-design.md`
- Current API documentation: `http://localhost:5555/docs` (Swagger UI)
