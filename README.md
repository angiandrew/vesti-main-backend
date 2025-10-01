# Project Setup

This guide provides step-by-step instructions to set up and run both the backend and frontend of the project.

## Prerequisites
Ensure you have the following installed on your system:
- Python (Recommended: 3.6 or higher)
- Node.js (Recommended: Latest LTS version)
- npm (Included with Node.js)

## Backend Setup

1. Navigate to the backend directory:
   ```sh
   cd backend
   ```

2. Set the execution policy (for Windows PowerShell users):
   ```sh
   Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
   ```

3. Activate the virtual environment:
   ```sh
   .\venv\Scripts\Activate.ps1
   ```

4. Install required dependencies:
   ```sh
   pip install -r requirements.txt
   ```

5. Start the FastAPI server using Uvicorn:
   ```sh
   uvicorn app:app --host 127.0.0.1 --port 8000
   ```

## Frontend Setup

1. Navigate to the frontend directory:
   ```sh
   cd frontend
   ```

2. Install project dependencies:
   ```sh
   npm install
   ```

3. Start the development server:
   ```sh
   npm run dev
   ```

## Running the Application
- Ensure that both the backend and frontend are running simultaneously.
- The backend will be accessible at `http://127.0.0.1:8000`.
- The frontend will be accessible at `http://localhost:3000` or as specified in the frontend configuration.

## Additional Notes
- Modify the execution policy step only if you encounter permission issues on Windows.
- Ensure all dependencies are installed before running the application.
- For troubleshooting, check logs in both backend and frontend terminals.


