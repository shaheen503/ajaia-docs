# Ajaia Docs

A document management and collaboration application.

## Features
- Create and edit documents
- Rename documents
- Rich text formatting using TipTap
- Automatic saving
- TXT and Markdown file import
- Document sharing
- Editor and Viewer permissions
- SQLite database persistence

## Technology Stack
- React.js
- Vite
- Tailwind CSS
- Python
- FastAPI
- SQLAlchemy
- SQLite

## Run Backend
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000

## Run Frontend
cd frontend
npm install
npm run dev

## Local URLs
Frontend: http://localhost:5173
Backend API: http://localhost:8000/docs

## Automated Tests
Run inside backend folder:
python -m pytest -v

## Demo Accounts
Owner: shaheen@example.com
Editor: alex@example.com
Viewer: sam@example.com

These are simulated demo accounts. Production authentication is not implemented.
