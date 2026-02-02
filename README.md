# Spleeter Vocal Separator API 🎤

A simple REST API service that extracts vocals from audio files using Spleeter. Built with Python, FastAPI, and Docker.

## Features

- 🎵 Extract vocals from MP3 files
- 🐳 Dockerized for easy local deployment
- ⚡ Simple REST API endpoint
- 📊 Auto-generated API documentation
- 🛡️ File size limits and validation

## Quick Start

### Prerequisites

- Docker
- Docker Compose (optional)

### Build and Run

#### Option 1: Using the build script (recommended)

```bash
# Make the build script executable
chmod +x build.sh

# Build the Docker image
./build.sh

# Run with docker-compose
docker-compose up
```

#### Option 2: Manual build

```bash
# Build the image
docker build -t spleeter-vocal-api .

# Run the container
docker run -p 8000:8000 spleeter-vocal-api
```

### Using the API

Once running, the API will be available at `http://localhost:8000`

**Interactive documentation:** Visit `http://localhost:8000/docs`

**Example usage:**

```bash
# Extract vocals from a song
curl -X POST http://localhost:8000/separate-vocals \
  -F "file=@your-song.mp3" \
  -o vocals.mp3
```

**With Python:**

```python
import requests

url = "http://localhost:8000/separate-vocals"
files = {"file": open("song.mp3", "rb")}
response = requests.post(url, files=files)

with open("vocals.mp3", "wb") as f:
    f.write(response.content)
```

## API Endpoints

### POST `/separate-vocals`

Extract vocals from an uploaded MP3 file.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: `file` - MP3 audio file (max 50MB)

**Response:**
- Content-Type: audio/mpeg
- Body: Vocal track as MP3 file

**Error Responses:**
- `400` - Invalid file format or size
- `500` - Processing error

### GET `/health`

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "service": "spleeter-vocal-api"
}
```

### GET `/`

API information and available endpoints.

## Configuration

Environment variables (set in `.env` or `docker-compose.yml`):

| Variable | Default | Description |
|----------|---------|-------------|
| `MAX_UPLOAD_SIZE_MB` | `50` | Maximum upload file size in MB |
| `MODEL_TYPE` | `2stems` | Spleeter model type (2stems = vocals + accompaniment) |
| `PORT` | `8000` | Server port |
| `MODEL_PATH` | `/models` | Path to Spleeter models |

## Project Structure

```
spleeter/
├── app/
│   ├── __init__.py
│   ├── main.py           # FastAPI application
│   ├── separator.py      # Spleeter wrapper
│   └── utils.py          # Utility functions
├── Dockerfile            # Container definition
├── docker-compose.yml    # Docker Compose config
├── build.sh              # Build script
├── requirements.txt      # Python dependencies
├── .env.example          # Configuration template
└── README.md
```

## Performance

- **Processing time:** ~10-30 seconds per minute of audio
- **First request:** May be slower due to TensorFlow warmup
- **Concurrent requests:** Processes one song at a time (synchronous)

## Limitations (MVP)

- Only processes MP3 files (input)
- Returns vocals as MP3 (output is WAV from Spleeter, returned as MP3)
- No async/job queue - synchronous processing
- No caching - reprocesses same files
- CPU-only (no GPU acceleration)

## Troubleshooting

**Container won't start:**
- Check Docker is running: `docker ps`
- Check port 8000 isn't already in use

**Processing errors:**
- Ensure file is valid MP3 format
- Check file size is under 50MB limit
- Check container logs: `docker-compose logs -f`

## License

This project uses Spleeter, which is licensed under the MIT License.
See [Spleeter GitHub](https://github.com/deezer/spleeter) for details.
