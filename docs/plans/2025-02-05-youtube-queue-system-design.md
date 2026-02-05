# YouTube Queue System Design

**Date:** 2025-02-05
**Status:** Ready for Implementation

## Overview

Design a queue system for YouTube downloads that allows users to add multiple YouTube URLs to a shared processing queue with file uploads. Items are processed automatically in sequence, with vocal extraction occurring after each download completes.

## Requirements

- Users can add multiple YouTube URLs to a queue
- YouTube downloads and file uploads share the same unified queue
- Each URL is added one at a time via single input with Add button
- YouTube items have subtle visual distinction (icon + color accent)
- Queue processes items sequentially with automatic vocal extraction
- Error handling for invalid/unavailable URLs

## Architecture

### Queue Data Structure

Extended `QueueItem` interface in `useAudioUpload` hook:

```typescript
interface QueueItem {
  id: string;
  sourceType: 'file' | 'youtube';
  name: string;

  // File upload fields
  file?: File;

  // YouTube fields
  youtubeUrl?: string;
  metadata?: {
    title: string;
    uploader?: string;
    duration?: string;
  };

  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
  result?: Blob;
  resultUrl?: string;
}
```

### Backend Components

**New API Endpoint:**

`GET /youtube-metadata?url=<URL>`

- Fetches video metadata without downloading audio
- Uses yt-dlp with `--skip-download` and `--print-json`
- Returns: `{ title, uploader, duration, thumbnail }`
- 400 for invalid URL format
- 404/500 for unavailable videos

**Existing Endpoint (No Changes):**

`POST /download-youtube-audio`
- Already returns MP3 blob for vocal extraction

## Component Design

### YouTubeDownload Component (Refactored)

**Purpose:** Add YouTube URLs to shared queue (no longer processes downloads)

**UI Elements:**
1. Single text input for YouTube URL (always visible)
2. "Add to Queue" button alongside input
3. Enter key support for quick add
4. Brief loading state: "Fetching video info..."
5. Inline error display with retry option
6. Success flash animation when added

**State Management:**
- Minimal state (just input value and loading status)
- Calls `addYouTubeUrl()` from useAudioUpload hook
- No download/processing state (moved to queue)

**Workflow:**
1. User enters URL → client-side validation
2. Click "Add to Queue" → fetch metadata
3. On success → add to queue, clear input
4. On error → show message, keep URL for editing

### FileList Component (Enhanced)

**Visual Distinctions for YouTube Items:**

- **Icon:** YouTube icon (red) instead of music icon
- **Color accent:** Red progress bar (instead of default white)
- **Display text:** Video title from metadata (truncated if needed)
- **Subtitle:** Channel name if available

**Conditional Rendering:**
```tsx
{item.sourceType === 'youtube' ? (
  <YoutubeIcon className="text-red-500" />
) : (
  <MusicIcon className="text-white" />
)}
```

**Progress Labels:**
- YouTube: "Downloading audio..." → "Extracting vocals..."
- Files: "Uploading..." → "Extracting vocals..."

## Data Flow

### Adding YouTube URL to Queue

```
User Input
  ↓
[Client] Validate URL format (regex)
  ↓ (valid)
[Backend] GET /youtube-metadata?url=<URL>
  ↓ (success)
[Client] addYouTubeUrl(url, metadata)
  ↓
[Hook] Create QueueItem with sourceType: 'youtube'
  ↓
[UI] Item appears in FileList with YouTube icon
```

### Processing Queue

```
User clicks "Start Extraction"
  ↓
[Hook] processFiles() iterates queue
  ↓
For each item:
  ├─ sourceType === 'file'
  │   └─ POST /upload with File object
  │
  └─ sourceType === 'youtube'
      ├─ POST /download-youtube-audio
      │   ↓ (returns MP3 blob)
      ├─ Create File from blob
      └─ POST /upload with File
  ↓
[Backend] Spleeter extracts vocals
  ↓
[UI] Result added to history, displayed in results
```

## Error Handling

### URL Validation Errors
- **Trigger:** Client-side regex fails
- **Display:** Inline error "Please enter a valid YouTube URL"
- **Action:** Input stays focused, no network call

### Metadata Fetch Failures
- **Trigger:** `/youtube-metadata` returns error
- **Display:** "Could not fetch video info. The video may be private or unavailable."
- **Actions:** Retry button, URL remains for editing

### Queue Processing Errors
- **Trigger:** Download or extraction fails during processing
- **Display:** Error icon and message in FileList item
- **Actions:** "Retry" and "Remove" buttons
- **Behavior:** Continue processing remaining items (fail-fast per item)

### Progress Updates

**YouTube items:**
- 0-30%: Downloading audio from YouTube...
- 30-70%: Extracting vocals...
- 100%: Complete

**File items:**
- 0-50%: Uploading file...
- 50-100%: Extracting vocals...

## Implementation Plan

### Backend Changes (`app/`)

**File:** `app/main.py`

Add new endpoint:
```python
from pydantic import BaseModel
from typing import Optional

class YouTubeMetadata(BaseModel):
    title: str
    uploader: Optional[str] = None
    duration: Optional[str] = None

@app.get("/youtube-metadata")
async def get_youtube_metadata(url: str):
    """Fetch YouTube video metadata without downloading."""
    # Implementation using yt-dlp --skip-download
```

**File:** `app/youtube_downloader.py`

Add metadata extraction function:
```python
def get_video_metadata(url: str) -> YouTubeMetadata:
    """Extract metadata without downloading audio."""
    # Use yt-dlp with --skip-download and --print-json
```

### Frontend Changes (`web/src/`)

**File:** `web/src/hooks/useAudioUpload.ts`

- Extend `QueueItem` interface with new fields
- Add `addYouTubeUrl(url: string, metadata: YouTubeMetadata)` function
- Modify `processFiles()` to handle YouTube items:
  - Check `item.sourceType`
  - If 'youtube', download blob first, then upload
  - If 'file', upload directly

**File:** `web/src/components/YouTubeDownload.tsx`

- Remove all download/processing state (status, progress, result, etc.)
- Simplify to input + add button UI
- Add metadata fetch loading state
- Call `addYouTubeUrl()` on success
- Remove AudioPlayer and result display sections
- Keep URL validation and error handling

**File:** `web/src/components/FileList.tsx`

- Add conditional rendering for icons based on `sourceType`
- Apply red accent color for YouTube items
- Display video title from `metadata.title`
- Add channel name subtitle if `metadata.uploader` exists
- Update progress labels to distinguish YouTube vs files

**File:** `web/src/lib/api.ts`

Add new function:
```typescript
export async function getYouTubeMetadata(
  url: string
): Promise<YouTubeMetadata> {
  const response = await fetch(
    `/youtube-metadata?url=${encodeURIComponent(url)}`
  );
  if (!response.ok) throw new ApiError(...);
  return response.json();
}
```

**File:** `web/src/App.tsx`

- No changes needed - queue management remains the same

## Testing Strategy

### Frontend Tests

1. **YouTubeDownload Component**
   - URL validation with various formats
   - Add button triggers metadata fetch
   - Loading state displays correctly
   - Success adds item to queue
   - Error states with retry option
   - Enter key submits

2. **FileList Component**
   - YouTube items render with YouTube icon
   - Red accent color applied
   - Video title displays (truncated if needed)
   - Progress labels correct for each type
   - Error states allow retry/remove

3. **Integration**
   - Add multiple YouTube URLs
   - Mix YouTube and file uploads
   - Process mixed queue successfully
   - Verify results in history

### Backend Tests

1. **`/youtube-metadata` Endpoint**
   - Returns metadata for valid URLs
   - 400 for invalid format
   - 404/500 for unavailable videos
   - All required fields present

2. **Queue Processing**
   - YouTube URL downloads MP3
   - Blob processed by upload endpoint
   - Errors don't crash processor

### Manual Testing

- Test various YouTube URL formats (watch, shorts, youtu.be)
- Test with private/unavailable videos
- Test queue with 5+ mixed items
- Verify no conflicts during concurrent processing

## Success Criteria

- ✅ Users can add YouTube URLs to shared queue
- ✅ YouTube and file items process together
- ✅ Visual distinction between item types
- ✅ Metadata fetch works without downloading
- ✅ Queue processes items sequentially
- ✅ Errors handled gracefully with retry option
- ✅ Results appear in history panel
- ✅ All existing functionality preserved

## Related Documentation

- YouTube Integration Summary: `docs/YOUTUBE_INTEGRATION_SUMMARY.md`
- Original YouTube Download Design: `docs/plans/2025-02-04-youtube-download-endpoint-design.md`
- YouTube Vocal Extraction Design: `docs/plans/2025-02-02-youtube-vocal-extraction-design.md`
