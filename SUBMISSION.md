# Ajaia Docs – Submission

## Project
Ajaia Docs – Document Management and Collaboration Application

## Implemented Features
- Create and edit documents
- Rename and delete owned documents
- Rich text editing
- Automatic saving
- TXT and Markdown file import
- Share documents with other demo users
- Editor and Viewer permissions
- SQLite persistence

## Technology Stack
- React.js and Vite
- TipTap
- Python and FastAPI
- SQLAlchemy
- SQLite
- Pytest

## Local Setup
See README.md for installation and startup instructions.

## API Documentation
http://127.0.0.1:8000/docs

## Demo Accounts
Owner: shaheen@example.com
Editor: alex@example.com
Viewer: sam@example.com

These are simulated demo accounts. Real authentication is not implemented.

## Automated Tests
Three automated API tests passed locally:
- Health endpoint
- Document creation and retrieval
- Viewer edit restriction

## Deployment Status
Local development version tested.
Live deployment is not completed yet.

## Walkthrough Video
Pending.

## Screenshots
Pending.

## Known Limitations
- No production authentication.
- No share revocation feature.
- SQLite is used for local persistence.
- Only TXT and Markdown uploads are supported.
