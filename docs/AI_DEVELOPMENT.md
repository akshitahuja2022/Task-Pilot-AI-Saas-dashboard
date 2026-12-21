# TaskPilot AI – AI Integration Documentation
 
**Project:** TaskPilot AI – AI-Powered Project & Task Management SaaS

---

## 1. Overview

TaskPilot AI includes an AI-powered streaming chat assistant that helps users with productivity, planning, and project management-related questions.

The AI assistant is accessible through the `/ai` page and communicates with the backend through the `/api/ai` API routes.

The application uses Google's Gemini API through the `@google/genai` SDK to generate AI responses. Conversations are stored in MongoDB, allowing authenticated users to access their previous chat history.

### Implemented AI Features

- AI-powered chat assistant.
- Real-time streaming responses using Server-Sent Events (SSE).
- Persistent conversation history.
- User-specific conversation management.
- Markdown rendering for AI responses.
- Automatic retry and model fallback handling.
- API validation and error handling.
- Protected AI endpoints using JWT authentication.

**Implementation scope:** The current AI implementation focuses exclusively on the chat assistant. AI-generated project summaries and automatic task suggestions are not implemented.

## 2. AI Technology Stack

| Component | Technology |
|---|---|
| AI Provider | Google Gemini |
| SDK | @google/genai |
| Default Model | gemini-3.5-flash-lite |
| Backend | Express 5 |
| Frontend | Next.js 16 |
| UI Library | React 19 |
| Database | MongoDB with Mongoose |
| Validation | Zod |
| Rate Limiting | express-rate-limit |
| Streaming | Server-Sent Events (SSE) |
| Markdown Rendering | react-markdown |
| Authentication | JWT Cookies |
| Testing | Vitest and React Testing Library |

The primary model and fallback models are configurable through backend environment variables.

## 3. AI Integration Architecture

The AI assistant follows a client-server architecture in which the frontend communicates with the backend through a Next.js API rewrite.

### AI Request Flow

1. User enters a message on the AI Assistant page.
2. Next.js frontend sends a POST request to `/api/ai/chat`.
3. The request is forwarded to the Express backend.
4. Authentication middleware verifies the user's JWT cookie.
5. Rate limiting and Zod validation are applied.
6. The AI controller retrieves the user's conversation history from MongoDB.
7. The AI service sends the conversation context to Google Gemini.
8. Gemini generates a response.
9. The backend streams response chunks using SSE.
10. The frontend reads and displays the response dynamically.
11. The completed conversation is saved in MongoDB.

### Architecture Diagram

```text
             USER
               |
               v
       Next.js AI Chat Page
               |
               v
       useAIChat Hook
               |
               v
       Next.js API Rewrite
               |
               v
        Express Backend
               |
               v
       Authentication Check
               |
               v
        Rate Limit + Zod
               |
               v
         AI Controller
          /         \
         v           v
      MongoDB     AI Service
   Conversation       |
         |            v
         |       Google Gemini
         |            |
         |       AI Response
         |            |
         <---- SSE Streaming
               |
               v
        Frontend Chat UI
```

## 4. Backend Implementation

The AI backend functionality is implemented through four main files.

| File | Responsibility |
|---|---|
| `routes/ai.routes.js` | Defines protected AI routes and rate limiting. |
| `controllers/ai.controller.js` | Validates requests, manages conversations, and streams responses. |
| `services/ai.service.js` | Handles Gemini integration, model fallback, retries, and error mapping. |
| `models/Conversation.js` | Defines the MongoDB conversation schema. |

The AI routes are mounted in the main Express server using:

```javascript
app.use("/api/ai", aiRoutes);
```

### 4.1 Request Validation

Zod validates the incoming chat request.

Validation rules:

- Message must be a string.
- Message is trimmed before processing.
- Minimum length: 1 character.
- Maximum length: 2000 characters.
- Conversation ID is optional.

Invalid requests return HTTP 400.

### 4.2 Conversation Management

When a user starts a new conversation, the backend creates a conversation document in MongoDB.

For existing conversations, the backend verifies that the conversation belongs to the authenticated user.

Conversation history is maintained with:

- User messages.
- AI-generated messages.
- Conversation title.
- Creation and update timestamps.
- User reference.

The model receives the latest 20 messages as conversation context, with a leading model message removed when necessary to ensure the history starts with a user turn.

### 4.3 Streaming AI Responses

The backend uses Server-Sent Events to deliver AI-generated content incrementally.

The response uses:

```http
Content-Type: text/event-stream
Cache-Control: no-cache
X-Accel-Buffering: no
```

Each streamed response is sent as an SSE data event.

Example:

```text
data: {"delta":"You can improve"}

data: {"delta":"your productivity by..."}

data: {"done":true,"conversationId":"conversation_id"}
```

The frontend appends each received text chunk to the existing assistant message.

A completed reply is saved to MongoDB.

If an error occurs, the backend sends an error event and closes the response.

## 5. MongoDB Conversation Model

The application uses a Mongoose Conversation model to persist chat history.

| Field | Type | Description |
|---|---|---|
| user | ObjectId | Reference to authenticated user |
| title | String | Conversation title |
| messages | Array | Stores user and AI messages |
| messages.role | String | User or model |
| messages.content | String | Message content |
| createdAt | Date | Conversation creation timestamp |
| updatedAt | Date | Last update timestamp |

The conversation title is generated using the first 50 characters of the initial user message.

Mongoose timestamps maintain conversation creation and update dates.

## 6. Frontend Implementation

The frontend AI assistant is implemented using Next.js and React.

The main interface is available at:

```text
/ai
```

### Frontend File Structure

| File | Responsibility |
|---|---|
| `app/(dashboard)/ai/page.tsx` | AI page layout and conversation sidebar. |
| `components/ai/ChatWindow.tsx` | Chat interface and Markdown rendering. |
| `hooks/useAIChat.ts` | Chat state, SSE processing, and message handling. |
| `services/ai.service.ts` | Conversation listing and conversation retrieval API calls. |

### 6.1 AI Chat Interface

The chat interface includes:

- User message display.
- AI response display.
- Message input field.
- Send button.
- Loading indicator.
- Error messages.
- Markdown-formatted AI responses.
- Automatic scrolling to the latest message.

### 6.2 useAIChat Hook

The custom `useAIChat` hook manages:

- Chat messages.
- Active conversation ID.
- Loading state.
- Error state.
- Sending messages.
- Reading SSE streams.
- Updating AI responses incrementally.
- Resetting conversations.

When the user sends a message, the frontend immediately displays the user message and an empty assistant message.

As Gemini generates content, the frontend progressively updates the assistant message.

### 6.3 Conversation Sidebar

The sidebar provides:

- Previous conversation listing.
- Conversation titles.
- Access to saved conversations.
- New chat functionality.

The conversation list refreshes when the active conversation changes.

## 7. AI Prompt Engineering

The AI assistant uses a system prompt to establish its identity and response boundaries.

### System Prompt Objectives

The assistant is instructed to:

- Identify itself as TaskPilot AI.
- Help users with productivity and planning.
- Answer project and task management questions.
- Provide concise and practical suggestions.
- Avoid unrelated topics.

### Example User Prompts

**Prompt 1: Productivity Planning**

```text
How can I manage my daily tasks more efficiently?
```

**Prompt 2: Project Management**

```text
Suggest a better way to organize my software development project.
```

**Prompt 3: Time Management**

```text
Help me prioritize my tasks based on urgency and importance.
```

**Prompt 4: Development Workflow**

```text
How should I divide a large development project into smaller tasks?
```

The AI generates responses based on the system instructions and conversation history.

## 8. AI API Documentation

All AI endpoints are protected by JWT authentication.

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ai/chat` | Sends a message and streams the AI response. |
| GET | `/api/ai/conversations` | Retrieves the user's recent conversations. |
| GET | `/api/ai/conversations/:id` | Retrieves a specific conversation. |

### POST – Chat with AI

**Request:**

```json
{
  "message": "Plan my sprint",
  "conversationId": "optional-existing-conversation-id"
}
```

**Response:**

The API returns a streaming SSE response containing:

- `delta`: Incremental AI-generated text.
- `done`: Indicates successful completion and provides the conversation ID.
- `error`: Indicates a streaming failure.

### GET – Conversation History

Retrieves the authenticated user's 50 most recent conversations, ordered by update time.

### GET – Single Conversation

Retrieves a conversation and its messages after verifying ownership.

## 9. Error Handling and Model Fallback

Gemini can return temporary errors during periods of high demand.

To improve reliability, the AI service implements retry and fallback logic.

### Error Handling Strategy

| Error | Handling |
|---|---|
| 500 | Retry with delay. |
| 503 | Retry and move to fallback model. |
| 504 | Retry and move to fallback model. |
| 404 | Skip unavailable model. |
| 400 | Stop and return an error. |
| 401 | Stop and return an authentication error. |
| 403 | Stop and return an authorization error. |
| 429 | Return a rate-limit or quota message. |

The retry strategy attempts each configured model twice, with delays of one and two seconds for retryable server errors.

If response text has already started streaming, the request is not retried to avoid producing a partially duplicated response.

### Friendly Error Messages

| Cause | User-facing Message |
|---|---|
| Quota exceeded | AI is busy right now. Please retry in a moment. |
| Model unavailable | The AI model is unavailable. Check GEMINI_MODEL. |
| Invalid API request | AI request was rejected. Check the API key and model. |
| High demand | The AI model is very busy right now. Please try again in a few seconds. |

## 10. Security and Performance

The AI integration includes the following security measures:

- JWT authentication for all AI endpoints.
- User-specific conversation access.
- Backend-only Gemini API key.
- Zod request validation.
- Maximum 2000 characters per message.
- Rate limiting of 10 chat requests per minute per user.
- Last 20 messages used as model context.
- Markdown rendering without executing raw HTML.
- Automatic token refresh and one retry on frontend authentication failure.

These measures help protect user conversations and prevent unnecessary API usage.

## 11. Environment Configuration

The following environment variables are used.

### Backend – Render

```env
GEMINI_API_KEY=your_google_ai_studio_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODELS=your_fallback_model_names
CLIENT_URL=your_frontend_url
```

### Frontend – Vercel

```env
BACKEND_URL=your_backend_url
```

The Gemini API key is stored exclusively on the backend and is never exposed to the frontend.

## 12. Testing and Quality Assurance

The frontend AI hook has seven automated tests implemented using Vitest and React Testing Library.

### Implemented Test Cases

| No. | Test Case | Status |
|---|---|---|
| 1 | Handles streamed response chunks. | Implemented |
| 2 | Handles CRLF line endings. | Implemented |
| 3 | Handles a final SSE event without a trailing blank line. | Implemented |
| 4 | Handles an empty stream. | Implemented |
| 5 | Handles HTTP 429 errors. | Implemented |
| 6 | Refreshes authentication and retries after HTTP 401. | Implemented |
| 7 | Handles error events and conversation reset. | Implemented |

### Current Testing Limitations

- Backend AI service does not have automated tests yet.
- Backend controller and route integration tests are pending.
- End-to-end AI chat testing using Playwright is pending.
- Gemini integration needs additional automated testing with mocked provider responses.

These are documented as future testing improvements rather than completed tests.

## 13. Known Limitations and Future Improvements

The current implementation focuses on reliable AI chat functionality.

Potential future improvements include:

- AI-generated project summaries.
- Automatic task recommendations.
- Project-context-aware conversations.
- Improved conversation search.
- Backend integration tests.
- Playwright end-to-end testing.
- Better AI response analytics.
- Conversation export functionality.

## 14. Conclusion

The AI integration makes TaskPilot AI more than a traditional project and task management dashboard by providing an interactive AI-powered productivity assistant.

Using Google Gemini, SSE streaming, MongoDB conversation persistence, JWT authentication, and frontend state management, the application provides a responsive and secure conversational experience.

The implementation also includes request validation, rate limiting, model fallback, error handling, and automated frontend hook tests to improve reliability and maintainability.

---