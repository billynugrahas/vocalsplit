# Tabbed Input Area Design

**Date:** 2026-02-15
**Status:** Approved

## Problem Statement

The current UI presents users with two competing primary actions:
- Upload box
- YouTube download box

This creates cognitive load and decision paralysis for first-time users: "What should I do first?"

## Solution

Consolidate the two input methods into a single tabbed container with "Upload File" and "YouTube Link" tabs.

## Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Interaction pattern | Tabs | Cleaner than stacked sections |
| Default tab | Upload File | Primary use case for most users |
| Tab styling | Neon/glow | Matches existing Card "neon" variant |
| Queue behavior | Unified | Both inputs go to same queue (no change) |
| Feature badges | Stay as-is | Social proof remains below header |
| History panel | Stay in right column | 3-column layout unchanged |
| Mobile behavior | Keep current | Tabs stack, content responsive as before |

## Component Structure

### New: TabSwitcher (optional reusable component)
- Props: `tabs: string[]`, `activeTab: string`, `onTabChange: (tab: string) => void`
- Neon/glow active state styling

### Modified: App.tsx
- Add `activeTab` state
- Replace two stacked sections with tabbed container
- Render FileUpload or YouTubeDownload based on active tab

### Unchanged
- FileUpload.tsx
- YouTubeDownload.tsx
- useAudioUpload.ts hook
- Backend API

## Visual Design

### Tab Strip
- Container: Full-width, `bg-white/5`, `border-b border-white/10`, backdrop blur
- Inactive tab: `text-slate-400`, no background
- Active tab: `text-white` with glowing bottom border (`box-shadow: 0 0 10px rgba(255,255,255,0.5)`, `border-bottom: 2px solid white`)
- Hover: `text-slate-200` transition
- Padding: `px-6 py-3`

### Content Area
- Wrapped in Card with `variant="neon"`
- Animation: Framer Motion `AnimatePresence` with fade/slide

## Animation

```
initial={{ opacity: 0, x: 10 }}
animate={{ opacity: 1, x: 0 }}
exit={{ opacity: 0, x: -10 }}
duration: 200ms
```

## Edge Cases

| Scenario | Behavior |
|----------|----------|
| Tab switch during processing | Allowed, queue/progress remains visible |
| Empty state | Only active tab's input visible |
| YouTube error | Shows inline in YouTube tab |
| Upload error | Shows inline in Upload tab |
| Mobile narrow screen | Tabs scroll horizontally if needed |

## Testing Checklist

- [ ] Tab switching works with animation
- [ ] Active tab shows glow highlight
- [ ] Upload tab renders FileUpload
- [ ] YouTube tab renders YouTubeDownload
- [ ] Tab resets to Upload on page refresh
- [ ] Queue appears below tabs regardless of active tab
- [ ] Process button and results display correctly
- [ ] Mobile: tabs usable, content renders properly

## Files to Modify

1. `web/src/App.tsx` - Add tab state, replace sections with tabbed container
2. Optional: `web/src/components/ui/TabSwitcher.tsx` - New reusable component

## Out of Scope

- FileUpload component changes
- YouTubeDownload component changes
- Backend API changes
- Automated tests
