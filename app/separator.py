"""
Spleeter wrapper for vocal separation
"""

import os
import subprocess
from pathlib import Path
from typing import Optional


def separate_vocals(input_path: str, output_dir: str) -> str:
    """
    Separate vocals from an audio file using Spleeter.

    Args:
        input_path: Path to input audio file (MP3)
        output_dir: Directory to save output files

    Returns:
        Path to the extracted vocals file (WAV format)

    Raises:
        Exception: If Spleeter processing fails
    """
    # Create output directory if it doesn't exist
    os.makedirs(output_dir, exist_ok=True)

    # Build Spleeter command
    cmd = [
        "spleeter",
        "separate",
        "-p", "spleeter:2stems",  # 2stems = vocals + accompaniment
        "-o", output_dir,
        input_path
    ]

    # Run Spleeter
    try:
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            check=True,
            timeout=300  # 5 minute timeout
        )

        # Spleeter creates output in: output_dir/filename/vocals.wav
        input_filename = Path(input_path).stem
        vocals_path = Path(output_dir) / input_filename / "vocals.wav"

        if not vocals_path.exists():
            raise Exception(f"Spleeter completed but output file not found: {vocals_path}")

        return str(vocals_path)

    except subprocess.TimeoutExpired:
        raise Exception("Audio processing timed out (file may be too long)")

    except subprocess.CalledProcessError as e:
        error_msg = e.stderr or e.stdout or str(e)
        raise Exception(f"Spleeter processing failed: {error_msg}")

    except Exception as e:
        raise Exception(f"Unexpected error during separation: {str(e)}")
