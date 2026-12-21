## 9. AI-Assisted Development Documentation

AI-assisted development tools were used during the development of TaskPilot AI to improve productivity, explore implementation approaches, troubleshoot issues, and support UI development.

The project was developed with an understanding of the underlying code, application architecture, API communication, and business logic. AI-generated suggestions were reviewed, modified where necessary, and tested before being integrated into the application.

### 9.1 AI Tools Used

| Tool | Purpose |
|---|---|
| Claude | Development assistance, debugging, understanding code, backend and frontend implementation guidance, and problem-solving. |
| GitHub Copilot | Assistance with selected UI components, layout implementation, styling, and code suggestions. |
| Postman | Manual API testing, request and response verification, status-code validation, and backend endpoint testing. |

### 9.2 Prompt Engineering and AI-Assisted Workflows

Claude was used as a development assistant throughout different stages of the project. Prompts were written with relevant technical context, requirements, expected behavior, and existing code so that suggestions could be evaluated against the actual project architecture.

**Example 1 – Backend API Development**

Prompt:
> Help me implement a REST API for managing projects using Node.js, Express.js, and MongoDB. Follow a structured controller and route architecture, validate request data, and handle errors properly.

Workflow:
- Reviewed the suggested API structure and implementation.
- Understood the request flow between routes, controllers, and database models.
- Adapted the implementation to the existing backend structure.
- Tested API endpoints using Postman.

**Example 2 – Frontend and Backend Integration**

Prompt:
> Help me integrate the frontend project management interface with the existing backend APIs. Use the existing API service structure and handle loading, success, and error states properly.

Workflow:
- Reviewed the API integration approach.
- Checked request methods, endpoints, and request payloads.
- Integrated API responses into the frontend.
- Verified the functionality through the application.

**Example 3 – Debugging and Error Handling**

Prompt:
> Help me identify the cause of this error. Explain why it is occurring, identify the affected part of the application, and suggest a solution that fits the existing project architecture.

Workflow:
- Shared the relevant error message and code context.
- Analysed the possible cause of the issue.
- Reviewed the proposed solution.
- Applied and tested the required changes.

**Example 4 – UI Design and Component Development**

GitHub Copilot was used for assistance with selected UI development tasks.

Example prompt:
> Help me create a clean and responsive dashboard component with reusable UI elements, consistent spacing, and a layout that fits the existing application design.

Workflow:
- Used suggestions as a starting point for UI implementation.
- Reviewed component structure and styling.
- Adjusted the layout and design to match the application.
- Checked the final interface in the browser.

### 9.3 API Testing Using Postman

Postman was used to manually test backend APIs during development.

The testing process included:

- Sending GET, POST, PUT, PATCH, and DELETE requests where applicable.
- Verifying request payloads and response data.
- Checking HTTP status codes.
- Testing authentication-related API requests.
- Identifying API errors and validating error responses.
- Checking whether frontend-required data was returned correctly.

API testing helped verify backend functionality independently before and during frontend integration.

### 9.4 Generated Code Review and Validation

AI-generated code was not integrated blindly. Suggestions were reviewed and evaluated before implementation.

The review process included:

1. **Code Understanding:** Understanding the purpose and working of the suggested code.
2. **Architecture Review:** Checking whether the implementation followed the existing project structure.
3. **Code Modification:** Adjusting suggestions according to project requirements and existing functionality.
4. **Error Handling:** Reviewing validation, error responses, and edge cases.
5. **Testing:** Testing API functionality using Postman and checking frontend behavior in the browser.
6. **Final Verification:** Confirming that the implementation worked as expected before proceeding.

### 9.5 Improvements Made During Development

AI-assisted development helped with:

- Improving the structure and readability of code.
- Identifying and resolving development errors.
- Understanding unfamiliar implementation approaches.
- Improving frontend and backend integration.
- Developing and refining reusable UI components.
- Reviewing API request and response handling.
- Exploring better approaches for implementing application functionality.

### 9.6 Developer Understanding and Ownership

AI tools were used as development assistants, not as replacements for understanding or decision-making.

I reviewed the generated suggestions, understood how the implemented functionality worked, made changes according to project requirements, and verified the results through API testing and application testing.

The final implementation, integration decisions, debugging, and validation were carried out with an understanding of the project's architecture and functionality.