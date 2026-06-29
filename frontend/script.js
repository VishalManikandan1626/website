/**
 * Student Management System - Frontend Operations Engine
 * Vanilla JS ES6 implementation with Fetch API
 */

document.addEventListener("DOMContentLoaded", () => {
  // Global States
  let students = [];
  let isEditing = false;
  let currentEditId = null;
  let sortField = "name";
  let sortDirection = "asc";

  // Elements Selection
  const studentForm = document.getElementById("studentForm");
  const formTitle = document.getElementById("formTitle");
  const formSubtitle = document.getElementById("formSubtitle");
  const studentIdInput = document.getElementById("studentId");
  const studentNameInput = document.getElementById("studentName");
  const studentDeptSelect = document.getElementById("studentDept");
  const studentYearRadios = document.getElementsByName("studentYear");
  const studentEmailInput = document.getElementById("studentEmail");
  const studentPhoneInput = document.getElementById("studentPhone");
  const formError = document.getElementById("formError");
  const submitBtn = document.getElementById("submitBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");
  
  const searchBar = document.getElementById("searchBar");
  const filterDept = document.getElementById("filterDept");
  const filterYear = document.getElementById("filterYear");
  
  const tableBody = document.getElementById("tableBody");
  const recordCount = document.getElementById("recordCount");
  const refreshBtn = document.getElementById("refreshBtn");
  const spinIcon = document.querySelector(".spin-icon");

  // KPI Elements
  const totalStudentsEl = document.getElementById("totalStudents");
  const totalDeptsEl = document.getElementById("totalDepts");
  const totalFreshmenEl = document.getElementById("totalFreshmen");

  // Modal Elements
  const deleteModal = document.getElementById("deleteModal");
  const deleteStudentName = document.getElementById("deleteStudentName");
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
  const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
  let deleteTargetId = null;

  // Toast System
  const toast = document.getElementById("toast");
  function showToast(message, type = "success") {
    toast.textContent = message;
    toast.className = `toast toast-${type}`;
    toast.classList.remove("hidden");
    
    setTimeout(() => {
      toast.classList.add("hidden");
    }, 4000);
  }

  // Fetch all students from REST API
  async function fetchStudents() {
    // Show spinner
    spinIcon.classList.add("spinning");
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" class="table-empty">
          <div class="spinner"></div>
          <p>Syncing academic directory...</p>
        </td>
      </tr>
    `;

    try {
      const response = await fetch("/api/students");
      if (!response.ok) throw new Error("Could not retrieve student catalog");
      
      students = await response.json();
      renderDirectory();
      updateKPICounters();
    } catch (err) {
      showToast(err.message || "Failed to communicate with REST API.", "error");
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" class="table-empty">
            <p style="color: #f43f5e;">⚠️ Failed to load student data</p>
          </td>
        </tr>
      `;
    } finally {
      spinIcon.classList.remove("spinning");
    }
  }

  // Update Stats Cards
  function updateKPICounters() {
    totalStudentsEl.textContent = students.length;
    
    const uniqueDepts = new Set(students.map(s => s.department));
    totalDeptsEl.textContent = uniqueDepts.size;
    
    const freshmen = students.filter(s => s.year === "1st Year");
    totalFreshmenEl.textContent = freshmen.length;
  }

  // Helper to get selected Radio value
  function getSelectedYearValue() {
    for (const radio of studentYearRadios) {
      if (radio.checked) return radio.value;
    }
    return "";
  }

  // Helper to check radio value
  function setSelectedYearValue(value) {
    for (const radio of studentYearRadios) {
      radio.checked = (radio.value === value);
    }
  }

  // Render Table content dynamically
  function renderDirectory() {
    const query = searchBar.value.trim().toLowerCase();
    const deptFilter = filterDept.value;
    const yearFilter = filterYear.value;

    const filtered = students.filter(student => {
      const matchesSearch = 
        student.id.toLowerCase().includes(query) ||
        student.name.toLowerCase().includes(query) ||
        student.department.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query);

      const matchesDept = (deptFilter === "All" || student.department === deptFilter);
      const matchesYear = (yearFilter === "All" || student.year === yearFilter);

      return matchesSearch && matchesDept && matchesYear;
    });

    // Apply Sorting
    filtered.sort((a, b) => {
      let valA = (a[sortField] || "").toString().toLowerCase();
      let valB = (b[sortField] || "").toString().toLowerCase();

      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    recordCount.textContent = `${filtered.length} of ${students.length} matching`;

    if (filtered.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" class="table-empty">
            <p>No student records match selected criteria.</p>
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = filtered.map(student => `
      <tr id="row-${student.id}">
        <td class="font-mono">${student.id}</td>
        <td style="font-weight: 500;">${student.name}</td>
        <td><span class="badge-dept">${student.department}</span></td>
        <td>
          <span class="badge-year">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 0.85rem; height: 0.85rem;"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            ${student.year}
          </span>
        </td>
        <td>
          <div class="contact-info-col">
            <span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              ${student.email}
            </span>
            <span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              ${student.phone}
            </span>
          </div>
        </td>
        <td class="text-right">
          <div class="actions-cell">
            <button class="action-btn action-btn-edit" data-id="${student.id}" title="Edit Student">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="action-btn action-btn-delete" data-id="${student.id}" data-name="${student.name}" title="Delete Student">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
          </div>
        </td>
      </tr>
    `).join("");

    // Reattach Event Listeners
    document.querySelectorAll(".action-btn-edit").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.getAttribute("data-id");
        const student = students.find(s => s.id === id);
        if (student) startEditing(student);
      });
    });

    document.querySelectorAll(".action-btn-delete").forEach(btn => {
      btn.addEventListener("click", (e) => {
        deleteTargetId = e.currentTarget.getAttribute("data-id");
        const name = e.currentTarget.getAttribute("data-name");
        
        deleteStudentName.textContent = name;
        deleteModal.classList.remove("hidden");
      });
    });
  }

  // Enable Editing Form Mode
  function startEditing(student) {
    isEditing = true;
    currentEditId = student.id;

    formTitle.textContent = "Edit Student Details";
    formSubtitle.textContent = `Modifying record for ${student.name}`;
    
    studentIdInput.value = student.id;
    studentIdInput.disabled = true; // Cannot edit the key ID
    
    studentNameInput.value = student.name;
    studentDeptSelect.value = student.department;
    setSelectedYearValue(student.year);
    studentEmailInput.value = student.email;
    studentPhoneInput.value = student.phone;

    submitBtn.textContent = "Update Student";
    cancelEditBtn.classList.remove("hidden");
    formError.classList.add("hidden");

    // Scroll to form nicely
    document.getElementById("studentForm").scrollIntoView({ behavior: "smooth" });
  }

  // Cancel Editing Form Mode
  function cancelEditing() {
    isEditing = false;
    currentEditId = null;

    formTitle.textContent = "Register New Student";
    formSubtitle.textContent = "Add a student to the directory";
    
    studentIdInput.value = "";
    studentIdInput.disabled = false;
    
    studentNameInput.value = "";
    studentDeptSelect.value = "";
    setSelectedYearValue("");
    studentEmailInput.value = "";
    studentPhoneInput.value = "";

    submitBtn.textContent = "Register Student";
    cancelEditBtn.classList.add("hidden");
    formError.classList.add("hidden");
  }

  // Handle Form Submission (Add/Edit)
  studentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.classList.add("hidden");

    const id = studentIdInput.value.trim();
    const name = studentNameInput.value.trim();
    const department = studentDeptSelect.value;
    const year = getSelectedYearValue();
    const email = studentEmailInput.value.trim();
    const phone = studentPhoneInput.value.trim();

    // Validations
    if (!id) return showError("Student ID is required.");
    if (!name) return showError("Full Name is required.");
    if (!department) return showError("Please select a department.");
    if (!year) return showError("Please select an academic year.");
    if (!email || !/\S+@\S+\.\S+/.test(email)) return showError("A valid academic email is required.");
    if (!phone) return showError("Phone number is required.");

    const payload = { id, name, department, year, email, phone };

    try {
      if (isEditing) {
        // PUT Request
        const response = await fetch(`/api/students/${currentEditId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Failed to update record");

        showToast(`Record for ${name} updated successfully!`);
        cancelEditing();
        fetchStudents();
      } else {
        // POST Request
        const response = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Failed to register student");

        showToast(`Student ${name} registered successfully!`);
        cancelEditing();
        fetchStudents();
      }
    } catch (err) {
      showError(err.message || "Operation failed.");
    }
  });

  // Display Error in Form
  function showError(msg) {
    formError.textContent = msg;
    formError.classList.remove("hidden");
  }

  // Delete Record via API
  async function deleteStudent() {
    if (!deleteTargetId) return;

    try {
      const response = await fetch(`/api/students/${deleteTargetId}`, {
        method: "DELETE"
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to delete student record");

      showToast("Student deleted successfully.");
      deleteModal.classList.add("hidden");
      deleteTargetId = null;
      fetchStudents();
    } catch (err) {
      showToast(err.message || "Could not delete student record.", "error");
      deleteModal.classList.add("hidden");
    }
  }

  // Table Sorting logic
  document.querySelectorAll("th[data-sort]").forEach(th => {
    th.addEventListener("click", () => {
      const field = th.getAttribute("data-sort");
      if (sortField === field) {
        sortDirection = (sortDirection === "asc" ? "desc" : "asc");
      } else {
        sortField = field;
        sortDirection = "asc";
      }

      // Reset other header indicators
      document.querySelectorAll("th[data-sort] .sort-icon").forEach(icon => {
        icon.textContent = "⇅";
      });

      const indicator = th.querySelector(".sort-icon");
      indicator.textContent = (sortDirection === "asc" ? "▲" : "▼");

      renderDirectory();
    });
  });

  // Attach Filters Change Listeners
  searchBar.addEventListener("input", renderDirectory);
  filterDept.addEventListener("change", renderDirectory);
  filterYear.addEventListener("change", renderDirectory);

  // Modal Action Listeners
  confirmDeleteBtn.addEventListener("click", deleteStudent);
  cancelDeleteBtn.addEventListener("click", () => {
    deleteModal.classList.add("hidden");
    deleteTargetId = null;
  });
  
  cancelEditBtn.addEventListener("click", cancelEditing);
  refreshBtn.addEventListener("click", fetchStudents);

  // Initialize data load
  fetchStudents();
});
