# Architecture Note

## Application Overview
Ajaia Docs is a web-based document management and collaboration application.

## Frontend
- React.js with Vite
- TipTap rich text editor
- Lucide React icons
- Communicates with the backend through REST API requests

## Backend
- Python with FastAPI
- SQLAlchemy for database operations
- SQLite for persistent document and sharing data

## Database Design

### Documents
Stores:
- Document ID
- Title
- Content
- Owner email
- Created timestamp
- Updated timestamp

### Shares
Stores:
- Document ID
- Shared user email
- Permission level (Editor or Viewer)

## Access Control
- Owners can read, edit, delete, and share their documents.
- Editors can read and update shared documents.
- Viewers can read shared documents but cannot update them.

## File Import
The backend supports TXT and Markdown file uploads with a 1 MB size limit.

## Current Limitations
- Authentication is simulated using demo email accounts.
- Production authentication is not implemented.
- SQLite is used instead of a production database.
- Sharing is implemented, but share revocation is not available.
