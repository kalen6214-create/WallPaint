# WallPaint – Full Source Code

A learning/demo project: upload a room photo, choose a colour, select/adjust a wall overlay, preview it, and save the project. Includes a React + Bootstrap frontend and an Express dummy backend using JSON files (no MongoDB required).

## Requirements
- Node.js 18+
- VS Code

## Run the project
1. Open this folder in VS Code.
2. In the terminal run: `npm install`
3. Run: `npm run install:all`
4. Start both apps: `npm run dev`
5. Frontend: http://localhost:5173  | API: http://localhost:5000/api/health

If `npm run dev` does not work, open two terminals:
- Terminal 1: `npm run server`
- Terminal 2: `npm run client`

## Demo account
Register a new account from the app. Authentication is intentionally a learning/demo implementation; passwords are stored as plain text in a local JSON file. Do not use this authentication in a real/public app.

## Important limitation
The colour preview uses an adjustable translucent rectangle overlay, not AI wall detection. Drag/resize the overlay to place it over a wall. Real automatic wall segmentation would need a computer-vision/AI service.
