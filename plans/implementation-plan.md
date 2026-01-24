# Implementation Plan: Enhanced Chat Forum with User Features

## Overview
This plan outlines the implementation of:
1. **Theme System** - Light/Dark mode with neon colors
2. **User Profile** - Custom PFP and username editing
3. **Direct Messaging** - 1-on-1 chats between users
4. **Users Directory** - Browse and search all users

---

## 1. Theme System (Light/Dark Mode with Neon Colors)

### Files to Create/Modify:
- `components/providers/ThemeProvider.jsx` - Context provider for theme
- `components/ui/ThemeToggle.jsx` - Toggle button component
- `app/globals.css` - Add CSS variables for neon colors
- `app/layout.js` - Wrap app with ThemeProvider

### Color Palette:

**Light Mode:**
- Background: `#f8fafc` (slate-50)
- Text: `#1e293b` (slate-800)
- Accents: Purple, Blue, Pink (existing)

**Neon Dark Mode:**
- Background: `#0a0a0f` (very dark with slight purple tint)
- Text: `#e2e8f0` (slate-200)
- Neon accents:
  - Neon Purple: `#a855f7` + glow effect
  - Neon Cyan: `#06b6d4` + glow effect
  - Neon Pink: `#ec4899` + glow effect
  - Neon Green: `#22c55e` + glow effect
  - Neon Orange: `#f97316` + glow effect

### Implementation Steps:
1. Create `ThemeProvider` using `next-themes`
2. Add CSS custom properties for colors
3. Create `ThemeToggle` component with sun/moon icons
4. Apply theme classes to all components

---

## 2. User Profile Page

### Files to Create:
- `app/profile/page.js` - Main profile page
- `components/profile/ProfileHeader.jsx` - Profile header with PFP
- `components/profile/EditProfileModal.jsx` - Modal for editing details
- `app/api/user/profile/route.js` - API endpoint for profile updates

### Features:
- Display current PFP (from Clerk)
- Display username (custom, not Clerk's)
- Edit username
- Upload/change PFP (using Clerk's upload feature or external service)
- Show user stats (forums joined, messages sent, etc.)

### Data Structure:
```javascript
// Extended user metadata stored in Clerk or database
{
  customUsername: "MusicLover2024",
  bio: "Passionate about jazz and blues",
  pfpUrl: "https://...",
  favoriteGenres: ["Jazz", "Blues"],
  joinedForums: ["jazz-blues", "rock-metal"],
  totalMessages: 142
}
```

---

## 3. Users Directory Page

### Files to Create:
- `app/users/page.js` - Users directory
- `components/users/UserCard.jsx` - Individual user card
- `components/users/UserSearch.jsx` - Search bar
- `app/api/users/route.js` - API endpoint to fetch users

### Features:
- Grid of all users with avatars and usernames
- Search by username
- Filter by online status
- "Message" button on each user card
- Pagination or infinite scroll

### API Endpoint:
```javascript
// GET /api/users
// Query params: search, page, limit
// Returns: { users: [...], total, page, hasMore }
```

---

## 4. Direct Messaging System

### Files to Create/Modify:
- `components/dm/DirectMessage.jsx` - DM chat component
- `components/dm/DMList.jsx` - List of conversations
- `app/messages/page.js` - Main messages page
- `app/messages/[userId]/page.js` - Individual DM chat
- `app/api/dm/route.js` - DM API endpoints
- `components/ChatForum.js` - Add DM channel type

### Features:
- Start DM from user profile or users directory
- Real-time 1-on-1 messaging using Stream Chat
- DM conversations list (sidebar or separate page)
- Unread message indicators
- Online/offline status indicators

### Stream Chat Setup:
```javascript
// DM Channel creation
const channel = streamClient.channel('messaging', {
  members: [currentUserId, targetUserId],
  name: `DM: ${username1} & ${username2}`
});
```

---

## 5. Navbar Enhancements

### Files to Modify:
- `components/Navbar.js` - Add new navigation items

### New Features:
- Theme toggle button (sun/moon)
- Messages icon with notification badge
- Users directory link
- Profile dropdown menu

---

## 6. Updated File Structure

```
app/
├── api/
│   ├── stream-token/
│   │   └── route.js
│   ├── users/
│   │   └── route.js          # NEW - Get all users
│   ├── user/
│   │   └── profile/
│   │       └── route.js      # NEW - Update profile
│   └── dm/
│       └── route.js          # NEW - DM operations
├── forum/
│   └── [slug]/
│       └── page.js
├── forums/
│   └── page.js
├── messages/
│   ├── page.js               # NEW - DM conversations list
│   └── [userId]/
│       └── page.js           # NEW - Individual DM chat
├── profile/
│   └── page.js               # NEW - User profile page
├── users/
│   └── page.js               # NEW - Users directory
├── chat/
│   └── page.js
├── layout.js
└── globals.css

components/
├── providers/
│   └── ThemeProvider.jsx     # NEW
├── ui/
│   ├── ThemeToggle.jsx       # NEW
│   └── button.jsx
├── Navbar.js
├── ChatForum.js
├── profile/
│   ├── ProfileHeader.jsx     # NEW
│   └── EditProfileModal.jsx  # NEW
├── users/
│   ├── UserCard.jsx          # NEW
│   └── UserSearch.jsx        # NEW
└── dm/
    ├── DirectMessage.jsx     # NEW
    └── DMList.jsx            # NEW

lib/
├── forumData.js
└── utils.js

plans/
└── implementation-plan.md
```

---

## 7. Implementation Order

### Phase 1: Theme System
1. Install `next-themes`
2. Create `ThemeProvider`
3. Add CSS variables for neon colors
4. Create `ThemeToggle` component
5. Update `Navbar` with toggle
6. Apply theme to all pages

### Phase 2: User Profile
1. Create profile page layout
2. Build `ProfileHeader` component
3. Create `EditProfileModal`
4. Build API endpoint for profile updates
5. Integrate with Clerk for PFP

### Phase 3: Users Directory
1. Create users page layout
2. Build `UserCard` component
3. Create `UserSearch` component
4. Build API endpoint to fetch users
5. Add "Message" button functionality

### Phase 4: Direct Messaging
1. Create DM conversations list page
2. Build individual DM chat component
3. Add DM channel creation logic
4. Implement unread message indicators
5. Add online/offline status

### Phase 5: Polish & Testing
1. Apply neon theme to all components
2. Add animations and transitions
3. Test all features
4. Fix bugs and optimize performance

---

## 8. Dependencies to Add

```bash
npm install next-themes
# Already installed:
# - @clerk/nextjs
# - stream-chat
# - stream-chat-react
```

---

## 9. Mermaid: System Architecture

```mermaid
flowchart TB
    subgraph Frontend
        Navbar[Navbar]
        ThemeToggle[Theme Toggle]
        ProfilePage[Profile Page]
        UsersPage[Users Directory]
        ForumChat[Forum Chat]
        DMChat[DM Chat]
    end
    
    subgraph Components
        ThemeProvider[Theme Provider]
        UserCard[User Card]
        EditProfile[Edit Profile Modal]
        DMList[DM List]
    end
    
    subgraph Backend APIs
        TokenAPI[/api/stream-token]
        UsersAPI[/api/users]
        ProfileAPI[/api/user/profile]
        DMAPI[/api/dm]
    end
    
    subgraph External Services
        Clerk[Clerk Auth]
        StreamChat[Stream Chat]
    end
    
    Navbar --> ThemeToggle
    Navbar --> ProfilePage
    Navbar --> UsersPage
    Navbar --> DMChat
    
    ProfilePage --> EditProfile
    UsersPage --> UserCard
    DMChat --> DMList
    
    ThemeToggle --> ThemeProvider
    
    UsersAPI --> Clerk
    ProfileAPI --> Clerk
    TokenAPI --> StreamChat
    DMAPI --> StreamChat
```

---

## 10. Next Steps

1. **Review this plan** - Confirm the architecture meets your needs
2. **Start Phase 1** - Implement the theme system first
3. **Iterate** - We'll build feature by feature

Would you like me to proceed with implementing any specific part of this plan?
