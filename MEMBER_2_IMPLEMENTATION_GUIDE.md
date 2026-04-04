# Member 2: Ideas Dashboard & Marketplace Implementation Guide

## Overview
Member 2 is responsible for the **Ideas Dashboard & Marketplace** feature. This includes the complete backend API for managing ideas with advanced filtering, searching, and full frontend UI for browsing and displaying ideas.

## Feature Breakdown

### Backend Implementation

#### 1. Idea Model (`backend/models/Idea.js`)
- Complete Mongoose schema with all required fields
- Relationships: Creator (User ref), Collaborators, Investments, Comments, Likes
- Enum validations: Category (8 types), Stage (5 development stages), Status (draft/published/funded/cancelled)
- Advanced fields: impactScore, views counter, tags, milestones, attachments, videoUrl
- Performance indexing for text search (title, description, tags) and category/stage filtering

#### 2. Ideas Routes (`backend/routes/ideas.js`)
- **GET /api/ideas** - Retrieve all published ideas with:
  - Filtering by category and stage
  - Full-text search across title, description, tags
  - Sorting options: by creation date, likes count, funding amount, impact score
  - Pagination with configurable page size
  - Returns ideas with creator, likes, and comments populated
  
- **GET /api/ideas/:id** - Retrieve single idea by ID with:
  - Auto-increment view counter
  - Population of all relationships for detail view
  
- **POST /api/ideas** - Create new idea (Protected - innovator role only):
  - Validation of required fields
  - Auto-generation of AI impact score
  - Creator assignment from authenticated user
  
- **PUT /api/ideas/:id** - Update idea (Creator only):
  - Restricted field updates (title, description, category, stage, fundingGoal, tags, status)
  - Authorization check to ensure only creator can edit
  
- **POST /api/ideas/:id/upload** - Upload attachments:
  - Multi-file upload support (max 5 files, 10MB each)
  - Firebase integration for cloud storage
  
- **POST /api/ideas/:id/like** - Toggle like on idea:
  - Like/unlike functionality
  - Notification sent to idea creator on like
  
- **POST /api/ideas/:id/comments** - Add comment to idea:
  - Validated comment content
  - Notification sent to idea creator
  
- **POST /api/ideas/:id/collaborate** - Request collaboration:
  - Prevent self-collaboration
  - Send notification to idea creator

### Frontend Implementation

#### 1. IdeasPage (`frontend/src/pages/IdeasPage.jsx`)
- **Features:**
  - Real-time search with debouncing
  - Multi-filter interface: Category (8 options), Stage (5 options)
  - Sort selector with 4 options (Latest, Most Liked, Most Funded, Highest Impact)
  - Responsive grid displaying ideas in cards
  - Pagination with previous/next buttons and numeric page selectors
  - Empty state handling with filter reset option
  
- **Components Used:**
  - IdeaCard: Displays individual idea with thumbnail, badges, funding progress, stats, creator info
  - Filter form with dropdowns and search input
  - React Query integration for data fetching with keep previous data option
  
- **Data Fetching:**
  - Uses React Query with query key array for dependent filters
  - Supports simultaneous filtering and pagination
  - Configurable limit (12 items per page)

#### 2. DashboardPage (`frontend/src/pages/DashboardPage.jsx`)
- **Dual Views (Innovator vs Investor):**
  
  **Innovator View:**
  - Stat cards: Total Ideas, Total Funding, Total Likes, Total Views
  - Shows percentage change from last month
  - Recent ideas grid (2-column on medium screens)
  - Quick actions: Submit New Idea, Message Investors, AI Assistant
  - Top Investors leaderboard (5 investors with rank, profile, stats)

  **Investor View:**
  - Stat cards: Total Investments, Total Invested, Successful Investments, Reputation Score
  - Latest ideas from marketplace
  - Investor-specific actions: Browse Ideas, Investor Rooms, AI Assistant
  
- **Components:**
  - StatCard: Shows title, value, icon, background color, percentage change
  - IdeaCard (condensed): Shows title, description, category, stats, funding progress
  - Quick Action buttons with proper routing
  - Leaderboard list with ranking display

#### 3. HomePage (`frontend/src/pages/HomePage.jsx`)
- **Landing Page Sections:**
  - Navigation header with theme toggle (dark/light mode)
  - Hero section with call-to-action buttons
  - Platform statistics: 10,000+ ideas, $50M+ raised, 5,000+ users, 95% success rate
  - Features showcase: 4 main features (Submit Ideas, Find Investors, Collaborate, AI Assistant)
  - How it works: 3-step process (Submit → Connect → Get Funded)
  - Testimonials: 3 user testimonials with avatars and ratings
  - Call-to-action section for signup
  - Footer with branding
  
- **Design Elements:**
  - Gradient backgrounds and animations using Framer Motion
  - Dark mode support throughout
  - Responsive grid layouts
  - Smooth scroll animations for sections

## Technical Stack

### Backend
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Middleware:** 
  - Authentication/Authorization (`requireRole` for protected routes)
  - Request validation (Joi schemas)
- **External Services:** Firebase for file storage
- **Real-time:** Socket.IO ready for future notifications

### Frontend
- **Framework:** React 18
- **Styling:** Tailwind CSS
- **Data Fetching:** React Query
- **Routing:** React Router v6
- **Animations:** Framer Motion
- **UI Components:** Custom reusable components (Button, Input, LoadingSpinner)
- **Icons:** Lucide React

## API Endpoints Summary

```
GET    /api/ideas                - List all published ideas with filters
GET    /api/ideas/:id            - Get idea detail
POST   /api/ideas                - Create new idea
PUT    /api/ideas/:id            - Update idea
POST   /api/ideas/:id/upload     - Upload attachments
POST   /api/ideas/:id/like       - Like/unlike idea
POST   /api/ideas/:id/comments   - Add comment
POST   /api/ideas/:id/collaborate - Request collaboration
```

## Key Features in Action

### Filtering Flow
1. User selects category and/or stage on IdeasPage
2. Enters search query in search box
3. Chooses sort order
4. React Query triggers new fetch with query parameters
5. Ideas grid updates with matching results
6. Pagination resets to page 1

### Idea Creation Flow
1. Innovator clicks "Submit Idea" button
2. Form submission with validation
3. Backend generates AI impact score automatically
4. Idea created with status "draft"
5. User redirected to idea detail page

### Dashboard Stats Flow
1. Component mounts, checks user type
2. React Query fetches user statistics
3. Stat cards render with animations
4. Recent ideas/leaderboard load in parallel
5. Dashboard shows personalized content based on role

## File Structure
```
Syntax_Syndicate_Hacksagon/
├── backend/
│   ├── models/
│   │   └── Idea.js (NEW)
│   └── routes/
│       └── ideas.js (NEW)
├── frontend/
│   └── src/
│       └── pages/
│           ├── IdeasPage.jsx (NEW)
│           ├── DashboardPage.jsx (NEW)
│           └── HomePage.jsx (NEW)
```

## Commits Made

1. **Commit 1:** `feat: Create Idea model with schema and indexing`
   - Idea.js model with complete schema, relationships, validations
   - Database indexes for search and filtering performance

2. **Commit 2:** `feat: Implement ideas CRUD endpoints (GET all, GET one, POST, PUT, DELETE)`
   - All 7 API endpoints for ideas management
   - Filtering, search, pagination logic
   - Like, comment, collaboration, upload functionality

3. **Commit 3:** `feat: Build frontend ideas pages (browsing, dashboard, and landing)`
   - IdeasPage with advanced filtering UI
   - DashboardPage with stats and role-based views
   - HomePage landing page with features and testimonials

4. **Commit 4:** `docs: Add Member 2 implementation guide and documentation`
   - This implementation guide
   - Complete feature documentation

## Integration Notes

- Requires `User` model to be available (from Member 1)
- Requires `Auth`, `Validation` middleware from Member 1
- Depends on `helpers.js` for `uploadFileToFirebase` and `generateImpactScore`
- Uses `notificationController` for sending notifications
- ThemeContext must be available for HomePage theme toggle

## Future Enhancements

- Advanced analytics for idea performance
- AI-powered recommendation engine
- Real-time collaboration websocket integration
- Advanced search with saved filters
- Idea comparison tools for investors
- Export to PDF functionality
- Integration with payment processing for investments
