# VocalSplit

A professional-grade AI-powered vocal separation tool with a modern web interface. Extract vocals from any audio file or YouTube video using Spleeter's deep learning models.

![VocalSplit Screenshot](docs/images/main-page.png)

## Features

- **Vocal Extraction** - Separate vocals from background music using Spleeter's 2-stem model
- **YouTube Integration** - Download audio directly from YouTube URLs and extract vocals
- **Modern Web UI** - Clean, responsive interface with drag-and-drop file upload
- **Processing Queue** - Handle multiple files with progress tracking
- **Audio Playback** - Preview extracted vocals directly in the browser
- **History Panel** - Access previously processed files
- **Docker Ready** - Easy deployment with Docker Compose

## Quick Start

### Prerequisites

- Docker
- Docker Compose

### Run with Docker Compose

```bash
# Clone the repository
git clone https://github.com/billynugrahas/vocalsplit.git
cd vocalsplit

# Start all services
docker-compose up --build
```

This starts:
- **Backend API** at `http://localhost:5555`
- **Web Frontend** at `http://localhost:3000`

### Development Setup

#### Backend (Python/FastAPI)

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows

# Install dependencies
pip install -r requirements.txt

# Run the API
python -m app.main
```

#### Frontend (React/TypeScript)

```bash
cd web

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Run development server
npm run dev
```

## Usage

### Web Interface

1. Open `http://localhost:3000` in your browser
2. **Upload tab**: Drag and drop MP3 files or click to browse
3. **YouTube tab**: Paste a YouTube URL and click "Add to Queue"
4. Click "Start Extraction" to process your files
5. Listen to extracted vocals in the Results section
6. Download or access previous extractions in History

### API Endpoints

Interactive API documentation available at `http://localhost:5555/docs`

#### POST `/separate-vocals`

Extract vocals from an uploaded MP3 file.

```bash
curl -X POST http://localhost:5555/separate-vocals \
  -F "file=@song.mp3" \
  -o vocals.mp3
```

#### POST `/download-youtube-audio`

Download audio from a YouTube URL.

```bash
curl -X POST http://localhost:5555/download-youtube-audio \
  -H "Content-Type: application/json" \
  -d '{"url": "https://youtube.com/watch?v=..."}' \
  -o audio.mp3
```

#### GET `/youtube-metadata`

Fetch metadata from a YouTube URL without downloading.

```bash
curl "http://localhost:5555/youtube-metadata?url=https://youtube.com/watch?v=..."
```

#### GET `/health`

Health check endpoint.

## Configuration

### Backend Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `MAX_UPLOAD_SIZE_MB` | `50` | Maximum upload file size in MB |
| `MODEL_TYPE` | `2stems` | Spleeter model type |
| `PORT` | `5555` | API server port |
| `UPLOAD_DIR` | `/tmp/uploads` | Temporary upload directory |
| `OUTPUT_DIR` | `/tmp/outputs` | Output directory for processed files |

### Frontend Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:5555` | Backend API URL |

## Project Structure

```
vocalsplit/
├── app/                    # Python FastAPI backend
│   ├── main.py            # API endpoints
│   ├── separator.py       # Spleeter wrapper
│   ├── youtube_downloader.py  # YouTube audio extraction
│   └── utils.py           # Utility functions
├── web/                    # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utilities
│   ├── Dockerfile         # Frontend container
│   └── nginx.conf         # Nginx configuration
├── Dockerfile             # Backend container
├── docker-compose.yml     # Multi-container setup
└── requirements.txt       # Python dependencies
```

## Tech Stack

**Backend:**
- Python 3.9+
- FastAPI
- Spleeter (deezer)
- yt-dlp

**Frontend:**
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion

## Performance

- **Processing time:** ~10-30 seconds per minute of audio
- **First request:** May be slower due to TensorFlow model loading
- **Concurrent requests:** Processes one song at a time

## Limitations

- Input: MP3 files only (max 50MB)
- Output: Vocals as MP3
- CPU-only processing (no GPU acceleration)
- Synchronous processing (one file at a time)

## Troubleshooting

**Container won't start:**
- Ensure Docker is running: `docker ps`
- Check ports 5555 and 3000 are available

**Processing errors:**
- Verify file is a valid MP3
- Check file size is under 50MB
- View logs: `docker-compose logs -f`

**YouTube download fails:**
- Some videos may be region-locked or private
- Live streams are not supported

## License

MIT License. This project uses [Spleeter](https://github.com/deezer/spleeter) by Deezer.

---

Built by [@billynugrahas](https://github.com/billynugrahas)

Vibecoded using GLM 4.7 with Claude Code, Kilo Code, and Gemini 3 Pro for the base UI.
