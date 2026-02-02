# Spleeter Vocal Separator - Web UI Documentation

Complete documentation for the React + Vite web interface for the Spleeter Vocal Separator API.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Project Structure](#project-structure)
5. [Component Architecture](#component-architecture)
6. [State Management](#state-management)
7. [API Integration](#api-integration)
8. [Styling & Design](#styling--design)
9. [Development Workflow](#development-workflow)
10. [Deployment](#deployment)
11. [Troubleshooting](#troubleshooting)
12. [Future Enhancements](#future-enhancements)

---

## Overview

The Web UI is a modern React application built with Vite, TypeScript, and Tailwind CSS that provides a user-friendly interface for the Spleeter Vocal Separator API. Users can upload MP3 files, process them in batches, and download extracted vocal tracks.

### Tech Stack

| Technology | Purpose | Version |
|------------|---------|---------|
| React | UI Framework | 18.x |
| TypeScript | Type Safety | 5.x |
| Vite | Build Tool & Dev Server | 5.x |
| Tailwind CSS | Styling | 4.x |
| React Dropzone | File Upload | Latest |
| Lucide React | Icons | Latest |
| Axios | HTTP Client | Latest |

### Key Design Principles

- **Component-based architecture** - Reusable, self-contained components
- **Type safety** - Full TypeScript coverage
- **Responsive design** - Mobile-first approach with Tailwind CSS
- **Progressive enhancement** - Works without JavaScript, enhanced with it
- **Accessibility** - Semantic HTML and ARIA labels
- **Performance** - Lazy loading, code splitting, memoization

---

## Features

### Core Features

#### 1. Drag & Drop File Upload
- **Location**: `src/components/FileUpload.tsx`
- **Libraries**: `react-dropzone`
- **Features**:
  - Drag and drop support
  - Click to browse files
  - File type validation (MP3 only)
  - File size validation (max 50MB)
  - Visual feedback during drag operations
  - Error display for invalid files

**Validation Rules**:
```typescript
- Accepted types: audio/mpeg, audio/mp3, .mp3 extension
- Maximum size: 50MB (51,200,000 bytes)
- Multiple files supported
```

#### 2. Batch Processing Queue
- **Location**: `src/components/FileList.tsx`
- **Features**:
  - Display all queued files
  - Status indicators (pending, processing, completed, error)
  - Individual file removal
  - Clear all functionality
  - File metadata display (name, size, duration)
  - Progress bars for processing files

**File Status Flow**:
```
pending → processing → completed
                  ↓
                  error
```

#### 3. Progress Tracking
- **Location**: `src/components/ProgressBar.tsx`, `src/hooks/useProgress.ts`
- **Features**:
  - Visual progress bar with gradient
  - Percentage display
  - Time remaining estimates
  - Smooth animations
  - Multiple variants (default, slim)

**Progress Calculation**:
- API doesn't provide real-time progress
- Estimated based on: `file duration × 0.75` (45 seconds per minute)
- Capped at 95% until complete, then jumps to 100%

#### 4. Audio Player
- **Location**: `src/components/AudioPlayer.tsx`
- **Features**:
  - Play/pause controls
  - Volume control
  - Progress seeking
  - Time display (current/total)
  - Download button
  - Two players: original and vocals

**Audio Handling**:
- Uses HTML5 `<audio>` element
- Blob URLs for playback (created with `URL.createObjectURL()`)
- Automatic cleanup to prevent memory leaks

#### 5. Processing History
- **Location**: `src/components/HistoryPanel.tsx`, `src/hooks/useHistory.ts`
- **Features**:
  - Stores processed files in localStorage
  - Persistent across browser sessions
  - Maximum 50 items
  - Download links for vocals
  - Individual item removal
  - Clear all history

**History Data Structure**:
```typescript
interface HistoryItem {
  id: string;              // Unique identifier
  fileName: string;        // Display name
  originalName: string;    // Original file name
  vocalsUrl: string;       // Blob URL for download
  timestamp: number;       // Unix timestamp
}
```

### User Experience Features

#### Responsive Design
- **Breakpoints**: Mobile (default), Tablet (md: 768px), Desktop (lg: 1024px)
- **Grid Layout**: 3-column on desktop, single column on mobile
- **Touch-friendly**: Large tap targets, swipe gestures support

#### Visual Design
- **Color Scheme**: Purple gradient theme (blue-500 to purple-600)
- **Typography**: System font stack for performance
- **Icons**: Lucide React for consistent iconography
- **Shadows**: Subtle elevation for depth
- **Animations**: Smooth transitions (200-300ms)

#### Error Handling
- **User-friendly messages**: Clear error descriptions
- **Visual feedback**: Red error states with icons
- **Recovery options**: Retry buttons, file removal
- **Validation**: Pre-upload checks prevent errors

---

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Client)                     │
│  ┌───────────────────────────────────────────────────┐  │
│  │              React Application (Web UI)            │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  │  │
│  │  │ Components │→ │   Hooks    │→ │    Lib     │  │  │
│  │  └────────────┘  └────────────┘  └────────────┘  │  │
│  └───────────────────────────────────────────────────┘  │
│                          ↓                               │
│                    Vite Dev Server                       │
│                    (Port 5173)                           │
└─────────────────────────────────────────────────────────┘
                          ↓
                   API Proxy (Vite)
                          ↓
┌─────────────────────────────────────────────────────────┐
│              FastAPI Backend (Port 5555)                │
│  ┌───────────────────────────────────────────────────┐  │
│  │              POST /separate-vocals                 │  │
│  │  Receives file → Processes → Returns vocals MP3   │  │
│  └───────────────────────────────────────────────────┘  │
│                                                           │
│              Spleeter ML Model (2stems)                  │
└─────────────────────────────────────────────────────────┘
```

### Data Flow

#### Upload Flow
```
1. User selects file(s)
   ↓
2. FileUpload validates (type, size)
   ↓
3. useAudioUpload.addFiles() updates state
   ↓
4. FileList displays queued files
   ↓
5. User clicks "Process" button
   ↓
6. processFiles() iterates through queue
   ↓
7. For each file:
   a. uploadAudio() sends FormData to API
   b. API returns Blob (vocals MP3)
   c. blobToUrl() creates object URL
   d. Result stored in file state
   e. addToHistory() saves to localStorage
   ↓
8. AudioPlayer displays results
```

#### Progress Estimation Flow
```
1. Processing starts
   ↓
2. useProgress.startProgress(duration × 0.75)
   ↓
3. Interval increments progress every 100ms
   ↓
4. Progress bar updates visually
   ↓
5. Processing completes → progress jumps to 100%
   ↓
6. Auto-resets after 1 second
```

### Component Hierarchy

```
App
├── FileUpload
│   └── Dropzone (react-dropzone)
├── FileList
│   └── FileItem
│       ├── ProgressBar
│       └── StatusIcon
├── ProgressBar (standalone)
├── AudioPlayer
│   ├── Controls (Play/Pause)
│   ├── SeekBar
│   └── VolumeControl
└── HistoryPanel
    └── HistoryItem
```

---

## Project Structure

### Directory Layout

```
web/
├── public/                      # Static assets (served directly)
├── src/
│   ├── assets/                  # Image assets
│   │   └── react.svg
│   ├── components/              # React components
│   │   ├── AudioPlayer.tsx      # Audio player with controls
│   │   ├── FileList.tsx         # Batch file queue
│   │   ├── FileUpload.tsx       # Drag & drop upload zone
│   │   ├── HistoryPanel.tsx     # Processing history
│   │   └── ProgressBar.tsx      # Progress indicator
│   ├── hooks/                   # Custom React hooks
│   │   ├── useAudioUpload.ts    # Upload state management
│   │   ├── useHistory.ts        # LocalStorage history
│   │   └── useProgress.ts       # Progress tracking
│   ├── lib/                     # Utility libraries
│   │   ├── api.ts               # API client & helpers
│   │   └── utils.ts             # General utilities
│   ├── types/                   # TypeScript definitions
│   │   └── index.ts             # Type exports
│   ├── App.tsx                  # Root component
│   ├── main.tsx                 # Application entry point
│   └── index.css                # Global styles + Tailwind
├── index.html                   # HTML template
├── package.json                 # Dependencies & scripts
├── vite.config.ts               # Vite configuration
├── tailwind.config.js           # Tailwind CSS configuration
├── postcss.config.js            # PostCSS configuration
├── tsconfig.json                # TypeScript configuration
├── Dockerfile                   # Production container
├── nginx.conf                   # Nginx configuration
└── .env                         # Environment variables
```

### File Purposes

#### Configuration Files

| File | Purpose |
|------|---------|
| `vite.config.ts` | Vite build settings, dev server config, API proxy |
| `tailwind.config.js` | Tailwind theme, color palette, plugins |
| `postcss.config.js` | PostCSS plugins (@tailwindcss/postcss, autoprefixer) |
| `tsconfig.json` | TypeScript compiler options |
| `package.json` | Dependencies, scripts, metadata |
| `.env` | Environment variables (VITE_API_URL) |
| `Dockerfile` | Multi-stage container build |
| `nginx.conf` | Web server configuration for production |

#### Source Files

| File/Directory | Purpose |
|----------------|---------|
| `main.tsx` | Application entry point, React root render |
| `App.tsx` | Root component, layout, main orchestration |
| `components/` | UI components (presentational + container) |
| `hooks/` | Custom React hooks for state management |
| `lib/` | Business logic, API client, utilities |
| `types/` | TypeScript interfaces and types |

---

## Component Architecture

### Component Design Patterns

#### 1. Presentation vs Container Components

**Presentational Components** (UI only):
- `ProgressBar.tsx` - Display progress, no state
- `AudioPlayer.tsx` - Audio controls, local state only
- `HistoryPanel.tsx` - Display history, callbacks for actions

**Container Components** (state + logic):
- `FileUpload.tsx` - Dropzone logic, validation
- `FileList.tsx` - Queue management, file operations
- `App.tsx` - Application state, orchestration

#### 2. Custom Hooks Pattern

Each hook encapsulates a specific domain:

```typescript
// useAudioUpload - File upload and processing
const { files, addFiles, processFiles } = useAudioUpload();

// useHistory - LocalStorage persistence
const { history, addToHistory, clearHistory } = useHistory();

// useProgress - Progress tracking
const { progress, startProgress, completeProgress } = useProgress();
```

### Component Details

#### FileUpload Component

**Props**:
```typescript
interface FileUploadProps {
  onFilesAdded: (files: File[]) => void;
  disabled?: boolean;
  className?: string;
}
```

**Responsibilities**:
- Render dropzone with `react-dropzone`
- Validate files on drop
- Show visual feedback during drag operations
- Display validation errors

**State**:
- `error` - Current validation error message

**Events**:
- `onDrop` - Handle dropped/selected files
- Validation checks before calling `onFilesAdded`

#### FileList Component

**Props**:
```typescript
interface FileListProps {
  files: AudioFile[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
  processing?: boolean;
  className?: string;
}
```

**Responsibilities**:
- Display queued files in a list
- Show file status and progress
- Enable individual file removal
- Enable clearing all files

**Rendering**:
- Maps over `files` array
- Conditional rendering based on file status
- Status icons for visual feedback

#### AudioPlayer Component

**Props**:
```typescript
interface AudioPlayerProps {
  src: string;
  label: string;
  downloadLabel?: string;
  className?: string;
}
```

**Responsibilities**:
- Play/pause audio
- Volume control
- Progress seeking
- Download functionality

**State**:
- `isPlaying` - Play/pause state
- `duration` - Audio duration
- `currentTime` - Current playback position
- `volume` - Volume level (0-1)

**Effects**:
- `useEffect` for audio event listeners (timeupdate, loadedmetadata, ended)
- Cleanup on unmount

#### HistoryPanel Component

**Props**:
```typescript
interface HistoryPanelProps {
  history: HistoryItem[];
  onClear: () => void;
  onRemove: (id: string) => void;
  className?: string;
}
```

**Responsibilities**:
- Display processed files history
- Enable downloading vocals
- Enable removing individual items
- Enable clearing all history

**Empty State**:
- Shows "No processed files yet" when history is empty

#### ProgressBar Component

**Props**:
```typescript
interface ProgressBarProps {
  progress: number;
  label?: string;
  showPercentage?: boolean;
  className?: string;
  variant?: 'default' | 'slim';
}
```

**Responsibilities**:
- Display visual progress bar
- Show percentage text
- Show label text
- Animate progress changes

**Features**:
- Gradient fill (blue to purple)
- Smooth transitions (300ms)
- Animated pulse effect
- Two variants (default, slim)

---

## State Management

### State Strategy

The application uses **React hooks** for state management, following these principles:

1. **Co-locate state** with components that use it
2. **Lift state up** when shared by multiple components
3. **Custom hooks** for reusable stateful logic
4. **LocalStorage** for persistence (history)

### State Flow Diagram

```
┌────────────────────────────────────────────────────────────┐
│                        App.tsx                              │
│  ┌─────────────────────────────────────────────────────┐  │
│  │              useAudioUpload Hook                     │  │
│  │  • files: AudioFile[]                               │  │
│  │  • processing: boolean                              │  │
│  │  • addFiles(), removeFile(), processFiles()        │  │
│  └─────────────────────────────────────────────────────┘  │
│                          ↓                                  │
│  ┌─────────────────────────────────────────────────────┐  │
│  │                useHistory Hook                       │  │
│  │  • history: HistoryItem[]                           │  │
│  │  • addToHistory(), clearHistory()                   │  │
│  │  • Syncs with localStorage                          │  │
│  └─────────────────────────────────────────────────────┘  │
│                          ↓                                  │
│  ┌─────────────────────────────────────────────────────┐  │
│  │               useProgress Hook                       │  │
│  │  • progress: number (0-100)                         │  │
│  │  • startProgress(), completeProgress()             │  │
│  └─────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
         ↓                ↓                ↓
    FileUpload       FileList         HistoryPanel
```

### Hook Details

#### useAudioUpload Hook

**Purpose**: Manage file upload queue and processing

**State**:
```typescript
files: AudioFile[]              // All uploaded files
processing: boolean             // Is batch processing active?
currentFileId: string | null    // Currently processing file
```

**Functions**:
```typescript
addFiles(newFiles: File[])           // Add files to queue
removeFile(id: string)               // Remove single file
clearAll()                           // Remove all files
processFiles(onComplete)             // Process all pending files
processFile(id, onProgress)          // Process single file
getStats()                           // Get queue statistics
```

**File State Machine**:
```
pending → processing → completed
                    ↓
                    error
```

**AudioFile Interface**:
```typescript
interface AudioFile {
  id: string;                      // Unique ID
  file: File;                      // Original File object
  name: string;                    // File name
  size: number;                    // File size in bytes
  duration?: number;               // Audio duration (seconds)
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;                // 0-100
  error?: string;                  // Error message
  result?: Blob;                   // Processed audio blob
  resultUrl?: string;              // Object URL for playback
}
```

#### useHistory Hook

**Purpose**: Manage processing history in localStorage

**State**:
```typescript
history: HistoryItem[]    // Processed files history
loaded: boolean           // Has localStorage loaded?
```

**Functions**:
```typescript
addToHistory(item)        // Add item to history
removeFromHistory(id)     // Remove item from history
clearHistory()            // Clear all history
```

**Storage**:
- Key: `'spleeter_history'`
- Format: JSON array of HistoryItem
- Max items: 50 (oldest removed)
- Persistence: Across browser sessions

**HistoryItem Interface**:
```typescript
interface HistoryItem {
  id: string;              // Unique ID
  fileName: string;        // Display name (with -vocals suffix)
  originalName: string;    // Original file name
  vocalsUrl: string;       // Blob URL for download
  timestamp: number;       // Unix timestamp (ms)
}
```

#### useProgress Hook

**Purpose**: Track and animate progress

**State**:
```typescript
progress: number          // Current progress (0-100)
isProcessing: boolean     // Is processing active?
```

**Functions**:
```typescript
startProgress(durationMs)     // Start progress animation
completeProgress()            // Complete (set to 100%)
resetProgress()               // Reset to 0
setProgressValue(value)       // Set manually
getRemainingTime(totalMs)     // Get time remaining string
```

**Animation**:
- Updates every 100ms
- Calculates increment: `100 / (duration / 100)`
- Caps at 95% until `completeProgress()` called
- Resets to 0 after 1 second at 100%

---

## API Integration

### API Client

**Location**: `src/lib/api.ts`

**Base URL**:
```typescript
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5555';
```

### Endpoints

#### POST /separate-vocals

**Purpose**: Extract vocals from uploaded MP3

**Request**:
```typescript
const formData = new FormData();
formData.append('file', file);

const response = await fetch(`${API_BASE}/separate-vocals`, {
  method: 'POST',
  body: formData,
});
```

**Response**:
- Success: `Blob` (MP3 file - vocals only)
- Error: JSON with `{ detail: string }`

**Error Handling**:
```typescript
if (!response.ok) {
  const errorData = await response.json();
  throw new ApiError(errorData.detail, response.status);
}
```

#### GET /health

**Purpose**: Check API health status

**Response**:
```json
{
  "status": "healthy",
  "service": "spleeter-vocal-api"
}
```

#### GET /

**Purpose**: Get API information and documentation

**Response**: JSON with API metadata

### API Proxy (Development)

**Vite Configuration** (`vite.config.ts`):
```typescript
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:5555',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
}
```

**Usage**:
- In dev: `fetch('/api/health')` → `http://localhost:5555/health`
- In prod: `fetch('http://localhost:5555/health')`

### Error Handling

**ApiError Class**:
```typescript
export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = message;
  }
}
```

**Error Display**:
- Caught in `useAudioUpload.processFiles()`
- Stored in `AudioFile.error`
- Displayed in `FileList` component

### File Validation

**Client-side validation** (before upload):
```typescript
export function validateAudioFile(file: File): string | null {
  const validTypes = ['audio/mpeg', 'audio/mp3'];
  const maxSize = 50 * 1024 * 1024; // 50MB

  if (!validTypes.includes(file.type) && !file.name.endsWith('.mp3')) {
    return 'Only MP3 files are supported';
  }

  if (file.size > maxSize) {
    return 'File size must be less than 50MB';
  }

  return null;
}
```

**Server-side validation** (handled by API):
- File type checking
- File size limits
- Malformed file detection

---

## Styling & Design

### Tailwind CSS Configuration

**Location**: `tailwind.config.js`

**Custom Theme**:
```javascript
theme: {
  extend: {
    colors: {
      primary: {
        50: '#f0f9ff',
        100: '#e0f2fe',
        // ... (full color scale)
        900: '#0c4a6e',
      },
    },
    animation: {
      'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
    },
  },
}
```

### Design System

#### Colors

| Color | Usage | Tailwind Class |
|-------|-------|----------------|
| Purple Gradient | Primary action, header | `bg-gradient-to-r from-blue-500 to-purple-600` |
| Gray Scale | Text, borders, backgrounds | `gray-50` to `gray-900` |
| Blue | Links, info states | `blue-500` to `blue-700` |
| Green | Success states, completed | `green-500` to `green-700` |
| Red | Error states, destructive | `red-500` to `red-700` |

#### Typography

**Font Family**: System font stack
```css
font-family: system-ui, -apple-system, BlinkMacSystemFont,
             'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
```

**Sizes**:
- Heading: `text-4xl` (header), `text-lg` (section titles)
- Body: `text-base` (default), `text-sm` (secondary)
- Small: `text-xs` (metadata, captions)

#### Spacing

**Scale**: Tailwind's default (4px base unit)
- Container padding: `p-4` to `p-6`
- Gap between elements: `gap-3` to `gap-6`
- Margin: `mb-4`, `mt-2`, etc.

#### Components

**Buttons**:
```tsx
// Primary action
className="bg-gradient-to-r from-blue-600 to-purple-600 text-white
           py-4 px-6 rounded-xl font-semibold shadow-lg hover:shadow-xl"

// Secondary action
className="px-3 py-1.5 text-sm text-gray-600 hover:text-blue-600
           hover:bg-blue-50 rounded-lg"

// Destructive action
className="text-gray-400 hover:text-red-600 hover:bg-red-50"
```

**Cards**:
```tsx
className="bg-white rounded-xl shadow-lg overflow-hidden"
```

**Inputs**:
```tsx
className="w-full px-4 py-2 border border-gray-300 rounded-lg
           focus:ring-2 focus:ring-blue-500 focus:border-transparent"
```

### Responsive Design

**Breakpoints**:
```tsx
// Mobile (default)
<div className="flex flex-col">  // Stack vertically

// Tablet (768px+)
<div className="md:grid md:grid-cols-2">

// Desktop (1024px+)
<div className="lg:grid lg:grid-cols-3">
```

**Example**:
```tsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  <div className="lg:col-span-2">  <!-- Main content -->
  <div className="lg:col-span-1">  <!-- Sidebar -->
</div>
```

### Animations

**Pulse** (processing indicator):
```tsx
className="animate-pulse-slow"
```

**Spin** (loading):
```tsx
className="animate-spin"
```

**Bounce** (drop zone):
```tsx
className="animate-bounce"
```

**Transitions**:
```tsx
className="transition-all duration-300 ease-out"
```

---

## Development Workflow

### Getting Started

#### Prerequisites
- Node.js 18+ and npm
- API running on port 5555 (Docker or local)

#### Installation

```bash
cd web
npm install
```

#### Development Server

```bash
# Terminal 1: Start API
docker compose up spleeter-api

# Terminal 2: Start frontend
cd web
npm run dev
```

Open: http://localhost:5173

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (port 5173) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run TypeScript check |

### File Watch & Hot Reload

Vite provides:
- **Instant HMR** (Hot Module Replacement) for React components
- **Fast refresh** - preserves component state on edit
- **CSS updates** without full reload

**What triggers reload**:
- Edit `.tsx`, `.ts` files → Component reload
- Edit `.css` files → Style injection
- Edit `vite.config.ts` → Server restart

### Type Safety

**TypeScript Checking**:
```bash
npx tsc --noEmit
```

**Type Definitions**:
- All components typed
- Props interfaces defined
- No `any` types (except external libraries)

### Code Organization

**Adding a New Component**:
```bash
# 1. Create component file
touch src/components/MyComponent.tsx

# 2. Create types (if complex)
# src/types/index.ts
export interface MyComponentProps { ... }

# 3. Import in App.tsx or parent component
import { MyComponent } from './components/MyComponent';
```

**Adding a New Hook**:
```bash
# 1. Create hook file
touch src/hooks/useMyHook.ts

# 2. Export hook
export function useMyHook() { ... }

# 3. Import in component
import { useMyHook } from './hooks/useMyHook';
```

### Testing (Future)

**Planned testing setup**:
```bash
# Unit tests (Jest + React Testing Library)
npm test

# E2E tests (Playwright)
npm run test:e2e
```

---

## Deployment

### Development Deployment

**Vite Dev Server**:
```bash
npm run dev
# → http://localhost:5173
```

Features:
- Hot module replacement
- Source maps
- API proxy to backend

### Production Build

**Build Command**:
```bash
npm run build
```

**Output**: `dist/` directory
```
dist/
├── index.html
└── assets/
    ├── index-[hash].css
    └── index-[hash].js
```

**Build Features**:
- Minified CSS and JS
- Tree-shaking (remove unused code)
- Asset hashing (cache busting)
- Gzip compression calculated

### Docker Deployment

**Multi-stage Build** (`Dockerfile`):

**Stage 1: Build**
```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
```

**Stage 2: Production**
```dockerfile
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
```

**Build Image**:
```bash
docker build -t spleeter-web:latest -f Dockerfile ..
```

### Docker Compose

**Full Stack** (API + Web):
```bash
docker compose up --build
```

**Web Only** (if API already running):
```bash
docker compose up web
```

**Services**:
| Service | Port | URL |
|---------|------|-----|
| spleeter-api | 5555 | http://localhost:5555 |
| web | 3000 | http://localhost:3000 |

### Environment Variables

**Development** (`.env`):
```env
VITE_API_URL=http://localhost:5555
```

**Production** (docker-compose.yml):
```yaml
environment:
  - VITE_API_URL=http://localhost:5555
```

**Note**: Variables must be prefixed with `VITE_` to be available in client code.

### Nginx Configuration

**Location**: `nginx.conf`

**Key Settings**:
```nginx
server {
    listen 3000;
    root /usr/share/nginx/html;
    index index.html;

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Performance Optimization

**Build Optimizations**:
- Code splitting (automatic with Vite)
- Lazy loading routes (future)
- Tree shaking
- Asset minification
- Gzip compression

**Runtime Optimizations**:
- Memoization with `useMemo`, `useCallback`
- Virtualization for long lists (future)
- Image optimization (future)
- CDN for static assets (future)

---

## Troubleshooting

### Common Issues

#### Issue 1: "Failed to fetch" / CORS Errors

**Symptoms**:
- Browser console shows CORS errors
- Uploads fail immediately

**Solutions**:
1. Check API is running: `curl http://localhost:5555/health`
2. Verify Vite proxy in `vite.config.ts`
3. Check API CORS settings in `app/main.py`

**Debug**:
```bash
# Check API logs
docker compose logs spleeter-api

# Check network tab in browser DevTools
```

#### Issue 2: Build Fails

**Symptoms**:
- `npm run build` exits with error
- TypeScript errors

**Solutions**:
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json dist
npm install

# Type check
npx tsc --noEmit

# Check specific errors
npm run build 2>&1 | grep error
```

#### Issue 3: Tailwind Styles Not Working

**Symptoms**:
- Page looks unstyled
- Classes not applied

**Solutions**:
1. Check `postcss.config.js` has `@tailwindcss/postcss`
2. Verify `index.css` has Tailwind directives
3. Rebuild: `npm run build`

**Debug**:
```bash
# Check PostCSS config
cat postcss.config.js

# Check index.css
head -5 src/index.css
```

#### Issue 4: Docker Build Slow/Fails

**Symptoms**:
- Build takes very long
- Out of memory errors
- Network timeouts

**Solutions**:
```bash
# Use BuildKit (faster)
DOCKER_BUILDKIT=1 docker build -t spleeter-web .

# Clear Docker cache
docker builder prune

# Check disk space
df -h
```

#### Issue 5: File Upload Fails

**Symptoms**:
- File rejected for no reason
- "File too large" error for valid files

**Solutions**:
1. Check file is MP3 format
2. Verify file size < 50MB
3. Check API logs: `docker compose logs -f spleeter-api`

**Debug**:
```bash
# Test API directly
curl -X POST http://localhost:5555/separate-vocals \
  -F "file=@test.mp3" -o output.mp3
```

### Performance Issues

#### Slow Page Load

**Check**:
```bash
# Build size
ls -lh dist/assets/*.js

# Run Lighthouse in Chrome DevTools
```

**Optimize**:
- Enable gzip compression in Nginx
- Use CDN for static assets
- Lazy load routes
- Optimize images

#### High Memory Usage

**Check**:
```bash
# Browser memory profiler
# Chrome DevTools → Performance → Memory
```

**Optimize**:
- Revoke object URLs after use
- Clean up event listeners
- Avoid memory leaks in closures

### Debugging Tips

**React DevTools**:
- Install browser extension
- Inspect component props and state
- Profile component renders

**Browser Console**:
```javascript
// Check API base URL
console.log(import.meta.env.VITE_API_URL)

// Check localStorage
console.log(JSON.parse(localStorage.getItem('spleeter_history')))

// Check file objects
document.querySelectorAll('input[type="file"]')
```

**Network Tab**:
- Inspect API requests
- Check response sizes
- Monitor timing

---

## Future Enhancements

### Planned Features

#### 1. YouTube Integration (Priority: High)

**User Story**: As a user, I want to paste a YouTube link and get vocals directly without downloading the MP3 first.

**Implementation**:
```
Frontend:
- Add YouTubeInput.tsx component
- URL input field + thumbnail preview
- Get video info via YouTube API

Backend:
- POST /separate-youtube endpoint
- yt-dlp for audio extraction
- Process with Spleeter

Flow:
User pastes URL → Backend downloads → Extract vocals → Return MP3
```

**Files to Create**:
- `app/youtube_downloader.py` - yt-dlp wrapper
- `src/components/YouTubeInput.tsx` - URL input UI

**Files to Modify**:
- `app/main.py` - Add `/separate-youtube` endpoint
- `src/App.tsx` - Add YouTube mode toggle
- `requirements.txt` - Add `yt-dlp`

#### 2. Real-time WebSocket Progress

**Current**: Progress is estimated client-side
**Future**: Real progress updates from server

**Implementation**:
```
Backend:
- WebSocket endpoint: ws://localhost:5555/ws/process/{job_id}
- Emit progress events during processing

Frontend:
- WebSocket client connection
- Real-time progress bar updates
- Processing logs display
```

#### 3. Multiple Stem Separation

**Current**: 2-stems (vocals + accompaniment)
**Future**: 4-stems (vocals, drums, bass, other)

**Implementation**:
- Add stem selection UI (checkboxes)
- API parameter: `stems=[2,4,5]`
- Download each stem separately
- Mix and match stems

#### 4. User Accounts & Cloud Storage

**Features**:
- User registration/login
- Save processing history in cloud
- Share vocal extraction links
- Download history across devices

**Implementation**:
```
Backend:
- User authentication (JWT)
- Database (PostgreSQL/MongoDB)
- Cloud storage (S3/R2)

Frontend:
- Login/Register forms
- Account dashboard
- Shared library
```

#### 5. Advanced Audio Formats

**Current**: MP3 only
**Future**: FLAC, WAV, M4A, OGG

**Implementation**:
- Update file validation
- Add format converter
- Quality settings (bitrate, sample rate)

#### 6. Payment Integration

**Monetization**:
- Free tier: 5 files/day, 2-stems only
- Paid tier: Unlimited, 4/5-stems
- API access for developers

**Implementation**:
```
Payment Gateway: Stripe/PayPal
- Subscription management
- Usage tracking
- API key generation
```

#### 7. Playlist Processing

**Features**:
- Upload multiple URLs (YouTube, Spotify)
- Batch processing queue
- Download all vocals as ZIP

#### 8. Audio Waveform Visualization

**Features**:
- Show waveform before/after
- Visual comparison
- Timeline scrubbing

**Libraries**:
- `wavesurfer.js`
- `peaks.js`

### Technical Improvements

#### 1. Testing

**Unit Tests**:
```bash
# Jest + React Testing Library
npm test

# Coverage report
npm test -- --coverage
```

**E2E Tests**:
```bash
# Playwright
npm run test:e2e

# Test scenarios:
- File upload
- Progress tracking
- Download vocals
- History persistence
- Error handling
```

#### 2. Performance Monitoring

**Tools**:
- Vite Bundle Analyzer
- Web Vitals (LCP, FID, CLS)
- Sentry (error tracking)

#### 3. CI/CD Pipeline

**GitHub Actions**:
```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    - Run linter
    - Run type check
    - Run tests
  build:
    - Build Docker image
    - Run security scan
    - Deploy to staging
```

#### 4. Accessibility (a11y)

**Improvements**:
- ARIA labels for all interactive elements
- Keyboard navigation (Tab, Enter, Escape)
- Screen reader testing
- High contrast mode support
- Focus indicators

**Tools**:
- `eslint-plugin-jsx-a11y`
- axe DevTools
- Lighthouse Accessibility Audit

#### 5. Internationalization (i18n)

**Languages**: English, Spanish, French, German, Japanese

**Implementation**:
```bash
npm install react-i18next i18next
```

**Files**:
```
src/
├── locales/
│   ├── en.json
│   ├── es.json
│   └── ...
└── i18n.ts
```

#### 6. Offline Support (PWA)

**Features**:
- Service Worker
- Offline page
- Background sync
- Install as app

**Implementation**:
```bash
npm install vite-plugin-pwa
```

---

## API Reference

### useAudioUpload Hook

**Returns**:
```typescript
{
  files: AudioFile[];                    // All uploaded files
  processing: boolean;                   // Is batch processing?
  currentFile: AudioFile | null;         // Currently processing file
  addFiles: (files: File[]) => void;     // Add files to queue
  removeFile: (id: string) => void;      // Remove file from queue
  clearAll: () => void;                  // Remove all files
  processFiles: (                         // Process all pending files
    onFileComplete?: (file: AudioFile) => void,
    onAllComplete?: () => void
  ) => Promise<void>;
  processFile: (                          // Process single file
    id: string,
    onProgress?: (progress: number) => void
  ) => Promise<void>;
  getStats: () => {                      // Get queue statistics
    total: number;
    pending: number;
    processing: number;
    completed: number;
    error: number;
  };
}
```

### useHistory Hook

**Returns**:
```typescript
{
  history: HistoryItem[];           // Processed files history
  loaded: boolean;                  // Has localStorage loaded?
  addToHistory: (                    // Add item to history
    item: Omit<HistoryItem, 'id' | 'timestamp'>
  ) => void;
  removeFromHistory: (id: string) => void;  // Remove item
  clearHistory: () => void;                // Clear all
}
```

### useProgress Hook

**Returns**:
```typescript
{
  progress: number;                   // Current progress (0-100)
  isProcessing: boolean;              // Is processing active?
  startProgress: (durationMs: number) => void;  // Start animation
  completeProgress: () => void;       // Complete (set to 100%)
  resetProgress: () => void;          // Reset to 0
  setProgressValue: (value: number) => void;  // Set manually
  getRemainingTime: (totalDurationMs: number) => string;  // Get time remaining
}
```

### API Functions

**uploadAudio**:
```typescript
uploadAudio(file: File): Promise<Blob>
```
Uploads MP3 file, returns vocals Blob.

**checkHealth**:
```typescript
checkHealth(): Promise<boolean>
```
Returns true if API is healthy.

**getApiInfo**:
```typescript
getApiInfo(): Promise<any>
```
Returns API metadata.

**validateAudioFile**:
```typescript
validateAudioFile(file: File): string | null
```
Returns error message if invalid, null if valid.

**formatFileSize**:
```typescript
formatFileSize(bytes: number): string
```
Returns formatted string (e.g., "5.2 MB").

**estimateProcessingTime**:
```typescript
estimateProcessingTime(durationSeconds?: number): number
```
Returns estimated processing time in seconds.

---

## Contributing

### Code Style

**TypeScript**:
- Use interfaces for object shapes
- Use type aliases for unions/primitives
- Avoid `any` - use `unknown` if needed
- Enable strict mode

**React**:
- Functional components with hooks
- Props interfaces for components
- Memoization for expensive computations
- Cleanup in useEffect returns

**Naming Conventions**:
- Components: PascalCase (`AudioPlayer.tsx`)
- Hooks: camelCase with `use` prefix (`useAudioUpload.ts`)
- Functions: camelCase (`formatFileSize`)
- Constants: UPPER_SNAKE_CASE (`API_BASE`)
- Interfaces: PascalCase (`AudioFile`)

**File Organization**:
- One component per file
- Co-locate related files
- Keep files under 300 lines
- Extract utilities to `lib/`

### Git Workflow

**Branch Naming**:
- `feature/youtube-integration`
- `fix/upload-error-handling`
- `refactor/component-structure`

**Commit Messages**:
```
feat: add YouTube URL input component
fix: resolve progress bar animation issue
docs: update API integration documentation
refactor: extract audio player logic to hook
test: add unit tests for useAudioUpload
```

**Pull Request Template**:
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Manual testing completed
- [ ] E2E tests pass

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added to complex code
- [ ] Documentation updated
```

---

## License

This project is part of the Spleeter Vocal Separator. Refer to the main repository for licensing information.

---

## Support

For issues, questions, or contributions:
1. Check this documentation first
2. Review the API docs at `http://localhost:5555` (when running)
3. Check existing GitHub issues
4. Create a new issue with details

---

**Last Updated**: 2026-02-02
**Version**: 1.0.0
