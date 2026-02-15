"""
Spleeter Vocal Separator API
FastAPI application for extracting vocals from audio files
"""

import os
import uuid
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .separator import separate_vocals
from .utils import validate_audio_file, cleanup_file, get_file_size

# Configuration
MAX_UPLOAD_SIZE = int(os.getenv("MAX_UPLOAD_SIZE_MB", "50")) * 1024 * 1024  # Convert to bytes
PORT = int(os.getenv("PORT", "5555"))
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "/tmp/uploads"))
OUTPUT_DIR = Path(os.getenv("OUTPUT_DIR", "/tmp/outputs"))

# Ensure directories exist
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Pydantic Models
class YoutubeUrl(BaseModel):
    """YouTube URL request model"""
    url: str


class YouTubeMetadata(BaseModel):
    """YouTube video metadata response model"""
    title: str
    uploader: str | None = None
    duration: int | None = None

# Initialize FastAPI app with enhanced documentation
app = FastAPI(
    title="Spleeter Vocal Separator API",
    description="""Extract vocals from any MP3 file using AI-powered source separation.

## Features

* **Vocal Extraction** - Separate vocals from background music
* **Fast Processing** - Powered by Spleeter's deep learning models
* **Simple API** - Single endpoint for easy integration
* **High Quality** - Professional-grade audio separation

## How It Works

1. Upload an MP3 file
2. Our AI analyzes the audio
3. Download the isolated vocal track

## Quick Start

```bash
curl -X POST http://localhost:5555/separate-vocals \\
  -F "file=@song.mp3" \\
  -o vocals.mp3
```

## Limits

* Maximum file size: `50MB`
* Supported format: `MP3` only
* Processing time: ~30-60 seconds per minute of audio
""",
    version="1.0.0",
    contact={
        "name": "API Support",
        "email": "support@example.com",
    },
    license_info={
        "name": "MIT License",
        "url": "https://opensource.org/licenses/MIT",
    },
    tags_metadata=[
        {
            "name": "health",
            "description": "Health check and status endpoints",
        },
        {
            "name": "audio",
            "description": "Audio processing endpoints",
        },
        {
            "name": "info",
            "description": "API information and metadata",
        },
    ],
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Video-Title", "X-Video-Duration", "X-Video-Uploader", "X-Video-Upload-Date"],
)


@app.get(
    "/",
    tags=["info"],
    summary="API information",
    description="Get basic information about the API and available endpoints",
    responses={
        200: {
            "description": "API information retrieved successfully",
            "content": {
                "application/json": {
                    "example": {
                        "name": "Spleeter Vocal Separator API",
                        "version": "1.0.0",
                        "endpoints": {
                            "POST /separate-vocals": "Extract vocals from an MP3 file",
                            "GET /health": "Health check",
                            "GET /docs": "Interactive API documentation"
                        }
                    }
                }
            }
        }
    }
)
async def root():
    """
    Get API Information

    Returns basic information about the API including available endpoints.
    """
    return {
        "name": "Spleeter Vocal Separator API",
        "version": "1.0.0",
        "endpoints": {
            "POST /separate-vocals": "Extract vocals from an MP3 file",
            "POST /download-youtube-audio": "Download audio from YouTube as MP3",
            "GET /health": "Health check",
            "GET /docs": "Interactive API documentation"
        }
    }


@app.get(
    "/health",
    tags=["health"],
    summary="Health check",
    description="Check if the API is running and healthy",
    responses={
        200: {
            "description": "API is healthy",
            "content": {
                "application/json": {
                    "example": {
                        "status": "healthy",
                        "service": "spleeter-vocal-api"
                    }
                }
            }
        }
    }
)
async def health_check():
    """
    Health Check

    Verify that the API service is running properly.
    Use this for monitoring and load balancer health checks.
    """
    return {"status": "healthy", "service": "spleeter-vocal-api"}


@app.get(
    "/youtube-metadata",
    tags=["info"],
    summary="Get YouTube video metadata",
    description="""Fetch metadata from a YouTube URL without downloading the audio.

**Returns:**
* Video title
* Channel name (uploader)
* Video duration (seconds)

**Use Case:**
* Add YouTube videos to processing queue
* Validate video availability before download
* Display video info in UI

**Error Cases:**
* `400` - Invalid YouTube URL format
* `404` - Video not available (private, deleted, region-locked)
* `400` - Live streams not supported
* `400` - Playlists not supported
""",
    responses={
        200: {
            "description": "Metadata retrieved successfully",
            "content": {
                "application/json": {
                    "example": {
                        "title": "Never Gonna Give You Up",
                        "uploader": "Rick Astley",
                        "duration": 212
                    }
                }
            }
        },
        400: {
            "description": "Invalid request",
            "content": {
                "application/json": {
                    "examples": {
                        "invalid_url": {
                            "summary": "Invalid URL format",
                            "value": {"detail": "Invalid YouTube URL"}
                        },
                        "live_stream": {
                            "summary": "Live stream not supported",
                            "value": {"detail": "Cannot process live streams"}
                        },
                        "playlist": {
                            "summary": "Playlist not supported",
                            "value": {"detail": "Playlists are not supported. Please use a single video URL."}
                        }
                    }
                }
            }
        },
        500: {
            "description": "Video unavailable",
            "content": {
                "application/json": {
                    "example": {
                        "detail": "This video is not available. It may be private, deleted, or region-locked."
                    }
                }
            }
        }
    }
)
async def get_youtube_metadata(url: str):
    """
    Get YouTube Video Metadata

    Fetches video metadata without downloading the audio file.
    Use this endpoint to validate URLs and display video information
    before adding to the processing queue.
    """
    from .youtube_downloader import get_video_metadata

    print(f"[API] YouTube metadata request: {url}")

    try:
        metadata = get_video_metadata(url)
        print(f"[API] Metadata retrieved: {metadata['title']}")
        return YouTubeMetadata(**metadata)
    except Exception as e:
        print(f"[API] Error getting metadata: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))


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
""",
    responses={
        200: {
            "description": "Audio downloaded successfully",
            "content": {
                "audio/mpeg": {
                    "schema": {
                        "type": "string",
                        "format": "binary"
                    }
                }
            }
        },
        400: {
            "description": "Invalid YouTube URL",
            "content": {
                "application/json": {
                    "example": {
                        "detail": "Invalid YouTube URL"
                    }
                }
            }
        },
        500: {
            "description": "Download failed",
            "content": {
                "application/json": {
                    "example": {
                        "detail": "Download failed: <error details>"
                    }
                }
            }
        }
    }
)
async def download_youtube_audio(request: YoutubeUrl):
    """
    Download YouTube Audio

    Downloads the audio track from a YouTube video and converts it to MP3 format.
    The MP3 file is returned directly as a download with metadata in headers.
    """
    from fastapi.responses import StreamingResponse
    from .youtube_downloader import is_valid_youtube_url, download_audio_with_info

    print(f"[API] YouTube download request: {request.url}")

    # Validate URL
    if not is_valid_youtube_url(request.url):
        print(f"[API] Invalid URL: {request.url}")
        raise HTTPException(
            status_code=400,
            detail="Invalid YouTube URL"
        )

    # Generate unique temp filename
    job_id = str(uuid.uuid4())
    temp_path = UPLOAD_DIR / f"{job_id}_youtube"

    try:
        # Download audio with metadata
        print(f"[API] Starting download for: {request.url}")
        mp3_path, metadata = download_audio_with_info(request.url, temp_path)

        print(f"[API] Download complete. Metadata: {metadata}")

        # Create safe filename from title
        video_title = metadata.get('title', 'youtube_audio')
        # Sanitize the title for use as filename
        from .youtube_downloader import sanitize_filename
        safe_title = sanitize_filename(video_title)
        filename = f"{safe_title}.mp3"

        print(f"[API] Returning file: {filename}, size: {mp3_path.stat().st_size} bytes")

        # Read the file content into memory
        with open(mp3_path, 'rb') as f:
            content = f.read()

        # Cleanup the file immediately after reading
        cleanup_file(mp3_path)
        cleanup_file(temp_path)

        print(f"[API] File cleaned up, returning {len(content)} bytes")

        # Return streaming response with the content
        return StreamingResponse(
            iter([content]),
            media_type="audio/mpeg",
            headers={
                'Content-Disposition': f'attachment; filename="{filename}"',
                'X-Video-Title': metadata.get('title', ''),
                'X-Video-Duration': str(metadata.get('duration', 0)),
                'X-Video-Uploader': metadata.get('uploader', ''),
                'X-Video-Upload-Date': metadata.get('upload_date', ''),
            }
        )

    except Exception as e:
        print(f"[API] Error during download: {str(e)}")
        # Cleanup on error
        cleanup_file(temp_path)
        if 'mp3_path' in locals() and mp3_path.exists():
            cleanup_file(mp3_path)

        raise HTTPException(
            status_code=500,
            detail=f"Download failed: {str(e)}"
        )


@app.post(
    "/separate-vocals",
    tags=["audio"],
    summary="Extract vocals from audio",
    description="""Upload an MP3 file and receive only the vocal track.

**Processing Details:**

* Uses Spleeter's `2stems` model (vocals + accompaniment)
* Returns the vocal track as an MP3 file
* Processing time varies by audio length

**Error Cases:**

* `400` - File is not MP3 format
* `400` - File size exceeds 50MB limit
* `400` - No file provided
* `500` - Audio processing failed
""",
    responses={
        200: {
            "description": "Vocals extracted successfully",
            "content": {
                "audio/mpeg": {
                    "schema": {
                        "type": "string",
                        "format": "binary"
                    }
                }
            }
        },
        400: {
            "description": "Invalid request",
            "content": {
                "application/json": {
                    "example": {
                        "detail": "Only MP3 files are supported"
                    }
                }
            }
        },
        500: {
            "description": "Processing error",
            "content": {
                "application/json": {
                    "example": {
                        "detail": "Error processing audio: insufficient memory"
                    }
                }
            }
        }
    }
)
async def separate_vocals_endpoint(
    file: UploadFile = File(
        ...,
        description="""MP3 audio file to process.

**Requirements:**
* Format: `MP3` only
* Size: Maximum `50MB`
* Quality: Any bitrate accepted

**Example:** `song.mp3`
"""
    )
):
    """
    Extract Vocals from Audio File

    This endpoint processes the uploaded audio file and returns only the vocal track,
    removing all background music, instruments, and other sounds.

    The processing typically takes `30-60 seconds` per minute of audio.
    First requests may take longer as the AI model loads into memory.
    """

    # Validate file
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    if not file.filename.lower().endswith('.mp3'):
        raise HTTPException(
            status_code=400,
            detail="Only MP3 files are supported. Please upload a file with .mp3 extension"
        )

    # Read file content to check size
    file_content = await file.read()

    if len(file_content) == 0:
        raise HTTPException(status_code=400, detail="Empty file provided")

    if len(file_content) > MAX_UPLOAD_SIZE:
        size_mb = len(file_content) / (1024 * 1024)
        max_mb = MAX_UPLOAD_SIZE / (1024 * 1024)
        raise HTTPException(
            status_code=400,
            detail=f"File too large: {size_mb:.2f}MB (max: {max_mb}MB). Please use a smaller file"
        )

    # Generate unique filenames
    job_id = str(uuid.uuid4())
    input_filename = f"{job_id}_{file.filename}"
    input_path = UPLOAD_DIR / input_filename
    output_dir = OUTPUT_DIR / job_id

    try:
        # Save uploaded file
        with open(input_path, "wb") as f:
            f.write(file_content)

        # Process with Spleeter
        vocals_path = separate_vocals(
            input_path=str(input_path),
            output_dir=str(output_dir)
        )

        # Return the vocal file
        return FileResponse(
            path=vocals_path,
            media_type="audio/mpeg",
            filename=f"vocals_{file.filename}",
            background=lambda: cleanup_task(input_path, output_dir)
        )

    except Exception as e:
        # Cleanup on error
        cleanup_file(input_path)
        if output_dir.exists():
            cleanup_file(output_dir)

        raise HTTPException(
            status_code=500,
            detail=f"Error processing audio: {str(e)}"
        )


def cleanup_task(input_path: Path, output_dir: Path):
    """
    Background cleanup task to remove temporary files

    Args:
        input_path: Path to the uploaded input file
        output_dir: Path to the output directory to clean
    """
    try:
        cleanup_file(input_path)
        cleanup_file(output_dir)
    except Exception as e:
        print(f"Cleanup error: {e}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=PORT)
