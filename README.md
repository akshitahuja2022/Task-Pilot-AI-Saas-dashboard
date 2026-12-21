# TaskPilot AI – AI-Powered Project & Task Management SaaS

TaskPilot AI is a project and task management application designed to help users organize projects, manage daily tasks, track productivity, and improve their workflow through an intuitive dashboard and AI-powered assistance.

The application consists of a React.js frontend and a Node.js/Express.js backend, with a deployed frontend on Vercel and backend on Render.

## 🚀 Live Demo

| Component | URL |
|---|---|
| Frontend Application | https://taskpilot-ai-livid-eight.vercel.app/ |
| Backend API | https://task-pilot-ai-backend.onrender.com |
| GitHub Repository | https://github.com/akshitahuja2022/Task-Pilot-AI-Saas-dashboard |
| UI/UX design | [docs/DESIGN.md](docs/DESIGN.md), Figma: TODO |
| Testing report | [docs/TESTING.md](docs/TESTING.md) |
| AI development notes | [docs/AI_DEVELOPMENT.md](docs/AI_DEVELOPMENT.md) |

## 🎯 Project Objectives

- Build a professional and responsive SaaS dashboard.
- Provide a centralized workspace for project and task management.
- Implement secure user authentication and protected resources.
- Integrate frontend and backend using REST APIs.
- Introduce AI-powered productivity assistance.
- Follow reusable component architecture and clean coding practices.
- Deploy the application using modern cloud platforms.

## ✨ Key Features

### 1. Authentication System
- User registration and login.
- Secure password handling.
- JWT-based authentication.
- Protected application routes.
- User-specific workspace.

### 2. Dashboard
- Centralized project management dashboard.
- Project and task overview.
- Productivity-related information.
- Organized navigation and dashboard layout.

### 3. Project Management
- Create and manage projects.
- View project details.
- Update project information.
- Delete projects.
- Track project progress and status.

### 4. Task Management
- Create and manage tasks.
- Update task information.
- Manage task status and priority.
- Organize tasks according to projects.
- Track task progress.

### 5. AI Assistant
- AI-powered productivity assistance.
- Task and project-related suggestions.
- AI-generated responses to user prompts.

*Document the exact AI provider and features implemented in your deployed version.*

### 6. User Interface
- Responsive dashboard interface.
- Reusable React components.
- Sidebar navigation.
- Interactive dashboard elements.
- Consistent UI styling.

## 🛠️ Technology Stack

### Frontend
- React.js
- JavaScript (ES6+)
- HTML5
- CSS3
- [Add the styling library and other packages actually used]

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt

### AI Integration
- [Add the actual AI provider and model]
- REST API integration
- Prompt engineering
- AI response handling

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman
- Vercel
- Render
- MongoDB Atlas

## 🏗️ Application Architecture

The application follows a client-server architecture.

```text
             USER
               |
               v
       React.js Frontend
          (Vercel)
               |
               | REST API Requests
               v
       Node.js / Express.js
            Backend
           (Render)
               |
        +------+------+
        |             |
        v             v
     MongoDB       AI Service
      Atlas       (If integrated)
```

### Frontend Responsibilities
- User interface and dashboard rendering.
- Client-side routing.
- Form handling and validation.
- API communication.
- Authentication state management.
- Displaying project and task information.

### Backend Responsibilities
- REST API development.
- Authentication and authorization.
- Business logic.
- Database operations.
- Request validation and error handling.
- AI service integration, where implemented.

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Git
- Code editor

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd TaskPilot-AI
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Create a `.env` file and configure the backend API URL using the environment variable expected by your frontend application.

```env
BACKEND_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

### 3. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
AI_API_KEY=your_ai_api_key
CLIENT_URL=http://localhost:3000
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
GEMINI_API_KEY=
GEMINI_MODEL=
GEMINI_FALLBACK_MODELS=
```

Use only the environment variables required by your actual implementation.

Start the backend:

```bash
npm run start
```

## 🔌 API Integration

The frontend communicates with the backend through REST APIs.

The following are representative API routes from the project requirements. Verify the actual implemented routes before treating this list as the final API reference.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| POST | /api/auth/logout | Logout user |
| GET | /api/auth/me | Get current user |
| GET | /api/projects | Get projects |
| POST | /api/projects | Create project |
| PATCH | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |
| GET | /api/tasks | Get tasks |
| POST | /api/tasks | Create task |
| PATCH | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| POST | /api/ai/chat | AI assistant conversation |
| GET | /api/ai/conversations | Conversation list |
| GET | /api/ai/conversations/:id | One conversation |

## 🤖 AI Development and Integration

AI-assisted development can be used to improve development efficiency, generate implementation ideas, debug issues, and optimize application architecture.

Documentation should include:

- AI tools used during development.
- Prompts used for generating components and application logic.
- AI-generated code reviewed and modified.
- Improvements made after testing generated code.
- AI provider and API integration details.
- Error handling and API security.

## 🎨 UI/UX Design

The application focuses on a clean SaaS dashboard experience.
Figma: 

## 🧪 Testing and Quality Assurance

Testing should cover:

- User registration and login.
- Authentication and protected routes.
- Project creation, updating, and deletion.
- Task creation, updating, and deletion.
- API request and response handling.
- Form validation.
- Error and loading states.
- Responsive UI.
- AI response handling.

Testing tools:

- Vitest
- React Testing Library
- Playwright
- Postman

Testing results and screenshots: 

Only list tools and tests as completed after actually executing them.

## 🚀 Deployment

### Frontend Deployment
- Platform: Vercel
- Live URL: https://taskpilot-ai-livid-eight.vercel.app/

### Backend Deployment
- Platform: Render
- Live URL: https://task-pilot-ai-backend.onrender.com

### Database
- MongoDB Atlas.

Production environment variables should be configured securely through the hosting platforms.

## 📈 Future Improvements

- Advanced analytics and productivity reports.
- Improved AI-powered task recommendations.
- Real-time task collaboration.
- Team management and role-based permissions.
- Notifications and reminders.
- Advanced project filtering and search.
- Automated testing and CI/CD improvements.

## 📋 Project Deliverables

| No. | Deliverable | Submission |
|---|---|---|
| 1 | Project Source Code | GitHub repository |
| 2 | Live Project | Vercel deployment |
| 3 | Backend Deployment | Render deployment |
| 4 | UI/UX Design | Figma or design documentation |
| 5 | AI Integration | AI implementation documentation |
| 6 | API Integration | API documentation |
| 7 | Testing Report | Testing results and screenshots |
| 8 | Project Documentation | README.md |
| 9 | AI Development Documentation | AI prompts and workflow |

## 👨‍💻 Author

**Akshit Ahuja**

## 📄 License

This project is developed as part of an AI-Powered SaaS Dashboard development assignment.
