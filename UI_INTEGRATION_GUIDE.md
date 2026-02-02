# UI Integration Guide for Spleeter Vocal Separator API

This guide explains how to build a user interface for the Spleeter Vocal Separator API.

## API Overview

### Base URL
```
http://localhost:5555
```

### Available Endpoints

#### 1. Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "spleeter-vocal-api"
}
```

#### 2. Separate Vocals
```http
POST /separate-vocals
Content-Type: multipart/form-data
```

**Request:**
- `file`: MP3 audio file (max 50MB)

**Response:**
- Content-Type: `audio/mpeg`
- Body: Vocal track as MP3 file
- Headers: `Content-Disposition: attachment; filename="vocals_original.mp3"`

**Error Responses:**
```json
{
  "error": "Error description"
}
```

#### 3. API Info
```http
GET /
```

**Response:**
```json
{
  "name": "Spleeter Vocal Separator API",
  "version": "1.0.0",
  "endpoints": {
    "POST /separate-vocals": "Extract vocals from an MP3 file",
    "GET /health": "Health check",
    "GET /docs": "Interactive API documentation"
  }
}
```

---

## UI Integration Examples

### React Example

```jsx
import React, { useState } from 'react';

function VocalSeparator() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
    setDownloadUrl(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:5555/separate-vocals', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Processing failed');
      }

      // Create blob from response
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      setDownloadUrl(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vocal-separator">
      <h1>Vocal Separator</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="file"
          accept=".mp3"
          onChange={handleFileChange}
          disabled={loading}
        />
        <button type="submit" disabled={!file || loading}>
          {loading ? 'Processing...' : 'Separate Vocals'}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {downloadUrl && (
        <div className="success">
          <a href={downloadUrl} download="vocals.mp3">
            Download Vocals
          </a>
        </div>
      )}

      {loading && <div className="progress">Processing your song...</div>}
    </div>
  );
}

export default VocalSeparator;
```

---

### Vue.js Example

```vue
<template>
  <div class="vocal-separator">
    <h1>Vocal Separator</h1>

    <form @submit.prevent="separateVocals">
      <input
        type="file"
        accept=".mp3"
        @change="handleFileChange"
        :disabled="loading"
      />
      <button type="submit" :disabled="!file || loading">
        {{ loading ? 'Processing...' : 'Separate Vocals' }}
      </button>
    </form>

    <div v-if="error" class="error">{{ error }}</div>

    <div v-if="downloadUrl" class="success">
      <a :href="downloadUrl" download="vocals.mp3">
        Download Vocals
      </a>
    </div>

    <div v-if="loading" class="progress">
      Processing your song...
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      file: null,
      loading: false,
      error: null,
      downloadUrl: null,
    };
  },
  methods: {
    handleFileChange(e) {
      this.file = e.target.files[0];
      this.error = null;
      this.downloadUrl = null;
    },

    async separateVocals() {
      if (!this.file) return;

      this.loading = true;
      this.error = null;

      const formData = new FormData();
      formData.append('file', this.file);

      try {
        const response = await fetch('http://localhost:5555/separate-vocals', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Processing failed');
        }

        const blob = await response.blob();
        this.downloadUrl = window.URL.createObjectURL(blob);
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
```

---

### HTML/JavaScript Example

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vocal Separator</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 600px;
      margin: 50px auto;
      padding: 20px;
    }
    .upload-area {
      border: 2px dashed #ccc;
      padding: 40px;
      text-align: center;
      margin-bottom: 20px;
    }
    button {
      background: #007bff;
      color: white;
      border: none;
      padding: 10px 20px;
      cursor: pointer;
      font-size: 16px;
    }
    button:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    .error { color: red; margin-top: 10px; }
    .success { color: green; margin-top: 10px; }
    .progress { margin-top: 10px; color: #007bff; }
    .hidden { display: none; }
  </style>
</head>
<body>
  <h1>🎵 Vocal Separator</h1>
  <p>Upload an MP3 file to extract vocals</p>

  <div class="upload-area">
    <input type="file" id="fileInput" accept=".mp3" />
  </div>

  <button id="submitBtn" disabled>Separate Vocals</button>

  <div id="error" class="error hidden"></div>
  <div id="success" class="success hidden">
    <a id="downloadLink" download="vocals.mp3">Download Vocals</a>
  </div>
  <div id="progress" class="progress hidden">Processing your song...</div>

  <script>
    const fileInput = document.getElementById('fileInput');
    const submitBtn = document.getElementById('submitBtn');
    const errorDiv = document.getElementById('error');
    const successDiv = document.getElementById('success');
    const downloadLink = document.getElementById('downloadLink');
    const progressDiv = document.getElementById('progress');

    fileInput.addEventListener('change', () => {
      submitBtn.disabled = !fileInput.files[0];
      errorDiv.classList.add('hidden');
      successDiv.classList.add('hidden');
    });

    submitBtn.addEventListener('click', async () => {
      const file = fileInput.files[0];
      if (!file) return;

      const formData = new FormData();
      formData.append('file', file);

      submitBtn.disabled = true;
      progressDiv.classList.remove('hidden');
      errorDiv.classList.add('hidden');
      successDiv.classList.add('hidden');

      try {
        const response = await fetch('http://localhost:5555/separate-vocals', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Processing failed');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        downloadLink.href = url;
        downloadLink.download = `vocals_${file.name}`;
        successDiv.classList.remove('hidden');
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        progressDiv.classList.add('hidden');
      }
    });
  </script>
</body>
</html>
```

---

### Python/Streamlit Example

```python
import streamlit as st
import requests

st.set_page_config(page_title="Vocal Separator", page_icon="🎵")

st.title("🎵 Vocal Separator")
st.write("Upload an MP3 file to extract vocals")

# File upload
uploaded_file = st.file_uploader(
    "Choose an MP3 file",
    type=["mp3"],
    help="Upload an MP3 file (max 50MB)"
)

if uploaded_file:
    st.audio(uploaded_file, format='audio/mp3')

    if st.button("Separate Vocals"):
        with st.spinner("Processing your song... This may take a while..."):
            files = {"file": uploaded_file}

            try:
                response = requests.post(
                    "http://localhost:5555/separate-vocals",
                    files=files,
                    stream=True
                )

                if response.status_code == 200:
                    st.success("✅ Vocal extraction completed!")

                    # Display download button
                    st.download_button(
                        label="Download Vocals",
                        data=response.content,
                        file_name=f"vocals_{uploaded_file.name}",
                        mime="audio/mpeg"
                    )

                    # Audio player
                    st.audio(response.content, format='audio/mp3')
                else:
                    error_data = response.json()
                    st.error(f"❌ Error: {error_data.get('error', 'Processing failed')}")

            except Exception as e:
                st.error(f"❌ Error: {str(e)}")
```

---

### cURL Examples

```bash
# Basic upload and download
curl -X POST http://localhost:5555/separate-vocals \
  -F "file=@song.mp3" \
  -o vocals.mp3

# With progress bar
curl -X POST http://localhost:5555/separate-vocals \
  -F "file=@song.mp3" \
  -o vocals.mp3 \
  --progress-bar

# Check health
curl http://localhost:5555/health
```

---

## Features to Consider for UI

### 1. File Upload Improvements
- Drag and drop support
- File size validation (client-side)
- Audio preview before upload
- Multiple file upload (batch processing)

### 2. Progress Tracking
- Upload progress bar
- Processing status indicator
- Estimated time remaining
- Real-time updates (if using WebSocket/SSE)

### 3. User Experience
- Dark/light mode toggle
- Responsive design (mobile-friendly)
- Audio waveform visualization
- History of processed files

### 4. Advanced Features
- Adjustable quality settings
- Multiple stem separation (vocals, drums, bass, other)
- Playlist/batch processing
- Direct cloud storage integration (Google Drive, Dropbox)

### 5. Error Handling
- Network timeout handling
- File format validation
- User-friendly error messages
- Retry mechanism

---

## Deployment Considerations

### CORS Configuration

If your UI is on a different domain/port, you'll need to configure CORS in `app/main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://yourdomain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Production Deployment

1. **Frontend:**
   - Build static files (React/Vue/etc.)
   - Serve with nginx or host on Vercel/Netlify

2. **Backend:**
   - Use environment variables for configuration
   - Add authentication/rate limiting
   - Use reverse proxy (nginx)
   - Enable HTTPS

3. **Docker Compose for Full Stack:**
   ```yaml
   services:
     api:
       # Your existing API service

     web:
       build: ./web
       ports:
         - "3000:3000"
       depends_on:
         - api
       environment:
         - VITE_API_URL=http://localhost:5555
   ```

---

## Interactive Documentation

The API includes interactive Swagger UI documentation:

```
http://localhost:5555/docs
```

You can test all endpoints directly from this interface!

---

## Next Steps

1. **Choose your frontend framework** (React, Vue, plain HTML)
2. **Set up development environment**
3. **Implement file upload component**
4. **Add API integration**
5. **Test with various audio files**
6. **Add styling and polish**
7. **Deploy and share!**

---

## Troubleshooting

### Common Issues

**CORS Error:**
```
Access to fetch at 'http://localhost:5555' from origin 'http://localhost:3000' has been blocked by CORS
```
**Solution:** Update CORS configuration in `app/main.py`

**Connection Refused:**
```
Error: connect ECONNREFUSED
```
**Solution:** Ensure the API is running with `docker compose up -d`

**File Too Large:**
```
413 Payload Too Large
```
**Solution:** Adjust `MAX_UPLOAD_SIZE_MB` in docker-compose.yml

---

## Support

For issues or questions:
- Check the API logs: `docker compose logs -f`
- Test with the interactive docs: http://localhost:5555/docs
- Use the bash script: `./separate-vocals.sh song.mp3`

Happy building! 🎵
