# InnovateFund - Feature-Based Team Division
## Complete End-to-End Features for 4 Members

---

## 📋 Overview

Each team member owns ONE complete feature from frontend to backend, showing full-stack capability and 6 meaningful commits demonstrating incremental progress.

**Total Commits:** 24 (6 per member) | **Total Features:** 4 complete, integrated features

---

## 👥 Team Members & Feature Assignments

---

## 🔐 MEMBER 1: Authentication & User Management

### Feature Overview
Complete authentication system with user registration, login, logout, profile management, and JWT token handling. User can create account, login, view their profile, and update settings.

### What Member 1 Builds

#### Backend Components
- **Routes:** `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`
- **Controllers:** Auth logic, user validation, token generation
- **Models:** User schema with fields (email, password, name, userType, profile, settings)
- **Middleware:** JWT verification, auth protection, validation

#### Frontend Components
- **LoginPage.jsx** - Login form with email/password
- **RegisterPage.jsx** - Registration form with user type selection
- **ProfilePage.jsx** - User profile display and edit
- **SettingsPage.jsx** - User settings and preferences
- **AuthContext.jsx** - State management for auth
- **Protected Routes** - Route guards for authenticated pages

### Files & Folders

**Backend:**
```
backend/
├── routes/auth.js              (Register, login endpoints)
├── controllers/authController.js (Auth logic)
├── middleware/auth.js          (JWT verification)
├── models/User.js              (User schema)
├── config/database.js          (DB connection)
└── server.js                   (Initial setup)
```

**Frontend:**
```
frontend/src/
├── pages/LoginPage.jsx         (Login UI)
├── pages/RegisterPage.jsx      (Register UI)
├── pages/ProfilePage.jsx       (Profile display/edit)
├── pages/SettingsPage.jsx      (User settings)
├── context/AuthContext.jsx     (Auth state management)
├── components/Navbar.jsx       (Navigation with logout)
└── services/api.js             (API client setup)
```

### 6 Commits by Member 1

1. **init: Setup backend server, express, MongoDB connection, and user model**
   - Create backend/server.js with Express
   - Setup MongoDB connection in config/database.js
   - Create User model with schema
   - Files: server.js, config/database.js, models/User.js

2. **feat: Implement user registration endpoint with validation and password hashing**
   - Create authController.js
   - Add POST /api/auth/register
   - Password hashing with bcrypt
   - Email validation
   - Files: controllers/authController.js, routes/auth.js, middleware/validation.js

3. **feat: Implement user login endpoint with JWT token generation**
   - Add POST /api/auth/login
   - JWT token creation
   - Refresh token logic
   - Files: routes/auth.js, controllers/authController.js

4. **feat: Add JWT middleware and protected routes with token verification**
   - Create middleware/auth.js
   - Token verification logic
   - Add GET /api/auth/me endpoint
   - Files: middleware/auth.js

5. **feat: Build frontend authentication pages (login and register)**
   - Create LoginPage.jsx with form validation
   - Create RegisterPage.jsx with role selection
   - Setup form handling with React Hook Form
   - Files: pages/LoginPage.jsx, pages/RegisterPage.jsx

6. **feat: Implement AuthContext and profile management pages**
   - Create AuthContext.jsx for state management
   - Build ProfilePage.jsx
   - Build SettingsPage.jsx
   - Add protected routes in App.jsx
   - Files: context/AuthContext.jsx, pages/ProfilePage.jsx, pages/SettingsPage.jsx

### API Endpoints Provided
- `POST /api/auth/register` → Used by Member 2, 3, 4
- `POST /api/auth/login` → Used by Member 2, 3, 4
- `GET /api/auth/me` → Used by everyone for user info

---

## 💡 MEMBER 2: Ideas Dashboard & Marketplace

### Feature Overview
Complete ideas marketplace where users can browse, filter, search, and discover project ideas. Includes idea listings, filtering by category/stage, trending ideas, and individual idea cards.

### What Member 2 Builds

#### Backend Components
- **Routes:** `/api/ideas` (GET, POST), `/api/ideas/:id` (GET, PUT, DELETE)
- **Controllers:** Ideas CRUD, filtering logic, search functionality
- **Models:** Idea schema with fields (title, description, category, stage, funding, creator, etc.)
- **Services:** Filtering, search, trending calculation

#### Frontend Components
- **IdeasPage.jsx** - Main ideas browsing page
- **DashboardPage.jsx** - Innovator dashboard showing their ideas
- **HomePage.jsx** - Landing page with featured ideas
- **IdeaCard.jsx** - Reusable idea card component
- **IdeaFilters.jsx** - Filter component (category, stage, sorting)
- **IdeaSearch.jsx** - Search functionality

### Files & Folders

**Backend:**
```
backend/
├── routes/ideas.js             (CRUD endpoints)
├── controllers/ideaController.js (Ideas logic)
├── models/Idea.js              (Idea schema)
└── utils/filters.js            (Filtering/search logic)
```

**Frontend:**
```
frontend/src/
├── pages/IdeasPage.jsx         (Ideas listing)
├── pages/DashboardPage.jsx     (User's ideas)
├── pages/HomePage.jsx          (Landing page)
├── components/IdeaCard.jsx     (Idea card)
├── components/IdeaFilters.jsx  (Filters UI)
└── services/api.js             (Ideas API calls)
```

### 6 Commits by Member 2

1. **feat: Create Idea model with schema and indexing**
   - Create models/Idea.js
   - Define schema (title, description, category, stage, funding, creator, etc.)
   - Add indexes for queries
   - Files: models/Idea.js

2. **feat: Implement ideas CRUD endpoints (GET all, GET one, POST, PUT, DELETE)**
   - Create routes/ideas.js
   - Create ideaController.js
   - Implement all 5 CRUD operations
   - Add creator verification for updates/deletes
   - Files: routes/ideas.js, controllers/ideaController.js

3. **feat: Add filtering and search functionality to ideas endpoint**
   - Implement category filtering
   - Implement stage filtering
   - Implement search by title/description
   - Add pagination support
   - Files: controllers/ideaController.js, utils/filters.js

4. **feat: Create ideas dashboard page with user's own ideas**
   - Build pages/DashboardPage.jsx
   - Show only logged-in user's ideas
   - Add create new idea button
   - Display idea statistics
   - Files: pages/DashboardPage.jsx

5. **feat: Build ideas browsing page with filter and search UI**
   - Create pages/IdeasPage.jsx
   - Build components/IdeaFilters.jsx
   - Implement filter UI (dropdowns, checkboxes)
   - Add search input with real-time filtering
   - Files: pages/IdeasPage.jsx, components/IdeaFilters.jsx, components/IdeaSearch.jsx

6. **feat: Create reusable idea card component and home page with featured ideas**
   - Build components/IdeaCard.jsx
   - Create pages/HomePage.jsx
   - Display featured/trending ideas
   - Add responsive grid layout
   - Files: components/IdeaCard.jsx, pages/HomePage.jsx

### API Endpoints Provided
- `GET /api/ideas` (with filters) → Used by Member 3, 4
- `POST /api/ideas` → Used for creating ideas
- `GET /api/ideas/:id` → Used by Member 3, 4
- `PUT /api/ideas/:id` → Used for updating ideas
- `DELETE /api/ideas/:id` → Used for deleting ideas

---

## 📄 MEMBER 3: Idea Details, Likes & Comments

### Feature Overview
Complete idea detail view with interactions - users can view full idea information, like ideas, add comments, manage milestones, and see community engagement on each idea.

### What Member 3 Builds

#### Backend Components
- **Routes:** `/api/ideas/:id`, `/api/ideas/:id/like`, `/api/ideas/:id/comments`, `/api/ideas/:id/milestones`
- **Controllers:** Like/unlike logic, comment CRUD, milestone tracking
- **Models:** Extensions to Idea schema (likes array, comments array, milestones)
- **Middleware:** Ownership verification for comment deletion

#### Frontend Components
- **IdeaDetailPage.jsx** - Full idea details with all interactions
- **IdeaAuthor.jsx** - Author card with profile info
- **LikeButton.jsx** - Like/unlike interaction
- **CommentSection.jsx** - Comments display and add form
- **MilestoneTracker.jsx** - Milestone progress display
- **IdeaStats.jsx** - Statistics (views, likes, comments, investors interested)

### Files & Folders

**Backend:**
```
backend/
├── routes/ideas.js             (Likes, comments endpoints)
├── controllers/ideaController.js (Like/comment logic)
├── models/Idea.js              (Schema extended)
└── middleware/auth.js          (Ownership checks)
```

**Frontend:**
```
frontend/src/
├── pages/IdeaDetailPage.jsx    (Idea details)
├── components/IdeaAuthor.jsx   (Author info)
├── components/LikeButton.jsx   (Like button)
├── components/CommentSection.jsx (Comments)
├── components/MilestoneTracker.jsx (Milestones)
├── components/IdeaStats.jsx    (Stats display)
└── services/api.js             (Idea detail API calls)
```

### 6 Commits by Member 3

1. **feat: Add likes array to Idea schema and implement like/unlike endpoints**
   - Extend Idea model with likes array
   - Implement POST /api/ideas/:id/like endpoint
   - Handle toggle like/unlike
   - Files: models/Idea.js, controllers/ideaController.js, routes/ideas.js

2. **feat: Add comments array and implement comments CRUD endpoints**
   - Extend Idea model with comments array
   - Implement POST /api/ideas/:id/comments (add comment)
   - Implement GET /api/ideas/:id/comments (get comments)
   - Implement DELETE for own comments
   - Add comment author and timestamp
   - Files: models/Idea.js, controllers/ideaController.js

3. **feat: Add milestones tracking to idea model and implement milestone endpoints**
   - Add milestones array to Idea schema
   - Implement milestone CRUD (POST, PUT, DELETE)
   - Add completion status tracking
   - Calculate progress percentage
   - Files: models/Idea.js, controllers/ideaController.js

4. **feat: Build idea detail page with full information display**
   - Create pages/IdeaDetailPage.jsx
   - Display idea title, description, funding goal, stage, category
   - Show creator/author information
   - Fetch data using React Query
   - Files: pages/IdeaDetailPage.jsx

5. **feat: Implement like button and comment section components**
   - Build components/LikeButton.jsx
   - Build components/CommentSection.jsx
   - Add real-time like count updates
   - Add comment form with validation
   - Handle authenticated user checks
   - Files: components/LikeButton.jsx, components/CommentSection.jsx, context/AuthContext.jsx

6. **feat: Add milestone tracker and statistics components to detail page**
   - Build components/MilestoneTracker.jsx
   - Build components/IdeaStats.jsx
   - Display progress bar for milestones
   - Show engagement stats (likes, comments, views)
   - Build components/IdeaAuthor.jsx with link to creator profile
   - Files: components/MilestoneTracker.jsx, components/IdeaStats.jsx, components/IdeaAuthor.jsx

### API Endpoints Used
- `GET /api/ideas/:id` (from Member 2)
- `POST /api/ideas/:id/like` (new)
- `GET /api/ideas/:id/comments` (new)
- `POST /api/ideas/:id/comments` (new)
- `POST /api/ideas/:id/milestones` (new)

---

## 💬 MEMBER 4: Chat & Real-time Notifications

### Feature Overview
Real-time messaging system where innovators and investors can chat directly. Includes conversation list, message display, typing indicators, read receipts, and real-time notifications for likes, comments, and messages.

### What Member 4 Builds

#### Backend Components
- **Socket.IO Events:** Connection, messages, typing indicators, read receipts
- **Routes:** `/api/chat`, `/api/chat/create`, `/api/chat/:id/messages`, `/api/notifications`
- **Controllers:** Chat creation, message persistence, notification logic
- **Models:** Chat schema, Notification schema
- **Services:** Message sync, notification delivery

#### Frontend Components
- **ChatPage.jsx** - Main chat interface
- **ConversationList.jsx** - List of conversations
- **MessageList.jsx** - Messages in current conversation
- **MessageInput.jsx** - Input for sending messages
- **NotificationsPage.jsx** - Notification center
- **NotificationBell.jsx** - Real-time notification indicator
- **SocketContext.jsx** - Socket.IO client management

### Files & Folders

**Backend:**
```
backend/
├── controllers/socketController.js (Socket.IO events)
├── models/Chat.js              (Chat schema)
├── models/Notification.js      (Notification schema)
├── routes/chat.js              (Chat endpoints)
├── routes/notifications.js     (Notification endpoints)
├── services/chatSyncWorker.js  (Message sync)
└── server.js                   (Socket.IO setup)
```

**Frontend:**
```
frontend/src/
├── pages/ChatPage.jsx          (Chat interface)
├── pages/NotificationsPage.jsx (Notifications center)
├── components/ConversationList.jsx (Conversations)
├── components/MessageList.jsx  (Messages display)
├── components/MessageInput.jsx (Message input)
├── components/NotificationBell.jsx (Notification icon)
├── context/SocketContext.jsx   (Socket management)
├── services/api.js             (Chat API calls)
└── utils/socketEvents.js       (Event handlers)
```

### 6 Commits by Member 4

1. **feat: Create Chat and Notification models with schemas**
   - Create models/Chat.js with participants, messages, metadata
   - Create models/Notification.js with type, message, read status
   - Add indexes for queries
   - Files: models/Chat.js, models/Notification.js

2. **feat: Implement chat endpoints for creating conversations and listing chats**
   - Create routes/chat.js
   - Implement POST /api/chat/create (start conversation)
   - Implement GET /api/chat (get user's conversations)
   - Add user-to-user chat finding logic
   - Files: routes/chat.js, controllers/chatController.js

3. **feat: Implement message persistence endpoints**
   - Add GET /api/chat/:id/messages (get message history)
   - Add POST /api/chat/:id/messages (save message to DB)
   - Add message metadata (sender, timestamp, read status)
   - Implement pagination for message history
   - Files: controllers/chatController.js, routes/chat.js

4. **feat: Setup Socket.IO server with real-time messaging events**
   - Create controllers/socketController.js
   - Setup Socket.IO in server.js
   - Implement socket:connection event
   - Implement socket:message event
   - Implement socket:typing event
   - Add broadcast to participants
   - Files: server.js, controllers/socketController.js

5. **feat: Create Notification model and implement notification endpoints and events**
   - Implement POST /api/notifications (create notification)
   - Implement GET /api/notifications (get user notifications)
   - Implement PUT /api/notifications/:id/read (mark as read)
   - Emit notifications via socket.io for real-time delivery
   - Connect notifications to Member 3's likes/comments
   - Files: routes/notifications.js, controllers/notificationController.js, controllers/socketController.js

6. **feat: Build chat UI, notification center, and Socket.IO client integration**
   - Create pages/ChatPage.jsx
   - Create components/ConversationList.jsx
   - Create components/MessageList.jsx
   - Create components/MessageInput.jsx
   - Create context/SocketContext.jsx with socket client
   - Create pages/NotificationsPage.jsx
   - Build components/NotificationBell.jsx
   - Files: pages/ChatPage.jsx, pages/NotificationsPage.jsx, components/*, context/SocketContext.jsx

### API Endpoints & Events Provided
- `POST /chat/create` → Start conversations
- `GET /api/chat` → List conversations
- `POST /api/chat/:id/messages` → Send message (also broadcasts via socket)
- `socket:message` → Real-time message delivery
- `socket:typing` → Typing indicators
- `socket:notification` → Real-time notifications

---

## 📊 Summary Table

| Member | Feature | Focus | Key Files | Commits |
|--------|---------|-------|-----------|---------|
| **1** | Auth & User Management | User registration, login, profile, settings | User.js, auth.js, LoginPage.jsx, ProfilePage.jsx | 6 |
| **2** | Ideas Dashboard & Marketplace | Browse ideas, filter, search, create ideas | Idea.js, ideas.js, IdeasPage.jsx, IdeaCard.jsx | 6 |
| **3** | Idea Details, Likes & Comments | View details, like, comment, milestones | IdeaDetailPage.jsx, LikeButton.jsx, Comments | 6 |
| **4** | Chat & Notifications | Real-time messages, notifications, Socket.IO | Chat.js, ChatPage.jsx, SocketContext.jsx | 6 |

---

## 🔄 Feature Integration Points

### Member 1 → Others
- Provides user authentication
- Enables all other features (requires login)
- Used by: 2, 3, 4 for user context

### Member 2 → Member 3
- Provides ideas list
- Member 3 builds on: idea details, likes, comments
- Used by: 3, 4 for idea information

### Member 3 → Member 4
- Provides likes/comment events
- Member 4 listens to: like, comment notifications
- Integration: Notifications triggered by 3's actions

### Member 4 Connects All
- Provides Socket.IO for real-time updates
- Connects to: 1, 2, 3 for live features
- Notifications inform users of 3's likes/comments
- Chat enables direct communication about ideas from 2

---

## ⏱️ Development Timeline

**Phase 1: Foundation (1-2 hours)** - Member 1
- User model, registration, login working
- Other members can now authenticate

**Phase 2: Content (2-3 hours)** - Member 2 (parallel with 1)
- Ideas model and CRUD
- Marketplace browsing working
- Ready for Members 3 & 4 to use

**Phase 3: Interactions (2-3 hours)** - Members 3 & 4 (parallel)
- Member 3: Likes, comments working
- Member 4: Chat and notifications working

**Phase 4: Integration (1 hour)** - All
- Full app test
- Real-time updates working end-to-end
- Demo ready

**Total: 6-9 hours for 4 people**

---

## 📋 Git Commit Strategy

Each member makes **6 commits** showing incremental progress:

**Member 1 (Auth):** 
1. Setup server + User model
2. Registration endpoint
3. Login + JWT
4. Middleware + protected routes
5. Frontend login page
6. Profile pages + AuthContext

**Member 2 (Ideas):**
1. Idea model + schema
2. CRUD endpoints
3. Filtering + search
4. Dashboard page
5. Browse page + filters
6. Idea cards + home page

**Member 3 (Details):**
1. Likes endpoint + model
2. Comments endpoint + model
3. Milestones endpoint + model
4. Detail page
5. Like + comment components
6. Milestones + stats components

**Member 4 (Chat):**
1. Chat + Notification models
2. Chat creation endpoints
3. Message persistence
4. Socket.IO setup
5. Notifications system
6. Chat UI + Socket client

---

## ✅ Verification Checklist

- [ ] 24 commits total (6 per member)
- [ ] Each feature is complete (frontend + backend)
- [ ] Authentication working with all apps
- [ ] Ideas CRUD working
- [ ] Likes/comments working
- [ ] Chat working
- [ ] Notifications working
- [ ] Real-time updates functional
- [ ] All features integrated
- [ ] Demo runs smoothly

---

**Each member builds ONE complete feature from frontend to backend = True full-stack capability! 🚀**
