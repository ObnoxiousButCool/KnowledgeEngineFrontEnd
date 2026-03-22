# Admin Portal UI — Quick Reference & Visual Guide

## What Changed: Before vs. After

### BEFORE (Old UI)

**Manage Tab** showed a static table:
```
┌─────────────────────────────────────┐
│ State          │ Key            │ Docs │
├─────────────────────────────────────┤
│ 🟢 California  │ california     │ 3   │
│ 🟢 Texas       │ texas         │ 1   │
│ 🟢 New York    │ new_york      │ 2   │
└─────────────────────────────────────┘
```

- ❌ No way to see individual documents
- ❌ No pause/resume
- ❌ Basic table listing only

### AFTER (New UI)

**Manage Tab** is now interactive:
```
Context Selector (click to choose):
  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
  │ California   │ │ Texas        │ │ New York     │
  │ 3 documents  │ │ 1 document   │ │ 2 documents  │
  └──────────────┘ └──────────────┘ └──────────────┘
        ↓ (selected, blue border)

Document List (scrollable):
  ┌─────────────────────────────────────────────────┐
  │ 📄 employment_law.pdf                           │
  │ 42 chunks • Mar 18                              │
  │ ● Active        [⏸ Pause]  [🗑 Delete]          │
  ├─────────────────────────────────────────────────┤
  │ 📄 sales_tax.pdf                                │
  │ 28 chunks • Mar 15                              │
  │ ⏸ Paused        [▶ Resume]  [🗑 Delete]          │
  ├─────────────────────────────────────────────────┤
  │ 📄 labor_code.pdf                               │
  │ 35 chunks • Mar 10                              │
  │ ● Active        [⏸ Pause]  [🗑 Delete]          │
  └─────────────────────────────────────────────────┘
```

- ✅ Interactive context selection
- ✅ Full document listing
- ✅ Pause/resume capability
- ✅ Per-document delete
- ✅ Status badges
- ✅ Visual muting for paused docs
- ✅ Professional color scheme

---

## Color Quick Reference

### Status Colors
| Status | Color | Badge Look |
|--------|-------|-----------|
| Active | Green (#10b981) | ● Active (solid dot) |
| Paused | Amber (#f59e0b) | ⏸ Paused (solid dot) |

### Action Button Colors
| Action | Color | Icon | Use Case |
|--------|-------|------|----------|
| Pause | Amber (#f59e0b) | ⏸ | When doc is active |
| Resume | Green (#10b981) | ▶ | When doc is paused |
| Delete | Red (#ef4444) | 🗑 | Always available |

### Secondary Colors Palette
| Element | Color Code | RGB |
|---------|-----------|-----|
| Primary Blue | #3b82b6 | 59, 130, 182 |
| Background | #f5f7fb | 245, 247, 251 |
| Border | #e5e7eb | 229, 231, 235 |
| Text Primary | #2b2b2b | 43, 43, 43 |
| Text Secondary | #6b7280 | 107, 114, 128 |

---

## UI Components Overview

### 1. Context Selector Card
```
┌──────────────────┐
│ California       │ ← State name
│ 3 documents      │ ← Doc count
└──────────────────┘
```
- Click to select
- Blue border when selected
- Hover effect (shadow)
- Grid layout (responsive)

### 2. Document Row
```
┌────────────────────────────────────────────────────────┐
│ 📄 employment_law.pdf                                  │
│ 42 chunks • Mar 18, 2024                               │
│ ● Active     [⏸] [🗑]                                   │
└────────────────────────────────────────────────────────┘
```

Parts:
- **File icon**: Document indicator
- **Filename**: Original name
- **Metadata**: Chunk count + date
- **Status badge**: Current state
- **Action buttons**: Pause/Resume + Delete

### 3. Status Badge
```
Active Document:
┌─────────────────────┐
│ ● Active            │ ← Green indicator
└─────────────────────┘

Paused Document:
┌─────────────────────┐
│ ⏸ Paused            │ ← Amber indicator
└─────────────────────┘
```

### 4. Action Buttons
**Pause/Resume Button**:
- Amber (#f59e0b) when active
- Green (#10b981) when paused
- Hover: slightly darker
- Icon: pause or play

**Delete Button**:
- Red (#ef4444)
- Trash icon
- Always available
- Hover: darker red

### 5. Confirmation Dialog
```
┌───────────────────────────────────────┐
│  ⚠ Pause Document?                    │
│                                       │
│  Pausing "file.pdf" will exclude it   │
│  from search results without          │
│  deleting it. You can resume later.   │
│                                       │
│  [Cancel]              [Pause ▶]     │
└───────────────────────────────────────┘
```

Variations:
- **Pause**: Normal styling
- **Resume**: Normal styling
- **Delete**: Red "Delete" button, warning tone

---

## User Workflows

### Workflow 1: Pause a Document
```
1. Select context card
   ↓
2. See documents list
   ↓
3. Click [⏸ Pause] button
   ↓
4. Confirmation dialog appears
   ↓
5. Click [Pause]
   ↓
6. Toast: "Document paused"
   ↓
7. Document now shows:
   - ⏸ Paused badge
   - Muted appearance (opacity-60)
   - [▶ Resume] button
```

### Workflow 2: Delete a Document
```
1. Select context card
   ↓
2. See documents list
   ↓
3. Click [🗑 Delete] button
   ↓
4. Danger confirmation appears
   - Red "Delete" button
   - Warning message
   ↓
5. Click [Delete]
   ↓
6. Toast: "Document deleted"
   ↓
7. Document disappears from list
   ↓
8. Context doc_count decreases
```

### Workflow 3: Upload & Monitor
```
1. Click "Ingest Documents" tab
   ↓
2. Select state from dropdown
   ↓
3. Choose file (drag or click)
   ↓
4. Click [Ingest Document]
   ↓
5. Watch "Recent Ingestions" panel
   - Shows job status
   - Green checkmark when done
   ↓
6. Switch to "Manage Documents" tab
   ↓
7. New document appears in list
   - Status: Active
   - Chunk count shown
```

---

## Responsive Behavior

### Mobile (< 640px)
```
Context Selector: 1 column
┌──────────┐
│ Context  │
└──────────┘
└──────────┘

Document List: Full width
┌──────────────────────┐
│ Document             │
│ [⏸] [🗑]             │
└──────────────────────┘
```

### Tablet (640px+)
```
Context Selector: 2 columns
┌──────────┬──────────┐
│ Context  │ Context  │
└──────────┴──────────┘

Document List: Wider
┌────────────────────────────────┐
│ Document with full metadata    │
│ [⏸] [🗑]                       │
└────────────────────────────────┘
```

### Desktop (1024px+)
```
Context Selector: 3 columns
┌──────────┬──────────┬──────────┐
│ Context  │ Context  │ Context  │
└──────────┴──────────┴──────────┘

Document List: Spacious
┌───────────────────────────────────────────────┐
│ Document with full metadata | [⏸] [🗑]        │
└───────────────────────────────────────────────┘
```

---

## Animation & Interactions

### Hover Effects
```
Context Card:
  Default: white bg, gray border
  Hover: soft shadow, accent border color

Document Row:
  Default: white bg, gray border
  Hover: soft shadow, accent border color
  (Paused: less prominent hover)

Button:
  Default: solid color
  Hover: 10% darker shade
  Active: slight downward translation
```

### Loading States
```
When fetching documents:
  ├─ Spinner icon (rotating)
  └─ "Loading documents…" text

When performing action (pause/delete/resume):
  ├─ Button disabled
  ├─ Confirm button shows spinner
  └─ All actions locked
```

### Toast Notifications
```
Success:
┌─────────────────────────────────┐
│ ✓ Document paused               │
└─────────────────────────────────┘

Error:
┌─────────────────────────────────┐
│ ✗ Pause failed: Server error    │
└─────────────────────────────────┘
```

---

## Accessibility Features

✅ **Implemented**:
- Semantic HTML (button, dialog elements)
- Focus states visible (outline)
- Color + icons (not color alone)
- Clear labeling
- Disabled states indicated
- ARIA-friendly structure

⚠️ **Future enhancements**:
- ARIA labels for icons
- Keyboard shortcuts (? help menu)
- Screen reader optimization

---

## Icon Reference

| Icon | Meaning | Used For |
|------|---------|----------|
| 📄 | Document | File indicator |
| ⏸ | Pause | Pause action |
| ▶ | Play/Resume | Resume action |
| 🗑 | Trash/Delete | Delete action |
| ● | Dot indicator | Status badge |
| 🔄 | Refresh | Reload button |
| ⚙️ | Settings | Admin header |
| 🚪 | Exit | Sign out |
| ⚠️ | Warning | Danger dialog |
| ✓ | Checkmark | Success |
| ✗ | X mark | Error |

---

## States & Conditions

### Document States
```
ACTIVE:
  - Included in RAG search
  - Shows [⏸ Pause] button
  - Normal opacity
  - Green status badge

PAUSED:
  - Excluded from RAG search
  - Shows [▶ Resume] button
  - Opacity 60% (muted)
  - Amber status badge
  - Hover opacity 80%

DELETED:
  - Removed from list
  - Not visible
  - No longer in Qdrant
```

### Context Selection
```
NOT SELECTED:
  - Gray border
  - White background
  - Hover shows shadow

SELECTED:
  - Blue border (2px)
  - Light blue background
  - Highlighted appearance
```

### Button Disabled States
```
When already loading:
  - Opacity: 50%
  - Cursor: not-allowed
  - No hover effect
  - Spinner shown in confirm button
```

---

## Quick Troubleshooting

### Issue: Documents not appearing
- **Check**: Is a context selected?
- **Fix**: Click on a context card in the selector

### Issue: Pause button shows error
- **Check**: Network connection
- **Check**: Server is running
- **Fix**: Refresh and try again

### Issue: Deleted document still showing
- **Fix**: Page auto-refreshes; if not, click Refresh button

### Issue: Confirmation dialog won't close
- **Fix**: Click Cancel button or wait for operation to complete

---

## Summary

The new admin portal provides:
✅ Professional, modern interface  
✅ Clear visual hierarchy with color coding  
✅ Intuitive document management  
✅ Safe operations with confirmations  
✅ Responsive design for all devices  
✅ Smooth animations and interactions  
✅ Clear feedback via toasts  
✅ All original functionality preserved  
