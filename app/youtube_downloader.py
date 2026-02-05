"""
YouTube Audio Downloader Module

Downloads audio from YouTube videos and converts to MP3 format using yt-dlp.
"""

import re
import yt_dlp
from pathlib import Path


def is_valid_youtube_url(url: str) -> bool:
    """
    Validate YouTube URL format.

    Args:
        url: URL string to validate

    Returns:
        True if URL matches YouTube format, False otherwise
    """
    pattern = r'^(https?://)?(www\.)?(youtube\.com|youtu\.be)/.+$'
    return bool(re.match(pattern, url))


def extract_video_id(url: str) -> str | None:
    """
    Extract video ID from YouTube URL.

    Args:
        url: YouTube URL

    Returns:
        Video ID if found, None otherwise
    """
    # Pattern for YouTube watch URLs
    watch_pattern = r'(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})'
    match = re.search(watch_pattern, url)
    if match:
        return match.group(1)

    # Pattern for YouTube Shorts
    shorts_pattern = r'youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})'
    match = re.search(shorts_pattern, url)
    if match:
        return match.group(1)

    return None


def get_video_info(url: str) -> dict | None:
    """
    Get video info without downloading.

    Args:
        url: YouTube video URL

    Returns:
        Video info dict or None if unavailable
    """
    try:
        ydl_opts = {
            'quiet': True,
            'no_warnings': True,
            'extract_flat': True,
        }

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            return {
                'title': info.get('title'),
                'duration': info.get('duration'),
                'uploader': info.get('uploader'),
                'upload_date': info.get('upload_date'),
                'availability': info.get('availability'),
                'live_status': info.get('live_status'),
            }
    except Exception as e:
        print(f"[YouTube] Error getting video info: {e}")
        return None


def get_video_metadata(url: str) -> dict:
    """
    Get video metadata for queue system without downloading.

    Args:
        url: YouTube video URL

    Returns:
        Metadata dict with title, uploader, duration

    Raises:
        Exception: If URL is invalid or video is unavailable
    """
    if not is_valid_youtube_url(url):
        raise Exception("Invalid YouTube URL")

    # Extract and clean video ID
    video_id = extract_video_id(url)
    if video_id:
        clean_url = f"https://www.youtube.com/watch?v={video_id}"
    else:
        clean_url = url

    try:
        ydl_opts = {
            'quiet': True,
            'no_warnings': True,
        }

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(clean_url, download=False)

            # Check if video is available
            if info.get('availability') and info.get('availability') != 'public':
                raise Exception(f"Video is not public: {info.get('availability')}")

            # Check if it's a live stream
            if info.get('live_status') == 'is_live':
                raise Exception("Cannot process live streams")

            # Check if it's a playlist/mix
            if 'entries' in info:
                raise Exception("Playlists are not supported. Please use a single video URL.")

            return {
                'title': info.get('title', ''),
                'uploader': info.get('uploader', ''),
                'duration': info.get('duration', 0),
            }
    except Exception as e:
        error_msg = str(e)
        # Provide user-friendly error messages
        if 'not available' in error_msg.lower():
            raise Exception("This video is not available. It may be private, deleted, or region-locked.")
        elif 'private' in error_msg.lower():
            raise Exception("This is a private video and cannot be downloaded.")
        elif 'sign in' in error_msg.lower():
            raise Exception("This video requires authentication and cannot be added to queue.")
        raise Exception(f"Failed to fetch video info: {error_msg}")


def download_audio(url: str, output_path: Path) -> Path:
    """
    Download audio from YouTube and convert to MP3.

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


def download_audio_with_info(url: str, output_path: Path) -> tuple[Path, dict]:
    """
    Download audio from YouTube and extract metadata.

    Args:
        url: YouTube video URL
        output_path: Base path for output file (without extension)

    Returns:
        Tuple of (Path to downloaded MP3 file, metadata dict)

    Metadata includes:
        - title: Video title
        - duration: Video duration in seconds
        - uploader: Channel name
        - upload_date: Upload date (YYYYMMDD)

    Raises:
        Exception: If download or conversion fails
    """
    # First, try to get video info to check availability
    print(f"[YouTube] Checking video availability: {url}")
    video_id = extract_video_id(url)
    if video_id:
        print(f"[YouTube] Extracted video ID: {video_id}")
        # Clean URL - just the base watch URL with video ID
        clean_url = f"https://www.youtube.com/watch?v={video_id}"
        print(f"[YouTube] Using clean URL: {clean_url}")
        url = clean_url

    try:
        ydl_opts = {
            'quiet': True,
            'no_warnings': True,
        }

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)

            # Check if video is available
            if info.get('availability') != 'public':
                raise Exception(f"Video is not public: {info.get('availability')}")

            # Check if it's a live stream
            if info.get('live_status') == 'is_live':
                raise Exception("Cannot download live streams")

            # Check if it's a playlist/mix
            if 'entries' in info:
                raise Exception("Playlists are not supported. Please use a single video URL.")

    except Exception as e:
        error_msg = str(e)
        if 'not available' in error_msg.lower():
            raise Exception("This video is not available. It may be private, deleted, or region-locked.")
        raise Exception(f"Video check failed: {error_msg}")

    # Sanitize filename from title
    safe_title = sanitize_filename(info.get('title', 'youtube_audio'))
    print(f"[YouTube] Video title: {info.get('title')}")

    # Update output path to use the sanitized title
    titled_output_path = output_path.parent / f"{output_path.name}_{safe_title}"

    # Download with title-based filename
    ydl_opts = {
        'format': 'bestaudio/best',
        'postprocessors': [{
            'key': 'FFmpegExtractAudio',
            'preferredcodec': 'mp3',
            'preferredquality': '192',
        }],
        'outtmpl': str(titled_output_path),
        'quiet': True,
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([url])
    except Exception as e:
        error_msg = str(e)
        # Provide user-friendly error messages
        if 'sign in to confirm' in error_msg.lower():
            raise Exception("This video requires authentication and cannot be downloaded.")
        elif 'private' in error_msg.lower():
            raise Exception("This is a private video and cannot be downloaded.")
        elif 'region' in error_msg.lower():
            raise Exception("This video is not available in your region.")
        elif 'age' in error_msg.lower() and 'restricted' in error_msg.lower():
            raise Exception("This age-restricted video cannot be downloaded.")
        elif 'not available' in error_msg.lower():
            raise Exception("This video is not available. It may have been deleted or is private.")
        else:
            raise Exception(f"Download failed: {error_msg}")

    # Return actual MP3 path and metadata
    mp3_path = Path(str(titled_output_path) + '.mp3')

    metadata = {
        'title': info.get('title', ''),
        'duration': info.get('duration', 0),
        'uploader': info.get('uploader', ''),
        'upload_date': info.get('upload_date', ''),
    }

    print(f"[YouTube] Download complete: {mp3_path.name}")

    return mp3_path, metadata


def sanitize_filename(filename: str) -> str:
    """
    Sanitize filename by removing invalid characters.

    Args:
        filename: Original filename

    Returns:
        Sanitized filename safe for filesystem
    """
    # Remove invalid characters
    invalid_chars = '<>:"/\\|?*'
    for char in invalid_chars:
        filename = filename.replace(char, '')

    # Limit length (filesystem limits)
    if len(filename) > 200:
        filename = filename[:200]

    return filename.strip()
