"""
Utility functions for file handling and validation
"""

import os
import shutil
from pathlib import Path


def validate_audio_file(filename: str) -> bool:
    """
    Validate that the file is an audio file we can process.

    Args:
        filename: Name of the file to validate

    Returns:
        True if valid, False otherwise
    """
    valid_extensions = {'.mp3', '.wav', '.m4a', '.flac', '.ogg'}
    return Path(filename).suffix.lower() in valid_extensions


def cleanup_file(path):
    """
    Safely remove a file or directory.

    Args:
        path: Path to file or directory to remove
    """
    try:
        path = Path(path)
        if path.exists():
            if path.is_dir():
                shutil.rmtree(path)
            else:
                path.unlink()
    except Exception as e:
        print(f"Warning: Could not cleanup {path}: {e}")


def get_file_size(file_path: str) -> int:
    """
    Get file size in bytes.

    Args:
        file_path: Path to the file

    Returns:
        File size in bytes
    """
    return os.path.getsize(file_path)


def ensure_directory(path: str) -> Path:
    """
    Ensure a directory exists, create if it doesn't.

    Args:
        path: Directory path

    Returns:
        Path object
    """
    dir_path = Path(path)
    dir_path.mkdir(parents=True, exist_ok=True)
    return dir_path
