# TaskPilot AI – API Integration Documentation

## 1. Overview

TaskPilot AI uses a Next.js frontend integrated with a Node.js and Express.js backend through REST APIs.

The application contains 24 endpoints organized into five main groups: Authentication, Dashboard, Projects, Tasks, and AI Chat.

All frontend API requests are handled through a centralized fetch wrapper. Backend requests are processed through authentication middleware, request validation, controllers, and database operations.

The application uses JSON for API communication, except for the AI chat endpoint, which uses Server-Sent Events (SSE) for streaming responses.

## 2. API Architecture

### Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend application |
| React | UI development |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modelling |
| Zod | Request validation |
| JWT | Authentication |
| Postman | API testing |
| Fetch API | Frontend API communication |

### API Groups

| API Group | Base Path | Endpoints |
|---|---|---:|
| Authentication | `/api/auth` | 5 |
| Dashboard | `/api/dashboard` | 5 |
| Projects | `/api/projects` | 5 |
| Tasks | `/api/tasks` | 6 |
| AI Chat | `/api/ai` | 3 |
| Health | `/api/health` | 1 |

## 3. Frontend API Integration

The frontend uses a centralized API architecture to maintain consistency and avoid writing fetch logic inside individual components.

### API Request Flow

1. A page or component calls the relevant service function.
2. The service function uses the centralized API wrapper.
3. The API wrapper sends the request with credentials.
4. Next.js forwards the request to the Express backend.
5. Backend middleware handles authentication and validation.
6. The controller processes the request and interacts with MongoDB.
7. The backend returns the response to the frontend.
8. The frontend updates the UI or displays an error.

### API Layer Structure

| Layer | Responsibility |
|---|---|
| API Wrapper | Handles fetch requests, cookies, refresh tokens, and errors. |
| Services | Contains functions for individual API endpoints. |
| Pages and Hooks | Manage application state and display API results. |

### Authentication Handling

- Authentication uses HTTP-only cookies.
- Access tokens expire after 15 minutes.
- Refresh tokens expire after 7 days.
- The API wrapper automatically attempts token refresh after an eligible 401 response.
- The original request is retried after a successful refresh.
- Protected pages redirect unauthenticated users to the login page.

## 4. Backend API Development

The Express backend follows a structured architecture using routes, middleware, controllers, models, and services.

### Request Processing

1. Security headers are applied using Helmet.
2. CORS validates the allowed frontend origin.
3. JSON request bodies and cookies are parsed.
4. Routes receive incoming API requests.
5. Authentication and validation middleware process requests.
6. Controllers execute the required business logic.
7. Mongoose interacts with MongoDB.
8. Responses or errors are returned to the frontend.

### Middleware Used

| Middleware | Purpose |
|---|---|
| Helmet | Security headers |
| CORS | Cross-origin request handling |
| Cookie Parser | Reads authentication cookies |
| Authenticate | Verifies access tokens |
| Validate | Validates request bodies using Zod |
| Validate ObjectId | Checks MongoDB ObjectId values |
| Rate Limiter | Limits excessive API requests |

## 5. API Endpoint Documentation

### Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/refresh` | Refresh authentication session |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user information |

### Dashboard APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/dashboard/overview` | Dashboard statistics |
| GET | `/api/dashboard/productivity` | Productivity information |
| GET | `/api/dashboard/recent-projects` | Recent projects |
| GET | `/api/dashboard/upcoming-tasks` | Upcoming tasks |
| GET | `/api/dashboard/activities` | Recent activities |

### Project APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/projects` | Create a project |
| GET | `/api/projects` | Retrieve projects |
| GET | `/api/projects/:id` | Retrieve project details |
| PATCH | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |

### Task APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Retrieve tasks |
| GET | `/api/tasks/:id` | Retrieve task details |
| PATCH | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/status` | Update task status |
| DELETE | `/api/tasks/:id` | Delete task |

### AI Chat APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/ai/chat` | Send a message and receive a streamed AI response |
| GET | `/api/ai/conversations` | Retrieve saved conversations |
| GET | `/api/ai/conversations/:id` | Retrieve a specific conversation |

## 6. Request Validation and Error Handling

Zod is used to validate incoming request data and maintain data consistency.

Validation includes:

- Required fields.
- String length restrictions.
- Email format validation.
- Valid project and task statuses.
- Valid MongoDB ObjectIds.
- User ownership checks.
- AI message length restrictions.

### HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request or validation error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 413 | Request body too large |
| 429 | Too many requests |
| 500 | Internal server error |

### Error Response Example

```json
{
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    }
  ]
}
```

## 7. API Testing Using Postman

Postman was used to manually test backend API endpoints during development.

Testing activities included:

- Testing GET, POST, PATCH, and DELETE requests.
- Checking request payloads and response structures.
- Verifying HTTP status codes.
- Testing authentication and protected endpoints.
- Checking validation and error responses.
- Verifying project and task API functionality.
- Checking API responses before frontend integration.

API testing helped identify backend issues and verify that endpoints returned the expected responses.

## 8. Security and Data Protection

The backend implements multiple security measures:

- HTTP-only authentication cookies.
- JWT-based authentication.
- Password hashing using bcrypt.
- Request validation using Zod.
- Rate limiting for authentication and AI chat requests.
- CORS configuration.
- Security headers using Helmet.
- User-specific database queries.
- Field whitelisting to prevent unauthorized field updates.
- Error handling to avoid exposing internal server details.

## 9. API Integration Challenges and Improvements

During development, API integration required attention to authentication, request validation, error handling, and frontend-backend communication.

The following improvements were incorporated:

- Centralized API request handling.
- Automatic access-token refresh and request retry.
- Consistent API error handling through an ApiError class.
- Server-side validation using Zod.
- User-specific data access.
- Pagination and filtering for project and task listings.
- Streaming responses for AI chat.

## 10. Conclusion

The API integration architecture connects the TaskPilot AI frontend with its backend through structured REST APIs.

Centralized API services, authentication middleware, Zod validation, MongoDB integration, and error handling help maintain a consistent communication flow across the application.

Postman was used to manually verify API functionality during development, while frontend integration was tested through the actual application workflows.