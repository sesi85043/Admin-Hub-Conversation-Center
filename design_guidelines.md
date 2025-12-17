# Design Guidelines: Admin Hub - Conversation Management System

## Design Approach

**Selected System:** Modern SaaS Design Pattern (Linear + Intercom hybrid)
- **Justification:** Productivity-focused application requiring data density, clear hierarchy, and efficient workflows for agents managing customer conversations
- **Key Principles:** Clarity over decoration, efficient information architecture, purposeful interactions

---

## Typography

**Font Stack:**
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for IDs, timestamps, technical data)

**Hierarchy:**
- Headings: font-semibold, tracking-tight
- H1: text-2xl (page titles)
- H2: text-xl (section headers)
- H3: text-lg (card headers)
- Body: text-sm (default for all content)
- Small: text-xs (metadata, timestamps, labels)

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4 or p-6
- Section gaps: gap-4 or gap-6
- Card spacing: p-6
- Tight spacing: space-y-2 or gap-2
- Generous spacing: space-y-8 or gap-8

**Container Strategy:**
- Dashboard: Full-width layout with sidebar navigation
- Content areas: max-w-screen-2xl with appropriate padding
- Forms: max-w-2xl for optimal readability
- Chat interface: Fixed-width panels (360px list, flexible conversation)

---

## Core Layouts

### 1. Dashboard Shell
```
┌─────────────────────────────────────────┐
│  Sidebar (240px) │  Main Content Area   │
│  - Navigation    │  - Page Header       │
│  - Departments   │  - Active Sessions   │
│  - Agent Status  │  - Conversation View │
└─────────────────────────────────────────┘
```

### 2. Conversation Interface (Split-Pane)
```
┌──────────────┬───────────────────────┐
│ Session List │  Active Conversation  │
│ (360px)      │  (Flexible)           │
│              │                       │
│ - Filters    │  - Contact Header     │
│ - Sessions   │  - Message Thread     │
│ - Department │  - Input Area         │
│   Groups     │  - Session Metadata   │
└──────────────┴───────────────────────┘
```

### 3. Agent Provisioning View
- Two-column form layout for new team member creation
- Left: Personal details, Right: System access configuration
- Summary panel showing auto-generated credentials
- Status indicators for Mailcow/Chatwoot provisioning

---

## Component Library

### Navigation & Structure
**Sidebar Navigation:**
- Fixed left sidebar (240px width)
- Icons from Heroicons (outline style)
- Active state: subtle background treatment
- Department sections with expand/collapse
- Agent availability indicator (dot status)

**Top Bar:**
- Breadcrumb navigation
- Search functionality
- User profile dropdown
- Real-time notification badge

### Data Display

**Session List Cards:**
- Compact card design (h-20 or h-24)
- Contact name + preview of last message
- Department badge
- Timestamp (relative: "5m ago")
- Unread indicator (bold text + accent dot)
- Session status tag (Active/Idle/Expired)

**Conversation Thread:**
- Left-aligned customer messages
- Right-aligned agent responses
- Timestamps on hover
- System messages centered with muted styling
- Department routing notifications highlighted
- Typebot flow indicators

**Data Tables (Session Management):**
- Sticky header
- Sortable columns
- Row actions (view, end session, transfer)
- Filters: Department, Status, Time range
- Empty state with illustration placeholder

### Forms & Inputs

**Team Member Creation Form:**
- Multi-step indicator (if wizard pattern)
- Grouped fields with section headers
- Email validation with domain suffix (@company.com)
- Department dropdown (dtv, hhp, ha)
- Role selector with permission preview
- Auto-generate credentials toggle
- Preview pane showing what will be created

**Message Input Area:**
- Textarea with auto-resize
- Send button (always visible)
- Attachment support (icon button)
- Canned response dropdown
- Character count for WhatsApp limits
- Typing indicator display

### Status & Feedback

**Status Indicators:**
- Session Status: Active (green), Idle (yellow), Expired (gray)
- Agent Status: Online (green dot), Away (yellow), Offline (gray)
- Message Status: Sent (checkmark), Delivered (double-check), Read (blue check)

**Badges:**
- Department badges: Small, rounded, subtle background
- dtv: Subtle blue tint
- hhp: Subtle purple tint
- ha: Subtle green tint
- Priority: High (red accent), Normal (no treatment)

**Toast Notifications:**
- Top-right positioning
- Auto-dismiss (5s)
- Action buttons for important events
- "New message" | "Session expired" | "Agent assigned"

### Overlays & Modals

**Session Details Modal:**
- Right-side drawer (400px width)
- Contact information
- Session timeline
- Department routing history
- Notes section (editable)

**Transfer Conversation Modal:**
- Department selector
- Agent picker within department
- Transfer reason (optional text)
- Confirm/Cancel actions

---

## Page-Specific Layouts

### Dashboard Home
- Metrics row (4 cards): Active Sessions, Today's Messages, Avg Response Time, Agents Online
- Active Sessions table (filterable)
- Recent activity feed (sidebar panel)

### Conversation Inbox
- Full-height split layout
- Persistent session list (scrollable)
- Conversation area with embedded Chatwoot widget
- Session metadata panel (collapsible right sidebar)

### Team Management
- Team members table with inline editing
- Bulk actions toolbar
- Department filter tabs
- "Add Team Member" button (primary CTA)

### Session Management Dashboard
- Real-time session monitor
- Department-based tabs or filters
- Session lifecycle visualization
- Manual session controls (expire, transfer, escalate)

---

## Interaction Patterns

**Real-time Updates:**
- WebSocket connection indicator (subtle icon in top bar)
- New message animation: Gentle slide-in + pulse
- Session updates: Auto-refresh without jarring layout shifts

**Keyboard Shortcuts:**
- Cmd/Ctrl + K: Global search
- Esc: Close modal/drawer
- ↑/↓: Navigate session list
- Enter: Send message (in input)

**Loading States:**
- Skeleton screens for conversation loading
- Inline spinners for actions
- Progress bars for bulk operations

---

## Visual Hierarchy

**Priority Order:**
1. Active conversation (largest visual weight)
2. Unread/new sessions (attention-grabbing badges)
3. Session metadata (secondary information)
4. Navigation (persistent but subtle)

**Contrast & Balance:**
- High contrast for message text (readability)
- Reduced contrast for timestamps/metadata
- Clear visual separation between message bubbles
- Generous whitespace in conversation thread

---

## Images & Icons

**Icons:**
- Heroicons (outline style, 20px for UI elements, 16px for inline)
- Department icons: Consistent metaphors (dtv: TV, hhp: Home, ha: Audio)
- Message type indicators: WhatsApp logo, Typebot flow icon

**Avatars:**
- Contact avatars: Circular, 40px (conversation list), 32px (message thread)
- Agent avatars: With online status indicator
- Fallback: Initials with department-themed background

**No hero images needed** - This is a data-dense application dashboard

---

## Accessibility

- ARIA labels for all interactive elements
- Keyboard navigation throughout
- Focus indicators (consistent ring treatment)
- Screen reader announcements for new messages
- Sufficient color contrast (WCAG AA minimum)
- Form inputs with associated labels and error messages

---

## Responsive Behavior

**Desktop (lg+):** Full split-pane layout
**Tablet (md):** Collapsible sidebar, single-pane conversation view
**Mobile:** Stack layout, conversation list as drawer, focus on active chat