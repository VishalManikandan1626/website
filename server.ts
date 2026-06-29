import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";

// Initialize express app
const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "students.json");

// Middleware
app.use(express.json());

// Helper function to read students
async function readStudents() {
  try {
    const data = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error: any) {
    // If file doesn't exist, return empty array and create it
    if (error.code === "ENOENT") {
      await fs.writeFile(DB_PATH, "[]", "utf-8");
      return [];
    }
    console.error("Error reading students database:", error);
    throw error;
  }
}

// Helper function to write students
async function writeStudents(students: any[]) {
  try {
    await fs.writeFile(DB_PATH, JSON.stringify(students, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to students database:", error);
    throw error;
  }
}

// Custom CORS middleware for standalone usage (if accessed from different origins)
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// API Routes

// 1. GET /api/students - Returns all students
app.get("/api/students", async (req, res) => {
  try {
    const students = await readStudents();
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch students from database." });
  }
});

// 2. GET /api/students/:id - Returns a single student
app.get("/api/students/:id", async (req, res) => {
  try {
    const students = await readStudents();
    const student = students.find((s: any) => s.id === req.params.id);
    if (!student) {
      return res.status(404).json({ error: `Student with ID ${req.params.id} not found.` });
    }
    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch student." });
  }
});

// 3. POST /api/students - Creates a new student
app.post("/api/students", async (req, res) => {
  try {
    const { id, name, department, year, email, phone } = req.body;

    // Input Validation
    if (!id || !name || !department || !year || !email || !phone) {
      return res.status(400).json({ error: "All student fields are required." });
    }

    const students = await readStudents();

    // Check if ID already exists
    if (students.some((s: any) => s.id.toLowerCase() === id.toLowerCase())) {
      return res.status(409).json({ error: `Student ID ${id} already exists.` });
    }

    const newStudent = { id, name, department, year, email, phone };
    students.push(newStudent);
    await writeStudents(students);

    res.status(201).json({ message: "Student registered successfully", student: newStudent });
  } catch (error) {
    res.status(500).json({ error: "Failed to register new student." });
  }
});

// 4. PUT /api/students/:id - Updates an existing student
app.put("/api/students/:id", async (req, res) => {
  try {
    const { name, department, year, email, phone } = req.body;
    const studentId = req.params.id;

    // Input Validation
    if (!name || !department || !year || !email || !phone) {
      return res.status(400).json({ error: "All student fields are required for update." });
    }

    const students = await readStudents();
    const studentIndex = students.findIndex((s: any) => s.id === studentId);

    if (studentIndex === -1) {
      return res.status(404).json({ error: `Student with ID ${studentId} not found.` });
    }

    // Preserve the original ID, update other fields
    students[studentIndex] = {
      id: studentId,
      name,
      department,
      year,
      email,
      phone
    };

    await writeStudents(students);
    res.status(200).json({ message: "Student record updated successfully", student: students[studentIndex] });
  } catch (error) {
    res.status(500).json({ error: "Failed to update student record." });
  }
});

// 5. DELETE /api/students/:id - Deletes a student
app.delete("/api/students/:id", async (req, res) => {
  try {
    const studentId = req.params.id;
    const students = await readStudents();
    const studentIndex = students.findIndex((s: any) => s.id === studentId);

    if (studentIndex === -1) {
      return res.status(404).json({ error: `Student with ID ${studentId} not found.` });
    }

    const deletedStudent = students.splice(studentIndex, 1)[0];
    await writeStudents(students);

    res.status(200).json({ message: "Student deleted successfully", student: deletedStudent });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete student record." });
  }
});

// Setup Vite Dev Server / Static File Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Error starting server:", err);
});
