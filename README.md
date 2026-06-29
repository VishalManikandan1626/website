# Student Management System - Full Stack Application

A complete, responsive, full-stack Academic Administration portal demonstrating RESTful API architecture, CRUD operations, dynamic client-side filtering/sorting, and modern styling matching the **Elegant Dark** theme presets.

## Folder Structure

```
Student-Management-System/
├── frontend/
│   ├── index.html       # Vanilla JS HTML Document
│   ├── style.css        # Theme Stylesheet
│   └── script.js        # DOM Controller & AJAX Fetch Engine
│
├── src/
│   ├── App.tsx          # High-performance React Dashboard App
│   ├── main.tsx         # React DOM Entrypoint
│   └── index.css        # Tailwind directives & Google Fonts imports
│
├── API_Documentation.md # Full details of all REST endpoints
├── README.md            # Installation & project guide
├── students.json        # Persistent database file
└── server.ts            # Fast Express backend + Vite Server wrapper
```

---

## Technical Stack

* **Frontend:** React 19, Tailwind CSS, Lucide icons, Motion React (animations)
* **Backend:** Node.js + Express.js REST server
* **Persistence:** JSON File Store with asynchronous transaction locks
* **Dev/Build Tooling:** Vite, TypeScript, esbuild (for server compilation)

---

## Installation & Running the Portal

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Setup Instructions

1. **Extract/Clone the repository** to your local machine.
2. **Install all dependencies:**
   ```bash
   npm install
   ```

### Execution

#### 1. Launch in Development Mode
To start both the REST API Server and the hot-reloading frontend development environment:
```bash
npm run dev
```
The server will boot on port `3000`. You can visit:
* App Live Preview: `http://localhost:3000`
* REST API Endpoint test: `http://localhost:3000/api/students`

#### 2. Run in Production Mode
Compile the bundle using Vite and bundle the server script, then run:
```bash
npm run build
npm start
```

---

## API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/students` | Retrieve all enrolled students |
| `GET` | `/api/students/:id` | Get individual profile by ID |
| `POST` | `/api/students` | Register a new student |
| `PUT` | `/api/students/:id` | Edit details of an existing student |
| `DELETE` | `/api/students/:id` | Remove student record |

*For complete payload schema and status codes, check the [API_Documentation.md](./API_Documentation.md) file.*

---

## Core Features & Functionality

1. **Aesthetic 'Elegant Dark' UI:** Styled with deep slate `#0f172a` canvases, glowing card boundaries, vibrant status tags, and sharp typography pairings.
2. **Durable Persistence:** Writes directly to the `students.json` database. Records persist across server restarts or cache clearing.
3. **Responsive Mobile Layout:** Adapts seamlessly from large desktop grids to single-column phone screens.
4. **Interactive Filters:** Live-search bar with filtering by department and academic year groups.
5. **Robust Form Controls:** Form validation with real-time feedback, disable locks for primary keys during editing, and clear error banners.
6. **Confirmation Modal & Alerts:** Toast notifications for operations success/failure, and custom secure confirmation prompts on deletions.
7. **Table Sorting:** Sort students alphabetically or numerically by ID, Name, Department, and Academic Year.

---

## Future Improvements

* Integrate JWT authorization tokens for different security access roles (e.g. Student vs Admin).
* Add Paginated tables for massive datasets (10,000+ entries).
* Support attachment uploads (e.g., student profile pictures, transcript PDFs).
* Implement live syncing via WebSockets for real-time collaboration.

---

**Author:** Vishal Manikandan  
**System version:** REST API v2.4.0 • Node.js Backend Ready
