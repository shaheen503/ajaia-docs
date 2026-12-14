\# Ajaia Docs



A document management and collaboration application built with React and FastAPI.



\## Live Demo



\- \*\*Frontend:\*\* https://ajaia-docs-beta-rose.vercel.app/

\- \*\*Backend API:\*\* https://ajaia-docs-f01t.onrender.com

\- \*\*API Documentation:\*\* https://ajaia-docs-f01t.onrender.com/docs

\- \*\*GitHub Repository:\*\* https://github.com/shaheen503/ajaia-docs



\## Features



\- Create, edit, rename, and delete documents

\- Rich text formatting using TipTap

\- Automatic saving

\- TXT and Markdown file import

\- Document sharing

\- Editor and Viewer permissions

\- SQLite database persistence



\## Technology Stack



\*\*Frontend\*\*

\- React.js

\- Vite

\- Tailwind CSS

\- TipTap



\*\*Backend\*\*

\- Python

\- FastAPI

\- SQLAlchemy

\- SQLite



\*\*Testing\*\*

\- Pytest



\## Local Setup



\### 1. Run Backend



```powershell

cd backend

python -m pip install -r requirements.txt

python -m uvicorn main:app --reload --port 8000

```



\### 2. Run Frontend



Open another terminal:



```powershell

cd frontend

npm install

npm run dev

```



\### 3. Local URLs



\- Frontend: http://localhost:5173

\- Backend API: http://localhost:8000

\- API Documentation: http://localhost:8000/docs



\## Automated Tests



Run inside the backend folder:



```powershell

python -m pytest -v

```



Three automated API tests passed locally.



\## Demo Accounts



\- \*\*Owner:\*\* shaheen@example.com

\- \*\*Editor:\*\* alex@example.com

\- \*\*Viewer:\*\* sam@example.com



These are simulated demo accounts. Production authentication is not implemented.



\## Known Limitations



\- No production authentication.

\- No share revocation feature.

\- SQLite hosting persistence is not guaranteed.

\- Only TXT and Markdown uploads are supported.

\- Do not use sensitive information in the demo application.



