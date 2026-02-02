# Web UI Quick Reference

Fast reference guide for the Spleeter Web UI development.

---

## Quick Start Commands

```bash
# Start API (Docker)
docker compose up spleeter-api

# Start Frontend (Dev)
cd web && npm run dev

# Full Stack (Docker)
docker compose up --build

# Build for Production
cd web && npm run build

# Type Check
npx tsc --noEmit
```

---

## File Locations

| What You Need | File Location |
|---------------|---------------|
| Main App | `web/src/App.tsx` |
| Components | `web/src/components/` |
| Hooks | `web/src/hooks/` |
| API Client | `web/src/lib/api.ts` |
| Types | `web/src/types/index.ts` |
| Styles | `web/src/index.css` (Tailwind) |
| Dev Config | `web/vite.config.ts` |
| Docker Build | `web/Dockerfile` |
| Nginx Config | `web/nginx.conf` |

---

## Component Quick Reference

### FileUpload
**Purpose**: Drag & drop file upload
**Location**: `src/components/FileUpload.tsx`
**Props**: `onFilesAdded`, `disabled`, `className`

```tsx
<FileUpload
  onFilesAdded={addFiles}
  disabled={processing}
/>
```

### FileList
**Purpose**: Display queued files
**Location**: `src/components/FileList.tsx`
**Props**: `files`, `onRemove`, `onClearAll`, `processing`

```tsx
<FileList
  files={files}
  onRemove={removeFile}
  onClearAll={clearAll}
  processing={processing}
/>
```

### AudioPlayer
**Purpose**: Play audio with controls
**Location**: `src/components/AudioPlayer.tsx`
**Props**: `src`, `label`, `downloadLabel`, `className`

```tsx
<AudioPlayer
  src={vocalsUrl}
  label="Song - Vocals"
  downloadLabel="song-vocals.mp3"
/>
```

### HistoryPanel
**Purpose**: Display processing history
**Location**: `src/components/HistoryPanel.tsx`
**Props**: `history`, `onClear`, `onRemove`, `className`

```tsx
<HistoryPanel
  history={history}
  onClear={clearHistory}
  onRemove={removeFromHistory}
/>
```

### ProgressBar
**Purpose**: Show progress
**Location**: `src/components/ProgressBar.tsx`
**Props**: `progress`, `label`, `showPercentage`, `variant`

```tsx
<ProgressBar
  progress={75}
  label="Processing..."
  showPercentage
/>
```

---

## Hooks Quick Reference

### useAudioUpload
**Purpose**: Manage file upload queue
**Location**: `src/hooks/useAudioUpload.ts`

```typescript
const {
  files,           // AudioFile[]
  processing,      // boolean
  currentFile,     // AudioFile | null
  addFiles,        // (files: File[]) => void
  removeFile,      // (id: string) => void
  clearAll,        // () => void
  processFiles,    // async (onComplete?, onAllComplete?) => void
  getStats,        // () => {total, pending, processing, completed, error}
} = useAudioUpload();
```

### useHistory
**Purpose**: Manage localStorage history
**Location**: `src/hooks/useHistory.ts`

```typescript
const {
  history,              // HistoryItem[]
  loaded,               // boolean
  addToHistory,         // (item) => void
  removeFromHistory,    // (id: string) => void
  clearHistory,         // () => void
} = useHistory();
```

### useProgress
**Purpose**: Track progress
**Location**: `src/hooks/useProgress.ts`

```typescript
const {
  progress,             // number (0-100)
  isProcessing,         // boolean
  startProgress,        // (durationMs) => void
  completeProgress,     // () => void
  resetProgress,        // () => void
  getRemainingTime,     // (totalMs) => string
} = useProgress();
```

---

## Types Quick Reference

### AudioFile
```typescript
interface AudioFile {
  id: string;
  file: File;
  name: string;
  size: number;
  duration?: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
  result?: Blob;
  resultUrl?: string;
}
```

### HistoryItem
```typescript
interface HistoryItem {
  id: string;
  fileName: string;
  originalName: string;
  vocalsUrl: string;
  timestamp: number;
}
```

---

## API Quick Reference

### Upload Audio
```typescript
import { uploadAudio } from './lib/api';

const blob = await uploadAudio(file);
const url = URL.createObjectURL(blob);
```

### Validate File
```typescript
import { validateAudioFile } from './lib/api';

const error = validateAudioFile(file);
if (error) {
  console.error(error);
}
```

### Format File Size
```typescript
import { formatFileSize } from './lib/api';

const size = formatFileSize(bytes); // "5.2 MB"
```

---

## Tailwind Quick Reference

### Colors
```tsx
// Primary gradient
bg-gradient-to-r from-blue-500 to-purple-600

// Status colors
text-green-600    // Success
text-red-600      // Error
text-blue-600     // Info
text-gray-600     // Neutral
```

### Spacing
```tsx
p-4   // padding: 1rem
m-4   // margin: 1rem
gap-4 // gap: 1rem
```

### Layout
```tsx
flex flex-col          // Column layout
grid grid-cols-2       // 2 column grid
lg:grid-cols-3         // 3 columns on large screens
```

### Responsive
```tsx
className="col-span-1 lg:col-span-2"  // 1 col mobile, 2 col desktop
```

---

## Common Tasks

### Add a New Component
```bash
# 1. Create file
touch web/src/components/MyComponent.tsx

# 2. Add component
export function MyComponent({ prop }: { prop: string }) {
  return <div>{prop}</div>;
}

# 3. Use in App.tsx
import { MyComponent } from './components/MyComponent';
```

### Add a New Hook
```bash
# 1. Create file
touch web/src/hooks/useMyHook.ts

# 2. Add hook
export function useMyHook() {
  const [state, setState] = useState(null);
  return { state };
}

# 3. Use in component
import { useMyHook } from './hooks/useMyHook';
```

### Update Styles
```tsx
// Tailwind classes directly in JSX
<div className="bg-blue-500 text-white p-4 rounded-lg">

// Or use utility function
import { cn } from './lib/utils';
<div className={cn('base-class', isActive && 'active-class')}>
```

### Debug State
```tsx
useEffect(() => {
  console.log('Files:', files);
  console.log('Processing:', processing);
}, [files, processing]);
```

---

## Troubleshooting

### Issue: CORS Error
**Fix**: Ensure API is running on port 5555
```bash
curl http://localhost:5555/health
```

### Issue: Styles Not Working
**Fix**: Check Tailwind is configured
```bash
cat web/postcss.config.js
```

### Issue: Build Fails
**Fix**: Clear cache and reinstall
```bash
cd web
rm -rf node_modules package-lock.json dist
npm install
npm run build
```

### Issue: File Upload Fails
**Fix**: Check file is MP3 and < 50MB
```bash
# Check API logs
docker compose logs -f spleeter-api
```

---

## Environment Variables

| Variable | Purpose | Default |
|----------|---------|---------|
| `VITE_API_URL` | API base URL | `http://localhost:5555` |

**File**: `web/.env`

---

## Ports

| Service | Port | URL |
|---------|------|-----|
| Frontend (Dev) | 5173 | http://localhost:5173 |
| Frontend (Prod) | 3000 | http://localhost:3000 |
| API | 5555 | http://localhost:5555 |

---

## Key Dependencies

```json
{
  "react": "^18.x",
  "react-dom": "^18.x",
  "react-dropzone": "file upload",
  "lucide-react": "icons",
  "axios": "HTTP client",
  "clsx": "classnames",
  "tailwind-merge": "merge tailwind classes"
}
```

---

## Git Workflow

```bash
# Status
git status

# Add changes
git add web/src/components/NewComponent.tsx

# Commit
git commit -m "feat: add new component"

# Push
git push
```

---

## Testing Checklist

- [ ] File upload works (drag & drop)
- [ ] File validation (type, size)
- [ ] Batch processing (multiple files)
- [ ] Progress bar updates
- [ ] Audio player works
- [ ] Download vocals works
- [ ] History saves to localStorage
- [ ] History persists on refresh
- [ ] Responsive design (mobile)
- [ ] No console errors

---

**Last Updated**: 2026-02-02
