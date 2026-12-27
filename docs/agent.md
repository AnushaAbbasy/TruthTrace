
# AGENTS.md — TruthTrace Project Instructions

## 1. Project Overview

TruthTrace is a suspicious product review detection system.

Its purpose is to analyze customer reviews and help users understand:
- Whether reviews appear suspicious or repetitive.
- Overall customer sentiment.
- Common customer complaints.
- Differences between positive and negative feedback.
- Product reliability based on customer feedback.

The system should not simply display star ratings. It should explain WHY customers are satisfied or dissatisfied.

## 2. Project Technologies

Our project uses the following technologies:

- Frontend: React
- NLP and Data Processing: Python
- Data Analysis: Pandas
- Database: MySQL
- Backend/API: Follow the existing implementation.
- Java: Use only where it is already part of the established architecture.

Do not introduce new technologies or frameworks without discussing their necessity first.

## 3. Project Structure

Follow the existing project structure.

Important directories:

- frontend/: User interface and frontend components.
- backend/nlp/: Natural Language Processing and review analysis.
- backend/api/: API endpoints and communication between frontend and backend.
- data/: Project datasets and related data files.

Keep responsibilities separated.

### Frontend
- Handle user interface and user interactions.
- Display review analysis results.
- Display sentiment, suspicious review indicators, and common complaints.
- Connect to backend APIs.
- Do not put NLP processing logic inside frontend components.

### NLP Engine
- Handle review preprocessing.
- Clean and normalize review text.
- Perform sentiment analysis.
- Detect suspicious or repetitive reviews.
- Identify common complaints and patterns.
- Generate structured analysis results.

### API
- Receive requests from the frontend.
- Validate incoming data.
- Call the appropriate NLP functions.
- Return structured responses.
- Handle errors properly.

### Database
- Store relevant application data.
- Follow the existing database schema.
- Do not change existing tables or relationships without permission.

## 4. Coding Guidelines

- Write clean, readable, beginner-friendly code.
- Use meaningful variable and function names.
- Keep functions focused on one responsibility.
- Avoid unnecessary duplicate code.
- Add comments where logic is complex.
- Follow the coding style already used in each module.
- Do not create unnecessary files.
- Do not install unnecessary dependencies.

For Python:
- Use clear function names.
- Handle missing and invalid values.
- Keep data processing separate from API logic.

For React:
- Use reusable components.
- Keep UI and business logic reasonably separated.
- Preserve the existing frontend design.
- Avoid unnecessary changes to existing components.

## 5. Important Development Rules

Before making changes:

1. Inspect the existing project structure.
2. Read relevant existing files.
3. Understand how the current implementation works.
4. Identify dependencies before modifying anything.

When implementing a feature:

1. Explain what needs to be changed.
2. Identify which files will be affected.
3. Implement the smallest reasonable change.
4. Avoid breaking existing functionality.
5. Test the changes.
6. Explain what was implemented.

Never assume a feature is complete without testing it.

Do not:
- Rewrite entire modules unnecessarily.
- Delete existing code without permission.
- Replace working implementations without a reason.
- Modify unrelated frontend or backend files.
- Hardcode API responses or fake analysis results.
- Expose API keys, passwords, or database credentials.
- Modify .env files or secrets without explicit permission.

## 6. NLP Analysis Guidelines

The NLP engine should support these core features:

### Review Preprocessing
- Handle missing review text.
- Remove unnecessary whitespace.
- Normalize text where appropriate.
- Preserve useful information.

### Sentiment Analysis
- Classify reviews as positive, negative, or neutral.
- Return meaningful sentiment results.
- Do not invent sentiment scores.

### Suspicious Review Detection
- Identify repetitive or highly similar reviews.
- Look for suspicious text patterns.
- Explain why a review was flagged.
- Do not automatically label every repetitive review as fake.

### Complaint Extraction
- Identify frequently mentioned customer problems.
- Group related complaints where appropriate.
- Compare positive and negative feedback.

### Analysis Output
Return structured results that the API and frontend can understand.

Every suspicious review indicator should have a reason or explanation.

## 7. Frontend and Backend Integration

- Keep communication between frontend and backend through APIs.
- Maintain consistent request and response structures.
- Validate incoming data.
- Handle API errors and empty responses.
- Do not change response formats without checking their frontend dependencies.

Before changing an API response, inspect the frontend components that consume it.

## 8. Collaborative Development

TruthTrace is developed by two collaborators.

- Respect existing work created by either developer.
- Do not overwrite another developer's changes.
- Inspect Git status before making major modifications.
- Use separate feature branches for independent tasks when appropriate.
- Keep commits small and meaningful.
- Pull and review changes before integrating branches.
- Communicate when changing shared files, API contracts, or database schemas.

Never force-push or reset shared work without explicit permission.

## 9. Testing and Quality

- Test new functionality before considering it complete.
- Test edge cases and invalid inputs.
- Check that existing features still work.
- Test API integration with the frontend.
- Do not claim tests passed unless they were actually executed.
- Report any failing tests clearly.

## 10. How to Respond to Development Requests

When helping with TruthTrace:

- Explain concepts in simple language.
- Assume the developers are still learning.
- Give step-by-step explanations.
- Explain what each new file does.
- Explain why a dependency or library is needed.
- Identify the exact files being created or modified.
- Provide commands to run and test the implementation.
- Avoid generating large amounts of code without explaining the purpose.

The goal is not just to generate code but to help both developers understand and maintain the project.

## 11. Most Important Rule

Always prioritize:

1. Existing project architecture.
2. Code readability and maintainability.
3. Correct functionality.
4. Proper frontend/backend integration.
5. Collaboration and Git safety.

Do not make assumptions about the project. Inspect the existing code before proposing or implementing changes.
