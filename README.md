# TaskFlow – Full-Stack Task & Productivity Manager

TaskFlow is a modern, professional SaaS task and productivity management web application. Built with **React 18**, **TypeScript**, **Tailwind CSS**, **Express.js**, and **MongoDB / Mongoose**, TaskFlow combines a distraction-free user experience with robust architectural design, strict tenant data isolation, and live database-driven productivity metrics.

---

## 🌟 Key Features

### 1. Interactive SaaS Landing Page
- Minimalist hero section: *"Take control of your day."*
- Value proposition, feature highlights, and clear call-to-actions.
- Direct navigation for logged-in and new users.

### 2. Secure Authentication & User Management
- User registration and login with real-time field validation.
- Passwords salted and hashed with **bcryptjs** (cost factor 10).
- Stateless **JWT-based authentication** with 7-day expiration.
- Express rate limiting (`express-rate-limit`) on auth endpoints to prevent brute-force attacks.
- Protected client-side and server-side routes with automatic token renewal and expiration handling.

### 3. Real-Time Productivity Dashboard
- **Personalized Welcome**: Displays active user's name and dynamic workspace overview.
- **Genuine Database Metrics**:
  - **Total Tasks**: Aggregate count of all tasks for the authenticated user.
  - **Completed Tasks**: Tasks marked as finished with a real-time completion percentage progress bar.
  - **Pending Tasks**: Broken down into To Do and In Progress.
  - **Overdue Tasks**: Automatically flagged if the due date is in the past and the task remains incomplete.
- **Weekly Productivity Chart**: Recharts-powered visualization plotting tasks created vs. completed across the last 7 days.
- **Upcoming Deadlines**: Top 5 critical items due next.
- **Recent Tasks**: Quick-access list with instant completion toggles.

### 4. Comprehensive Task Management
- Create, view, edit, and delete tasks.
- Properties: Title, Description, Category, Priority (`Low`, `Medium`, `High`), Status (`To Do`, `In Progress`, `Completed`), and Due Date.
- Real-time search by task title or description.
- Multi-dimensional filters: Filter by status, priority, and category.
- Flexible sorting: Sort by creation date, due date, or priority in ascending or descending order.
- Toggle between **Grid View** and **List View**.

### 5. Interactive Kanban Board
- Three organized workflow columns: **To Do**, **In Progress**, and **Completed**.
- HTML5 Drag-and-Drop support: drag cards between columns for instant status updates.
- Working status-change selectors directly on every card.
- Quick `+` button on each column header to add tasks pre-assigned to that stage.

### 6. Profile & Security Settings
- User information overview with membership date.
- Update profile name with input validation.
- Secure change password workflow requiring current password verification.
- One-click sign out.

---

## 🏗️ Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS (custom purple/violet brand accents `#7c3aed`)
- **Routing**: React Router DOM (v6)
- **HTTP Client**: Axios with global interceptors
- **Icons**: Lucide React
- **Data Visualization**: Recharts

### Backend
- **Runtime**: Node.js (v20+)
- **Server Framework**: Express.js with TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Zero-Config Fallback**: Automatic `mongodb-memory-server` startup if a standalone MongoDB instance is not detected, enabling instant local execution with zero setup!
- **Authentication**: JSON Web Tokens (`jsonwebtoken`)
- **Password Security**: `bcryptjs`
- **Security Middleware**: CORS, `express-rate-limit`

---

## 📁 Project Structure

```
taskflow/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts                 # MongoDB connection & in-memory fallback
│   │   ├── controllers/
│   │   │   ├── authController.ts     # Register, Login, Current User
│   │   │   ├── taskController.ts     # Task CRUD, filters, and stats aggregation
│   │   │   └── userController.ts     # Profile and password management
│   │   ├── middleware/
│   │   │   ├── authMiddleware.ts     # JWT verification & tenant context
│   │   │   ├── errorMiddleware.ts    # Centralized error & 404 handler
│   │   │   └── rateLimiter.ts        # Express rate limiting
│   │   ├── models/
│   │   │   ├── User.ts               # User schema with pre-save bcrypt hook
│   │   │   └── Task.ts               # Task schema with composite indexes
│   │   ├── routes/
│   │   │   ├── authRoutes.ts         # /api/auth
│   │   │   ├── taskRoutes.ts         # /api/tasks
│   │   │   └── userRoutes.ts         # /api/users
│   │   ├── types/
│   │   │   └── index.ts              # Backend TypeScript definitions
│   │   ├── utils/
│   │   │   └── jwt.ts                # Token generation & verification
│   │   ├── app.ts                    # Express application setup
│   │   └── server.ts                 # Server entrypoint
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Button.tsx        # Versatile button with loading & icon support
│   │   │   │   ├── Input.tsx         # Accessible input with error/helper states
│   │   │   │   ├── Modal.tsx         # Backdrop modal with escape-key handling
│   │   │   │   ├── Badge.tsx         # Priority, Status, and Category badges
│   │   │   │   └── EmptyState.tsx    # Clean SaaS empty state
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.tsx        # Top navigation with new task CTA
│   │   │   │   ├── Sidebar.tsx       # Workspace navigation & user drawer
│   │   │   │   └── AppLayout.tsx     # Responsive layout wrapper
│   │   │   ├── tasks/
│   │   │   │   ├── TaskCard.tsx      # Draggable task card with action menu
│   │   │   │   ├── TaskModal.tsx     # Task creation/editing dialog
│   │   │   │   ├── TaskFilters.tsx   # Search, filter, and sort controls
│   │   │   │   └── KanbanBoard.tsx   # 3-column interactive Kanban board
│   │   │   └── dashboard/
│   │   │       ├── StatCard.tsx      # Metric cards with icons & progress bar
│   │   │       ├── ProductivityChart.tsx # Recharts weekly productivity
│   │   │       ├── UpcomingDeadlines.tsx # Next due items
│   │   │       └── RecentTasksList.tsx   # Recently updated items
│   │   ├── contexts/
│   │   │   ├── AuthContext.tsx       # Authentication state & actions
│   │   │   └── TaskContext.tsx       # Task state, filters & stats
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   └── useTasks.ts
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx       # Public marketing page
│   │   │   ├── LoginPage.tsx         # Sign in page with demo credentials
│   │   │   ├── RegisterPage.tsx      # Sign up page
│   │   │   ├── DashboardPage.tsx     # Metrics & analytics dashboard
│   │   │   ├── TasksPage.tsx         # All tasks with list/grid toggle
│   │   │   ├── KanbanPage.tsx        # Full Kanban board
│   │   │   └── ProfilePage.tsx       # Profile details & password change
│   │   ├── services/
│   │   │   ├── api.ts                # Axios instance with auth interceptors
│   │   │   ├── authService.ts        # Auth API endpoints
│   │   │   ├── taskService.ts        # Task API endpoints
│   │   │   └── userService.ts        # Profile API endpoints
│   │   ├── types/
│   │   │   └── index.ts              # Frontend TypeScript definitions
│   │   ├── utils/
│   │   │   └── dateUtils.ts          # Date formatting & overdue calculations
│   │   ├── App.tsx                   # Route definitions & protection
│   │   ├── main.tsx                  # React entry point
│   │   └── index.css                 # Tailwind directives & scrollbar styles
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── .env.example
├── .gitignore
├── package.json                      # Root workspace scripts
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18 or higher (v20+ recommended)
- **npm**: v9 or higher
- *(Optional)* **MongoDB**: Local MongoDB community service or MongoDB Atlas cluster. (If omitted, the server automatically boots an in-memory MongoDB server).

---

### Installation

1. **Clone or enter the project directory**:
   ```bash
   cd taskflow
   ```

2. **Install all dependencies**:
   ```bash
   # From the root directory:
   npm run install:all
   ```
   Or install in each folder individually:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

---

### Environment Variables

#### Backend (`backend/.env`)
Create a `.env` file inside the `backend` folder:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=supersecret_taskflow_jwt_key_change_in_production_928374
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```
> **Note**: If your local MongoDB daemon is not running, TaskFlow will automatically fallback to an in-memory database server so you can test right away!

#### Frontend (`frontend/.env`)
Create a `.env` file inside the `frontend` folder:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

### Running the Application

You can run both backend and frontend from the root, or in separate terminal windows:

#### Option A: Running from Root
```bash
# Terminal 1: Backend
npm run dev:backend

# Terminal 2: Frontend
npm run dev:frontend
```

#### Option B: Running in Individual Folders
```bash
# Backend (Port 5000)
cd backend
npm run dev

# Frontend (Port 5173)
cd frontend
npm run dev
```

Open your browser and navigate to:
```
http://localhost:5173
```

---

## 📡 REST API Reference

### Authentication
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new user (`name`, `email`, `password`) | Public (Rate-limited) |
| `POST` | `/api/auth/login` | Authenticate user & return JWT | Public (Rate-limited) |
| `GET` | `/api/auth/me` | Fetch currently authenticated user | Protected |

### Tasks
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/tasks` | Get all tasks for user (supports `search`, `status`, `priority`, `category`, `sortBy`, `sortOrder`) | Protected |
| `POST` | `/api/tasks` | Create a new task | Protected |
| `GET` | `/api/tasks/:id` | Get single task by ID | Protected |
| `PUT` | `/api/tasks/:id` | Update existing task | Protected |
| `DELETE` | `/api/tasks/:id` | Delete task | Protected |
| `GET` | `/api/tasks/stats/summary` | Aggregate dashboard metrics (total, completed, pending, overdue, completion %, weekly trend) | Protected |

### User Profile
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/users/profile` | Get current user's profile | Protected |
| `PUT` | `/api/users/profile` | Update profile name | Protected |
| `PUT` | `/api/users/change-password` | Update account password | Protected |

---

## 🛡️ Security Implementations

1. **Password Hashing**: Passwords are never stored in plaintext. They are salted and hashed using `bcryptjs` with 10 salt rounds in a Mongoose pre-save middleware.
2. **Strict Multi-Tenant Isolation**: Every database query for tasks enforces `{ userId: req.user._id }`. Users can never query, modify, or delete another user's tasks.
3. **Data Sanitization & Validation**: Email regex checks, password length minimums, and strict enum checking on Task status and priority.
4. **Brute Force Protection**: Express rate limiting on `/api/auth/register` and `/api/auth/login`.
5. **Cross-Origin Resource Sharing (CORS)**: Configured to accept requests from authorized frontend origins.
6. **Centralized Error Handling**: Errors are captured by custom middleware without leaking internal stack traces in production.

---

## 🧪 Testing Checklist
- [x] Backend TypeScript compilation (`tsc --noEmit`)
- [x] Frontend TypeScript compilation (`tsc --noEmit`)
- [x] User registration & validation
- [x] User login & JWT authorization
- [x] Task creation, editing, deletion
- [x] Drag-and-drop & status change controls on Kanban board
- [x] Multi-criteria filtering (search, priority, status, category)
- [x] Live stats calculations (no mocked numbers)
- [x] Change password & update profile
- [x] Multi-tenant isolation verification
