# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Dev server**: `npm run dev` - Starts Vite development server
- **Build**: `npm run build` - Creates production build
- **Lint**: `npm run lint` - Runs ESLint
- **Preview**: `npm run preview` - Preview production build

## Project Architecture

This is a React + Vite application for a Teacher Management System (StudentsPlus-Teacher). The application is built in Thai and includes student attendance tracking, leave request management, and announcements.

### Authentication System

**JWT-Based Authentication**: Uses session-based token storage (no localStorage persistence). Tokens automatically expire and users must re-login on each browser session.

**API Integration**: Connects to real backend API (ngrok tunnel). Login credentials:
- Username: `TR2025009`
- Password: `1234567890`
- Role: `teacher` (fixed role - no role selection in UI)

**Auto-Session Management**: 
- Tokens are automatically validated on each request
- Expired tokens trigger automatic logout and redirect to login
- Session clears completely on page refresh/reload

### Core Structure

**Layout System**: Features a responsive sidebar layout that supports both desktop (rail mode) and mobile (drawer mode) views. The layout adapts using CSS classes (`is-rail`, `is-open`) and includes backdrop overlay for mobile.

**Feature-Based Architecture**: Organized by domain features rather than technical concerns:
- `src/features/` - Contains domain-specific modules (auth, dashboard, leave-requests, announcements, profile, summary)
- Each feature includes its own API module, components, and pages
- `src/api/` - Centralized HTTP client and endpoint definitions

### API Configuration

**Environment Variables**: API endpoints configured via `.env.local`:
- `VITE_API_BASE_URL` - Base API URL (currently: `https://4155ed8b57e1.ngrok-free.app`)
- `VITE_API_DEBUG=1` - Enable API request logging
- `VITE_USE_MOCKS=0` - Disable mock data (use real API)
- All API paths are configurable via environment variables (AUTH_LOGIN_PATH, DASHBOARD_PATH, etc.)

## Complete Project File Structure

### Frontend Structure (React + Vite)
```
StudentsPlus-Teacher/
├── .env.local                     # Environment configuration
├── .gitignore                     # Git ignore rules
├── CLAUDE.md                      # Project documentation & instructions
├── WEBSITE_OVERVIEW.md            # Complete system overview
├── README.md                      # Basic project information
├── package.json                   # Node.js dependencies & scripts
├── package-lock.json              # Locked dependency versions
├── vite.config.js                 # Vite build configuration
├── eslint.config.js               # ESLint linting rules
├── index.html                     # HTML entry point
├── public/                        # Static assets
│   └── [static files]
└── src/                          # React application source code
    ├── api/                      # API integration layer
    │   ├── http.js              # JWT-enabled HTTP client
    │   └── endpoints.js         # API endpoint definitions
    ├── app/                     # Main application & routing
    │   ├── App.jsx             # Root component with auth flow
    │   ├── routes.js           # Route definitions with Thai labels
    │   └── layout/             # Layout components
    │       └── Sidebar.jsx     # Responsive sidebar navigation
    ├── assets/                  # Static assets (images, icons)
    ├── components/              # Reusable UI components
    │   ├── Card.jsx            # Container component
    │   ├── CommonModal.jsx     # Modal dialogs
    │   ├── Pagination.jsx      # Table pagination
    │   ├── ToastHost.jsx       # Notification system
    │   ├── Controls.jsx        # Form controls
    │   └── ui/                 # Additional UI components
    ├── features/               # Feature-based domain modules
    │   ├── auth/               # Authentication system
    │   │   ├── LoginPage.jsx   # Login interface
    │   │   └── authApi.js      # Authentication API calls
    │   ├── dashboard/          # Daily attendance & statistics
    │   │   ├── DashboardPage.jsx # Main dashboard interface
    │   │   └── dashboardApi.js   # Dashboard data API
    │   ├── announcements/      # School announcements
    │   │   ├── AnnouncementsPage.jsx # Announcement management
    │   │   └── announceApi.js      # Announcements CRUD API
    │   ├── leave-requests/     # Student leave management
    │   │   ├── LeaveRequestsPage.jsx # Leave request interface
    │   │   ├── LeaveRequestDetail.jsx # Detailed leave view
    │   │   └── leaveRequestsApi.js    # Leave requests API
    │   ├── profile/            # Teacher profile settings
    │   │   ├── ProfileSettingsPage.jsx # Profile management
    │   │   ├── ChangePasswordForm.jsx  # Password change
    │   │   └── profileApi.js           # Profile API calls
    │   └── summary/            # Reports & data export
    │       ├── SummaryReportPage.jsx # Report generation
    │       └── summaryApi.js         # Summary data API
    ├── hooks/                  # Custom React hooks
    │   └── useMe.js           # User session management hook
    ├── mocks/                 # Mock data (legacy - not used)
    ├── styles/                # CSS styling system
    │   ├── styles.css         # Core design system & variables
    │   ├── table.css          # Data table styling with Thai typography
    │   └── responsive.css     # Mobile-first responsive breakpoints
    └── utils/                 # Utility functions & debugging tools
        └── apiTest.js         # API testing utilities for development
```

### Backend Structure (Go + Echo Framework)
```
BESystem/
├── cmd/                           # Application entry points
│   └── main.go                   # Server startup & initialization
├── config/                       # Configuration management
│   └── [config files]           # Database & app configuration
├── database/                     # Database layer
│   └── [database files]         # GORM connection & migrations
├── docs/                         # API documentation
├── handlers/                     # REST API request handlers
│   ├── auth_handler.go          # Authentication & user management
│   ├── dashboard_handler.go     # Daily statistics & summaries
│   ├── teacher_handler.go       # Teacher profile management
│   ├── teacher_account_handler.go # Teacher account operations
│   ├── teacher_profile_handler.go # Profile-specific operations
│   ├── student_handler.go       # Student information management
│   ├── student_move_handler.go  # Student transfer operations
│   ├── homeroom_handler.go      # Classroom management
│   ├── attendance_handler.go    # Attendance tracking & marking
│   ├── leave_request_handler.go # Leave request processing
│   ├── announcement_handler.go  # School announcements CRUD
│   ├── calendar_handler.go      # School calendar management
│   ├── school_handler.go        # School configuration
│   ├── health_handler.go        # Health check endpoint
│   └── helpers.go               # Shared helper functions
├── middlewares/                  # HTTP middlewares
│   └── [middleware files]       # Authentication & role-based access
├── models/                       # Database models & relationships
│   ├── user.go                  # User accounts (admin/teacher roles)
│   ├── teacher.go               # Teacher profile information
│   ├── student.go               # Student records & classroom assignments
│   ├── homeroom.go              # Classroom/homeroom definitions
│   ├── attendance.go            # Daily attendance records
│   ├── leave_request.go         # Student leave applications
│   ├── announcement.go          # School announcement content
│   └── calendar.go              # School calendar events
├── routes/                       # API routing configuration
│   └── routes.go                # Complete endpoint definitions with permissions
└── scripts/                      # Utility scripts
    └── [script files]           # Database setup, migrations, etc.
```

### Configuration Files
```
Root Level Configuration:
├── .env.local                   # Frontend environment variables
├── package.json                 # Node.js project configuration
├── vite.config.js              # Vite build tool configuration
├── eslint.config.js            # Code linting rules
└── BESystem/.env               # Backend environment variables (if exists)
```

### Key File Relationships
- **Frontend Features → Backend Handlers**: Each feature module has corresponding backend handler
- **API Endpoints**: Defined in `src/api/endpoints.js` → Maps to `BESystem/routes/routes.go`
- **Database Models**: `BESystem/models/` → Used by handlers for data operations
- **Authentication Flow**: `src/features/auth/` ↔ `BESystem/handlers/auth_handler.go`
- **Real-time Data**: `src/hooks/useMe.js` → Multiple backend endpoints for user enrichment

**HTTP Client**: Located in `src/api/http.js` with features:
- Automatic JWT token injection in Authorization header
- Comprehensive error handling with Thai error messages
- Auto-redirect on 401 Unauthorized
- Support for different HTTP status codes (401, 403, 404, 422, 500)

**API Endpoints**: Defined in `src/api/endpoints.js` using environment variables for flexibility.

### Routing and Navigation

Routes are defined in `src/app/routes.js` with Thai labels. Main sections:
- Dashboard (`/dashboard`) - Overview with statistics
- Summary Reports (`/summary`) - Consolidated reporting page
- Leave Requests (`/leaves/requests`) - Student leave management
- Announcements (`/announcements`) - School announcements
- Profile (`/profile`) - Teacher settings and password change

### State Management

Uses React useState with authentication state managed at the App level. Session-based authentication ensures users start fresh on each browser session. Each feature has its own API module (`dashboardApi.js`, `profileApi.js`, etc.) that connects to real backend endpoints.

**Data Flow**:
- `useMe` hook provides user data across components with session caching
- Individual pages manage their own loading/error states
- API responses are validated and normalized before setting state

### UI/UX Features

**Role-Based Interface**: Sidebar menu items filtered based on user role (teacher/admin)

**Responsive Design**: 
- CSS files organized in `src/styles/` (styles.css, table.css, responsive.css)
- Mobile-first approach with touch-friendly interactions
- Adaptive sidebar (drawer on mobile, rail mode on desktop)

**Error Handling**: 
- User-friendly Thai error messages for all API interactions
- Comprehensive array/object validation prevents "TypeError" crashes
- Loading states and empty data fallbacks throughout the application
- Automatic error recovery and retry mechanisms

## Key Dependencies

- **React 19.1.1** - Core framework
- **React Router DOM 7.8.1** - Client-side routing
- **Vite 7.1.3** - Build tool and dev server

## API Integration Notes

**Full API Integration**: All pages now connect to real backend API (no mock data):
- **Authentication**: JWT-based with auto-expiry and session management
- **Dashboard**: Real-time student attendance data with localStorage overrides
- **Summary Reports**: Data export functionality (CSV/XLSX)
- **Leave Requests**: Student leave request management with approve/reject
- **Announcements**: School announcement system with search
- **Profile**: User profile display and password change functionality

**Error Handling & Safety**:
- All API responses validated for array/object structure
- Comprehensive fallbacks for missing or malformed data
- User-friendly Thai error messages for all failure scenarios
- Loading states and empty data handling throughout

**Current Endpoint**: `https://4155ed8b57e1.ngrok-free.app` (ngrok tunnel to backend)

## Recent Updates (2025-09-12)

### Complete API Integration & Backend Implementation

**Major Accomplishments:**
- Successfully transitioned from ngrok tunnel to local development setup
- Implemented complete PostgreSQL database with all required tables and data
- Created full announcements backend functionality with CRUD operations
- Eliminated all mock data - system now uses 100% real API data as requested
- Fixed all form accessibility issues and browser warnings

**Key Fixes & Improvements:**

1. **Database Setup & Migration**:
   - Installed and configured PostgreSQL@14 locally
   - Created `studentsplus_teacher` database with proper user permissions
   - Implemented all required tables: users, teachers, students, homerooms, announcements, attendance, etc.
   - Added real teacher data for TR2025009 (จิตรา บุญมาก) with proper bcrypt password hashing
   - Populated sample data for testing across all modules

2. **Backend API Implementation** (`BESystem/`):
   - Created complete announcement handler (`handlers/announcement_handler.go`)
   - Added announcements routes to routing system with proper auth middleware
   - Implemented pagination, search, and CRUD operations for announcements
   - Fixed attendance handler to support real-time attendance marking
   - Ensured all endpoints follow proper authentication and role-based access

3. **Frontend API Integration**:
   - Updated `.env.local` to use `http://localhost:8080` (local backend)
   - Fixed `useMe` hook to properly enrich user data with teacher profile information
   - Removed all mock data fallbacks from API modules per explicit user request
   - Updated announcements API (`src/features/announcements/announceApi.js`) to use only real endpoints
   - Implemented proper error handling for all API calls with Thai error messages

4. **Form Accessibility Compliance**:
   - Added `id`, `name`, and `autoComplete` attributes to all form inputs
   - Implemented proper `htmlFor` label associations
   - Fixed browser warnings: "A form field element should have an id or name attribute"
   - Resolved "No label associated with a form field" warnings
   - Enhanced form usability with proper autofill support

5. **Authentication & User Experience**:
   - Fixed JWT token handling and session management
   - Implemented proper user profile display with teacher information
   - Added real-time data fetching from `/homerooms` API for teacher details
   - Ensured login with TR2025009 displays complete teacher profile (จิตรา บุญมาก, Grade 1, Room A)

**Current Architecture:**
- **Backend**: Go with Echo framework via ngrok tunnel `https://4155ed8b57e1.ngrok-free.app`
- **Database**: PostgreSQL with all tables populated with real data
- **Frontend**: React + Vite on `localhost:5173` connecting to ngrok backend
- **Authentication**: JWT-based with teacher role access to appropriate endpoints
- **Data Flow**: 100% real API data, zero mock data fallbacks

**Verified Working Features:**
- ✅ User authentication and profile display
- ✅ Dashboard with real student data
- ✅ Announcements with search and pagination
- ✅ Leave requests management
- ✅ Attendance tracking and marking
- ✅ Teacher profile settings
- ✅ Summary reports and data export

**Testing Status:**
- All major API endpoints tested and functional
- Teacher TR2025009 can access all appropriate features
- Form accessibility validated (no browser warnings)
- Database populated with realistic Thai educational data
- Both frontend and backend servers running successfully

**Current Configuration:**
- Development servers: Frontend (`npm run dev`) + Backend via ngrok tunnel
- API Base URL: `https://4155ed8b57e1.ngrok-free.app`
- Database: PostgreSQL on default port with `studentsplus_teacher` database
- Authentication: Session-based JWT tokens with auto-expiry

**Known Implementation Details:**
- Password for TR2025009: `1234567890` (bcrypt hashed in database)
- Teacher profile: จิตรา บุญมาก, Grade 1, Room A
- All API endpoints follow REST conventions with proper error handling
- Frontend form validation includes accessibility compliance
- Real-time attendance marking with status tracking

**Latest Changes (API-Only Data Implementation):**
- Completely removed mock data from `src/features/announcements/announceApi.js`
- All functions now use direct API calls: `listAnnouncements()`, `createAnnouncement()`, `deleteAnnouncement()`, `togglePinAnnouncement()`
- Backend announcement handler supports full CRUD with pagination and search
- Database contains sample announcements for testing
- System now uses 100% real API data with no fallback to mock data

**Critical Implementation Notes:**
- All API modules have been updated to remove mock data fallbacks
- Error handling maintains user-friendly Thai messages while using real API responses
- Form validation and accessibility standards maintained throughout
- Authentication tokens properly handle session expiry and auto-logout
- Backend handlers include proper role-based access control (admin vs teacher permissions)

**Development Workflow:**
1. Start PostgreSQL: `brew services start postgresql@14`
2. Start backend: `cd BESystem && go run cmd/main.go` 
3. Start frontend: `npm run dev`
4. Login with TR2025009 / 1234567890 to test all features

**Recent Problem Solutions:**
- Fixed ngrok tunnel expiry by moving to local development
- Resolved "No label associated with a form field" warnings with proper htmlFor attributes
- Fixed "A form field element should have an id or name attribute" with comprehensive form compliance
- Eliminated all TypeError crashes with proper array validation
- Implemented complete teacher profile enrichment in useMe hook

## Backend Implementation Details

### Announcements System (`BESystem/handlers/announcement_handler.go`)

**Complete CRUD Implementation:**
- `GET /announcements` - List with pagination and search (`?page=1&q=keyword`)
- `POST /announcements` - Create new announcement
- `DELETE /announcements/:id` - Delete announcement  
- `POST /announcements/:id/pin` - Toggle pin status

**Database Schema:**
```go
type Announcement struct {
    ID        uint      `json:"id" gorm:"primarykey"`
    Title     string    `json:"title" gorm:"not null"`
    Body      string    `json:"body" gorm:"type:text"`
    Author    string    `json:"author"`
    Audience  string    `json:"audience" gorm:"default:'all'"` // all, teachers, parents
    Pinned    bool      `json:"pinned" gorm:"default:false"`
    CreatedAt time.Time `json:"created_at"`
    UpdatedAt time.Time `json:"updated_at"`
}
```

**Features:**
- Case-insensitive search on title and body fields
- Pagination with configurable limit (default 20 items per page)
- Order by creation date (newest first)
- Role-based access control (admin + teacher can read/write)
- Proper error handling with JSON responses
- Input validation for required fields (title, body)

### Authentication & Role System

**User Roles:**
- `admin` - Full access to all endpoints
- `teacher` - Limited access based on `/routes/routes.go:59` group permissions

**Key Endpoints by Permission:**
- Admin-only: `/teachers`, `/students`, `/teacher-accounts`, `/school` management
- Admin + Teacher: `/announcements`, `/attendance`, `/homerooms`, `/dashboard/summary`
- Teacher profile: `/teacher/me`, `/teacher/profile`

**JWT Implementation:**
- Session-based tokens with auto-expiry
- Middleware authentication on protected routes
- Proper token validation and error responses