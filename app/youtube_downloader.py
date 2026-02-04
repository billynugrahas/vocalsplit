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
