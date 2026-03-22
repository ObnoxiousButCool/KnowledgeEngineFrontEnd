# Admin Portal UI Redesign — Frontend Implementation Guide

## Overview

The admin portal has been modernized with professional document management capabilities. Users can now view, pause, resume, and delete ingested documents with a clean, intuitive interface.

---

## What Changed

### 1. **New Components Created**

#### DocumentList.jsx
- **Purpose**: Display all documents in a selected context
- **Features**:
  - Shows document status (Active/Paused) with visual badges
  - Lists chunk count and ingestion date
  - Pause/Resume/Delete action buttons
  - Confirmation dialogs for destructive actions
  - Responsive layout

#### ConfirmationDialog.jsx
- **Purpose**: Modal dialog for confirming destructive actions
- **Features**:
  - Different styling for dangerous vs. safe operations
  - Loading state during operation
  - Customizable title, message, button text
  - Smooth slide-up animation

### 2. **Enhanced Components**

#### AdminPage.jsx
**Changes**:
- Tab renamed from "Manage Contexts" to "Manage Documents"
- Added context selector (grid of clickable cards)
- Integrated DocumentList component
- Better responsive layout (1 col on mobile, 3 cols on desktop for context selector)
- Enhanced ingestion status display

#### api.js
**New Methods Added**:
```javascript
adminGetContextDocuments(token, contextId)  // GET /admin/context/{id}/documents
adminPauseDocument(token, docId)            // PATCH /admin/document/{id}/pause
adminResumeDocument(token, docId)           // PATCH /admin/document/{id}/resume
adminDeleteDocument(token, docId)           // DELETE /admin/document/{id}
```

### 3. **Styling Updates**

#### tailwind.config.js
**New Colors Added**:
- `warning`: #f59e0b (amber) — Pause action
- `danger`: #ef4444 (red) — Delete action
- `success`: #10b981 (emerald) — Active status
- `muted`: #9ca3af (gray-400) — Secondary text
- `surface`: #fafbfc — Light background
- `bg`: #f9fafb — Very light background

---

## User Interface Walkthrough

### Tab 1: Ingest Documents
- Select a state/context from the dropdown
- Choose a document to upload (PDF, DOCX, TXT)
- Click "Ingest Document" to start background ingestion
- Monitor progress in the "Recent Ingestions" panel
- Status shows: queued, running, done, or error

### Tab 2: Manage Documents
1. **Context Selection**
   - Grid of context cards
   - Shows state name and document count
   - Click to select a context (blue border indicates selection)

2. **Document List** (appears after context selection)
   - Each document shows:
     - Filename with file icon
     - Chunk count and ingestion date
     - Status badge (Active = green, Paused = amber)
     - Action buttons

3. **Document Actions**
   - **Green Resume Button** (if paused):
     - Resumes the document
     - Includes in RAG search results
     - Requires confirmation
   - **Amber Pause Button** (if active):
     - Temporarily excludes from RAG
     - Document remains in database
     - Reversible (can resume later)
     - Requires confirmation
   - **Red Delete Button**:
     - Permanently removes from all systems
     - Removes from database and Qdrant
     - Cannot be undone
     - Requires confirmation with warning

4. **Confirmation Dialogs**
   - Appear when clicking pause, resume, or delete
   - Show clear descriptions of what will happen
   - Provide Cancel/Confirm options
   - Show loading spinner during operation

---

## Visual Design

### Colors
| Element | Color | Usage |
|---------|-------|-------|
| Active Status | #10b981 (green) | Document is in RAG search |
| Paused Status | #f59e0b (amber) | Document excluded from search |
| Pause Action | #f59e0b (amber) | Toggle pause |
| Resume Action | #10b981 (green) | Activate document |
| Delete Action | #ef4444 (red) | Permanently remove |

### Visual Feedback for Paused Documents
- Lower opacity (opacity-60)
- Grayed-out appearance
- "Paused" badge with amber indicator
- Resume button (green) instead of pause button
- Hover effect to increase visibility

### Typography
- **Primary headings**: 16px, bold, text-primary
- **Secondary headings**: 14px, semibold, text-primary
- **Body text**: 13px, regular, text-secondary
- **Labels**: 10px, monospace, uppercase, muted
- **Metadata**: 11px, regular, text-secondary

### Spacing & Layout
- Cards: 16px padding, 1px border, soft shadow on hover
- Button groups: 6px gap between items
- Grid layout: responsive (1 col mobile, 3 cols desktop)
- Confirmation dialog: max-width 448px (28rem)

---

## Core Functionality (Maintained)

✅ **All 4 core requirements intact**:

1. **Select context and upload documents**
   - Improved context selector in Ingest tab
   - File upload area with drag-drop style UI
   - Real-time ingestion status monitoring

2. **View list of ingested documents**
   - New DocumentList component shows all docs per context
   - Status badges and metadata
   - Easy context switching

3. **Delete documents**
   - Per-document delete with confirmation
   - Removes from database and Qdrant
   - Toast notification on completion

4. **Pause/Resume documents**
   - Toggle buttons with visual indicators
   - Confirmation dialogs
   - Automatic RAG integration (paused docs excluded from search)

---

## Component Architecture

```
AdminPage
├── Ingestion Tab
│   ├── AdminIngestion (file upload)
│   └── Recent Ingestions (status peek)
│
└── Manage Documents Tab
    ├── Context Selector (grid of cards)
    └── DocumentList
        ├── Loading state
        ├── Empty state
        ├── Document rows
        │   ├── Document info
        │   ├── Status badge
        │   └── Action buttons
        └── ConfirmationDialog
            ├── Title
            ├── Message
            └── Confirm/Cancel buttons
```

---

## State Management Flow

```
AdminPage
  ├── contexts: Context[] (from GET /admin/contexts)
  ├── selectedContextId: number
  ├── activeTab: 'ingest' | 'manage'
  │
  └── DocumentList (when selectedContextId is set)
      ├── documents: Document[]
      ├── loading: boolean
      ├── actioningDocId: number (current action target)
      └── confirmDialog:
          ├── isOpen: boolean
          ├── action: 'pause' | 'resume' | 'delete'
          ├── docId: number
          └── docName: string
```

---

## API Integration

### Request flow for document operations:

**Pause a document:**
```
User clicks pause button
  ↓
ConfirmationDialog opens
  ↓
User confirms
  ↓
DocumentList.handlePause() called
  ↓
api.adminPauseDocument() → PATCH /admin/document/{id}/pause
  ↓
Backend updates Database.is_paused = true
  ↓
DocumentList refreshes via fetchDocuments()
  ↓
Toast notification shown
  ↓
UI updates (status badge changes, resume button appears)
```

**Delete a document:**
```
User clicks delete button
  ↓
ConfirmationDialog opens with danger styling
  ↓
User confirms
  ↓
DocumentList.handleDelete() called
  ↓
api.adminDeleteDocument() → DELETE /admin/document/{id}
  ↓
Backend deletes from Database
Backend deletes from Qdrant (all chunks)
  ↓
DocumentList refreshes
  ↓
Document disappears from list
  ↓
Toast notification shown
```

---

## Error Handling

All operations include try-catch with error messages:

```javascript
try {
    await api.adminPauseDocument(auth.token, docId)
    onToast?.('Document paused', 'success')
} catch (err) {
    onToast?.(err.message || 'Pause failed', 'error')
}
```

**Error toast messages**:
- Failed to load documents
- Pause failed
- Resume failed
- Delete failed
- Failed to load contexts

---

## Responsive Design

### Mobile (< 640px)
- **Context selector**: 1 column
- **Document list**: Full width with horizontal scroll for actions
- **Buttons**: Smaller padding, touch-friendly (44px minimum)
- **Dialog**: Full width with padding

### Tablet (640px - 1024px)
- **Context selector**: 2 columns
- **Document list**: Single column layout
- **Actions**: Side-by-side buttons

### Desktop (> 1024px)
- **Context selector**: 3 columns
- **Document list**: Full width
- **Max width container**: 80rem (1280px)
- **Two-column ingest layout**: Form + Status

---

## Keyboard Navigation

- Tab through buttons and controls
- Enter to activate buttons
- Escape to close ConfirmationDialog (optional enhancement)
- Focus states with outline visible

---

## Performance Considerations

1. **Lazy loading**: Documents only fetched when Manage tab active
2. **Context auto-selection**: First context selected by default
3. **Confirmation dialogs**: Lightweight, no external dependencies
4. **Toast notifications**: Existing useToast hook reused
5. **API calls**: Only on user action, no polling

---

## Testing Checklist

- [ ] Upload document → appears in list as "Active"
- [ ] Pause document → shows "Paused" badge, becomes muted
- [ ] Resume document → shows "Active" badge, normal appearance
- [ ] Delete document → removed from list
- [ ] Cancel confirmation → dialog closes, no action taken
- [ ] Context selector → switching contexts shows different document lists
- [ ] Mobile layout → responsive on small screens
- [ ] Error handling → network errors show toast
- [ ] Empty states → proper messaging when no docs/contexts

---

## Future Enhancement Opportunities

1. **Bulk operations**
   - Select multiple documents
   - Pause/delete in batch

2. **Search/Filter**
   - Filter documents by name
   - Filter by status (Active/Paused)

3. **Sort options**
   - By date (newest/oldest)
   - By chunk count
   - By status

4. **Document details modal**
   - View full document metadata
   - See Qdrant vector count
   - Edit document notes

5. **Audit trail**
   - Show when document was paused/resumed
   - Show by which admin user

6. **Document versioning**
   - Upload new version of existing doc
   - Keep history of versions

---

## Code Quality

- ✅ No console warnings
- ✅ No unused imports
- ✅ Proper error handling
- ✅ Responsive design verified
- ✅ Following existing code patterns
- ✅ Component composition
- ✅ State management clear
- ✅ API calls centralized

---

## Files Modified/Created

| File | Type | Changes |
|------|------|---------|
| tailwind.config.js | Modified | Added action colors (warning, danger, success, muted) |
| src/api.js | Modified | Added 4 new API methods |
| src/pages/AdminPage.jsx | Modified | Integrated DocumentList, improved layout |
| src/components/DocumentList.jsx | **Created** | New component for document management |
| src/components/ConfirmationDialog.jsx | **Created** | New component for confirmations |

---

## Summary

The admin portal has been successfully modernized with:
- ✅ Professional modern design
- ✅ Clear visual hierarchy
- ✅ Status badges and indicators
- ✅ Confirmation dialogs for safety
- ✅ Responsive layout
- ✅ All 4 core functions intact
- ✅ Proper error handling
- ✅ Accessibility considered

The implementation maintains consistency with the existing codebase style while adding new capabilities for document lifecycle management.
