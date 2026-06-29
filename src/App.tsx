import React, { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Users,
  GraduationCap,
  Plus,
  Search,
  Edit2,
  Trash2,
  Mail,
  Phone,
  BookOpen,
  Calendar,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  UserCheck,
  Building,
  ArrowUpDown,
  X
} from "lucide-react";

interface Student {
  id: string;
  name: string;
  department: string;
  year: string;
  email: string;
  phone: string;
}

export default function App() {
  // State
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [selectedYear, setSelectedYear] = useState("All");
  const [sortField, setSortField] = useState<keyof Student>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Form State
  const [formId, setFormId] = useState("");
  const [formName, setFormName] = useState("");
  const [formDepartment, setFormDepartment] = useState("");
  const [formYear, setFormYear] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [formError, setFormError] = useState("");

  // Notification Toast State
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | null;
  }>({ message: "", type: null });

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  // Departments List
  const departmentsList = [
    "Computer Science",
    "Information Technology",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
    "Chemical Engineering",
    "Business Administration"
  ];

  // Year Groups
  const yearsList = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

  // Fetch Students from API
  const fetchStudents = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/students");
      if (!response.ok) {
        throw new Error("Failed to load student directory");
      }
      const data = await response.json();
      setStudents(data);
    } catch (err: any) {
      showToast(err.message || "Could not retrieve student list.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Utility to show toasts
  const showToast = (message: string, type: "success" | "error") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification({ message: "", type: null });
    }, 4000);
  };

  // Reset form fields
  const resetForm = () => {
    setFormId("");
    setFormName("");
    setFormDepartment("");
    setFormYear("");
    setFormEmail("");
    setFormPhone("");
    setIsEditing(false);
    setFormError("");
  };

  // Populate form for editing
  const handleEditClick = (student: Student) => {
    setFormId(student.id);
    setFormName(student.name);
    setFormDepartment(student.department);
    setFormYear(student.year);
    setFormEmail(student.email);
    setFormPhone(student.phone);
    setIsEditing(true);
    setFormError("");
    // Scroll to form on mobile devices smoothly
    const formElement = document.getElementById("student-form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Submit Handler (Create or Update)
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    // Validation
    if (!formId.trim()) return setFormError("Student ID is required.");
    if (!formName.trim()) return setFormError("Student Name is required.");
    if (!formDepartment) return setFormError("Department selection is required.");
    if (!formYear) return setFormError("Year Group is required.");
    if (!formEmail.trim() || !/\S+@\S+\.\S+/.test(formEmail)) {
      return setFormError("Please enter a valid academic email.");
    }
    if (!formPhone.trim()) return setFormError("Phone number is required.");

    const payload = {
      id: formId.trim(),
      name: formName.trim(),
      department: formDepartment,
      year: formYear,
      email: formEmail.trim(),
      phone: formPhone.trim()
    };

    try {
      setIsLoading(true);
      if (isEditing) {
        // PUT request to update
        const response = await fetch(`/api/students/${formId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Failed to update record");

        showToast(`Student ${formName} updated successfully.`, "success");
        resetForm();
        fetchStudents();
      } else {
        // POST request to create
        const response = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Failed to register student");

        showToast(`Student ${formName} registered successfully.`, "success");
        resetForm();
        fetchStudents();
      }
    } catch (err: any) {
      setFormError(err.message || "An unexpected error occurred.");
      showToast(err.message || "Operation failed.", "error");
      setIsLoading(false);
    }
  };

  // Delete Handler
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/students/${deleteTarget.id}`, {
        method: "DELETE"
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to delete student record");

      showToast(`Student ${deleteTarget.name} deleted successfully.`, "success");
      setDeleteTarget(null);
      fetchStudents();
    } catch (err: any) {
      showToast(err.message || "Could not delete student record.", "error");
      setDeleteTarget(null);
      setIsLoading(false);
    }
  };

  // Sorting
  const handleSort = (field: keyof Student) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Derived Values - Filter and Search logic
  const filteredStudents = students
    .filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.department.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept = selectedDepartment === "All" || student.department === selectedDepartment;
      const matchesYear = selectedYear === "All" || student.year === selectedYear;

      return matchesSearch && matchesDept && matchesYear;
    })
    .sort((a, b) => {
      let valA = a[sortField].toString().toLowerCase();
      let valB = b[sortField].toString().toLowerCase();
      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

  // KPI Calculations
  const totalStudentsCount = students.length;
  const uniqueDepartmentsCount = new Set(students.map((s) => s.department)).size;
  const freshmanCount = students.filter((s) => s.year === "1st Year").length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Toast Notification Container */}
      <AnimatePresence>
        {notification.type && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            id="toast-notification"
            className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl border shadow-2xl backdrop-blur-md max-w-md ${
              notification.type === "success"
                ? "bg-emerald-950/90 border-emerald-500/30 text-emerald-300"
                : "bg-rose-950/90 border-rose-500/30 text-rose-300"
            }`}
          >
            {notification.type === "success" ? (
              <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" />
            )}
            <p className="text-sm font-medium">{notification.message}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
              id="delete-modal"
            >
              <div className="flex items-center gap-3 text-rose-400 mb-4">
                <AlertCircle className="h-6 w-6 shrink-0" />
                <h3 className="text-lg font-bold text-slate-100">Confirm Student Deletion</h3>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                Are you absolutely sure you want to remove student{" "}
                <span className="font-semibold text-white">{deleteTarget.name}</span> (ID:{" "}
                <span className="font-mono text-indigo-400">{deleteTarget.id}</span>)? This action is
                irreversible.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition-colors shadow-lg shadow-rose-900/30"
                >
                  Delete Student
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top Header/Navigation Bar */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3" id="app-logo">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-900/20">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent tracking-tight">
                Student Management System
              </h1>
              <p className="text-xs text-slate-500">Academic Administration Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              REST Engine Connected
            </div>
            <button
              onClick={fetchStudents}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              title="Sync Database"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin text-indigo-400" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* KPI Stats Panel */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8" id="kpi-panel">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between shadow-sm relative overflow-hidden"
          >
            <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-[0.03] text-indigo-500">
              <Users className="h-32 w-32" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                Total Enrolled
              </span>
              <span className="text-3xl font-extrabold text-white tracking-tight">
                {totalStudentsCount}
              </span>
              <p className="text-xs text-slate-400 mt-1">Students cataloged</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Users className="h-6 w-6" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between shadow-sm relative overflow-hidden"
          >
            <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-[0.03] text-indigo-500">
              <Building className="h-32 w-32" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                Departments
              </span>
              <span className="text-3xl font-extrabold text-white tracking-tight">
                {uniqueDepartmentsCount}
              </span>
              <p className="text-xs text-slate-400 mt-1">Active disciplines</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <Building className="h-6 w-6" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between shadow-sm relative overflow-hidden"
          >
            <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-[0.03] text-indigo-500">
              <UserCheck className="h-32 w-32" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                Freshmen
              </span>
              <span className="text-3xl font-extrabold text-white tracking-tight">
                {freshmanCount}
              </span>
              <p className="text-xs text-slate-400 mt-1">1st Year student count</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <UserCheck className="h-6 w-6" />
            </div>
          </motion.div>
        </section>

        {/* Dashboard Core Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Register/Edit Form Card (4 spans out of 12) */}
          <motion.section
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-4"
            id="student-form"
          >
            <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"></div>
              
              <div className="flex items-center gap-2 mb-6">
                <div className={`p-2 rounded-lg ${isEditing ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'}`}>
                  {isEditing ? <Edit2 className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-100">
                    {isEditing ? "Edit Student Details" : "Register New Student"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isEditing ? "Modify existing record" : "Add a student to the directory"}
                  </p>
                </div>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                {/* Student ID */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                    Student ID
                  </label>
                  <input
                    type="text"
                    disabled={isEditing}
                    placeholder="e.g. STU1006"
                    value={formId}
                    onChange={(e) => setFormId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-950 text-sm text-slate-200 placeholder:text-slate-600 transition-all outline-none disabled:bg-slate-950 disabled:border-slate-800 disabled:text-slate-500"
                  />
                  {!isEditing && (
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      Must be a unique identifier
                    </span>
                  )}
                </div>

                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter student's full name"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-950 text-sm text-slate-200 placeholder:text-slate-600 transition-all outline-none"
                  />
                </div>

                {/* Department */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                    Department / Faculty
                  </label>
                  <select
                    value={formDepartment}
                    onChange={(e) => setFormDepartment(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-950 text-sm text-slate-200 transition-all outline-none"
                  >
                    <option value="" disabled>Select Department</option>
                    {departmentsList.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Year Group */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                    Academic Year
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {yearsList.map((year) => (
                      <button
                        key={year}
                        type="button"
                        onClick={() => setFormYear(year)}
                        className={`py-2 rounded-xl border text-xs font-medium transition-all ${
                          formYear === year
                            ? "bg-indigo-600/20 border-indigo-500 text-indigo-300"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                        }`}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-600" />
                    <input
                      type="email"
                      placeholder="student@university.edu"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-950 text-sm text-slate-200 placeholder:text-slate-600 transition-all outline-none"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-600" />
                    <input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-950 text-sm text-slate-200 placeholder:text-slate-600 transition-all outline-none"
                    />
                  </div>
                </div>

                {/* Error Messages */}
                {formError && (
                  <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/20 text-rose-300 text-xs flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  {isEditing && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="w-1/3 py-2.5 rounded-xl text-sm font-medium bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 text-white shadow-lg transition-all ${
                      isEditing
                        ? "bg-amber-600 hover:bg-amber-500 shadow-amber-950/20"
                        : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-950/20"
                    }`}
                  >
                    {isEditing ? <Edit2 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    <span>{isEditing ? "Update Student" : "Register Student"}</span>
                  </button>
                </div>
              </form>
            </div>
          </motion.section>

          {/* Right Column: Filters and Student Table Card (8 spans out of 12) */}
          <motion.section
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-8 flex flex-col gap-5"
          >
            {/* Filters Dashboard */}
            <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Search Field */}
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-600" />
                  <input
                    type="text"
                    placeholder="Search by ID, name, email or department..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-950 text-sm text-slate-200 placeholder:text-slate-600 transition-all outline-none"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm("")}
                      className="absolute right-3 top-3 p-1 rounded-md hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Department Dropdown Filter */}
                <div className="sm:w-48">
                  <select
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 focus:border-indigo-500 text-sm text-slate-200 outline-none transition-all cursor-pointer"
                  >
                    <option value="All">All Departments</option>
                    {departmentsList.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Year Dropdown Filter */}
                <div className="sm:w-40">
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 focus:border-indigo-500 text-sm text-slate-200 outline-none transition-all cursor-pointer"
                  >
                    <option value="All">All Years</option>
                    {yearsList.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Students List Table Container */}
            <div className="bg-slate-950/40 border border-slate-800 rounded-2xl shadow-xl overflow-hidden flex-1 flex flex-col">
              <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-indigo-400" />
                  <h3 className="font-bold text-slate-100">Enrolled Student Directory</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-indigo-400">
                  {filteredStudents.length} of {students.length} matching
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-900/30">
                      <th
                        onClick={() => handleSort("id")}
                        className="py-3 px-6 cursor-pointer hover:bg-slate-900/50 hover:text-white transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          ID
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("name")}
                        className="py-3 px-6 cursor-pointer hover:bg-slate-900/50 hover:text-white transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          Name
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("department")}
                        className="py-3 px-6 cursor-pointer hover:bg-slate-900/50 hover:text-white transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          Department
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("year")}
                        className="py-3 px-6 cursor-pointer hover:bg-slate-900/50 hover:text-white transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          Year
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </th>
                      <th className="py-3 px-6">Contact Info</th>
                      <th className="py-3 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    <AnimatePresence>
                      {filteredStudents.length > 0 ? (
                        filteredStudents.map((student) => (
                          <motion.tr
                            key={student.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-sm hover:bg-slate-900/20 group transition-colors"
                          >
                            <td className="py-4 px-6 font-mono text-xs font-semibold text-indigo-400">
                              {student.id}
                            </td>
                            <td className="py-4 px-6 font-medium text-slate-100">
                              {student.name}
                            </td>
                            <td className="py-4 px-6 text-slate-300">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-900 border border-slate-800">
                                {student.department}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-slate-300">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                                {student.year}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-xs text-slate-400">
                              <div className="flex flex-col gap-1">
                                <span className="flex items-center gap-1.5">
                                  <Mail className="h-3 w-3 text-slate-500" />
                                  {student.email}
                                </span>
                                <span className="flex items-center gap-1.5">
                                  <Phone className="h-3 w-3 text-slate-500" />
                                  {student.phone}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-right">
                              <div className="flex justify-end items-center gap-1.5">
                                <button
                                  onClick={() => handleEditClick(student)}
                                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-500/30 hover:bg-amber-950/20 transition-all cursor-pointer"
                                  title="Edit Record"
                                  id={`edit-btn-${student.id}`}
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => setDeleteTarget(student)}
                                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-950/20 transition-all cursor-pointer"
                                  title="Delete Record"
                                  id={`delete-btn-${student.id}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-500">
                            {isLoading ? (
                              <div className="flex flex-col items-center gap-2">
                                <RefreshCw className="h-6 w-6 text-indigo-400 animate-spin" />
                                <span className="text-sm">Loading academic directory...</span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-2">
                                <AlertCircle className="h-6 w-6 text-slate-600" />
                                <span className="text-sm">No students matched the filters.</span>
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </div>
          </motion.section>

        </div>
      </main>

      {/* Modern Academic Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/30 py-8 mt-12 text-center text-xs text-slate-500">
        <p>© 2026 Student Management System. Built using Node.js, Express, and React.</p>
        <p className="mt-1">Designed for secure academic record cataloging and REST API validation.</p>
      </footer>
    </div>
  );
}
