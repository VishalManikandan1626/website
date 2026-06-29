# Student Management System - REST API Documentation

This API documentation details the endpoints, request/response structures, example payloads, and HTTP status codes exposed by the **Student Management System** backend REST API.

---

## Base URL

All requests in the development / production environments are routed through the `/api` prefix:
```http
http://localhost:3000/api
```

---

## Endpoints Overview

| Endpoint | Method | Description | Request Body | Response Statuses |
| :--- | :--- | :--- | :--- | :--- |
| [`GET /students`](#1-get-all-students) | `GET` | Retrieve the list of all registered students. | None | `200 OK`, `500 Server Error` |
| [`GET /students/:id`](#2-get-single-student) | `GET` | Retrieve detailed profile of a single student by ID. | None | `200 OK`, `404 Not Found`, `500 Server Error` |
| [`POST /students`](#3-create-new-student) | `POST` | Register and persist a new student record. | JSON Student Object | `201 Created`, `400 Bad Request`, `409 Conflict`, `500` |
| [`PUT /students/:id`](#4-update-student-record) | `PUT` | Update fields of an existing student. | JSON Student Object | `200 OK`, `400 Bad Request`, `404 Not Found`, `500` |
| [`DELETE /students/:id`](#5-delete-student-record) | `DELETE` | Remove a student record permanently. | None | `200 OK`, `404 Not Found`, `500 Server Error` |

---

## Endpoint Details & Examples

### 1. GET All Students

* **Method:** `GET`
* **Path:** `/api/students`
* **Description:** Fetches all student records currently stored in the JSON database.
* **Headers:** `Accept: application/json`
* **Response Status Code:** `200 OK`
* **Response Body Example:**
```json
[
  {
    "id": "STU1001",
    "name": "Arjun Sharma",
    "department": "Computer Science",
    "year": "3rd Year",
    "email": "arjun.sharma@university.edu",
    "phone": "+1 (555) 234-5678"
  },
  {
    "id": "STU1002",
    "name": "Emily Chen",
    "department": "Information Technology",
    "year": "2nd Year",
    "email": "emily.chen@university.edu",
    "phone": "+1 (555) 876-5432"
  }
]
```

---

### 2. GET Single Student

* **Method:** `GET`
* **Path:** `/api/students/:id`
* **Description:** Retrieves details for the student matching the provided `:id` parameter.
* **Headers:** `Accept: application/json`
* **Response Status Codes:**
  * `200 OK` - Match found.
  * `404 Not Found` - Student ID does not exist.
  * `500 Internal Server Error` - Database access error.
* **Response Body Example (200 OK):**
```json
{
  "id": "STU1001",
  "name": "Arjun Sharma",
  "department": "Computer Science",
  "year": "3rd Year",
  "email": "arjun.sharma@university.edu",
  "phone": "+1 (555) 234-5678"
}
```
* **Response Body Example (404 Not Found):**
```json
{
  "error": "Student with ID STU9999 not found."
}
```

---

### 3. Create New Student

* **Method:** `POST`
* **Path:** `/api/students`
* **Description:** Registers a new student. Validates that the `id` is unique and all requested fields are populated.
* **Headers:** `Content-Type: application/json`
* **Request Body Schema:**
```json
{
  "id": "STU1006",
  "name": "Sarah Connor",
  "department": "Computer Science",
  "year": "1st Year",
  "email": "sconnor@university.edu",
  "phone": "+1 (555) 999-8888"
}
```
* **Response Status Codes:**
  * `201 Created` - Record saved.
  * `400 Bad Request` - Missing or malformed input properties.
  * `409 Conflict` - Student ID already exists in system database.
* **Response Body Example (201 Created):**
```json
{
  "message": "Student registered successfully",
  "student": {
    "id": "STU1006",
    "name": "Sarah Connor",
    "department": "Computer Science",
    "year": "1st Year",
    "email": "sconnor@university.edu",
    "phone": "+1 (555) 999-8888"
  }
}
```

---

### 4. Update Student Record

* **Method:** `PUT`
* **Path:** `/api/students/:id`
* **Description:** Updates all fields of an existing student with the corresponding `:id`.
* **Headers:** `Content-Type: application/json`
* **Request Body Schema:**
```json
{
  "name": "Arjun V. Sharma",
  "department": "Computer Science",
  "year": "4th Year",
  "email": "arjun.sharma@university.edu",
  "phone": "+1 (555) 234-9999"
}
```
* **Response Status Codes:**
  * `200 OK` - Record successfully updated.
  * `400 Bad Request` - Incomplete update parameters.
  * `404 Not Found` - ID does not match any current student.
* **Response Body Example (200 OK):**
```json
{
  "message": "Student record updated successfully",
  "student": {
    "id": "STU1001",
    "name": "Arjun V. Sharma",
    "department": "Computer Science",
    "year": "4th Year",
    "email": "arjun.sharma@university.edu",
    "phone": "+1 (555) 234-9999"
  }
}
```

---

### 5. Delete Student Record

* **Method:** `DELETE`
* **Path:** `/api/students/:id`
* **Description:** Deletes the record matching `:id` from database.
* **Response Status Codes:**
  * `200 OK` - Student removed.
  * `404 Not Found` - ID not found.
* **Response Body Example (200 OK):**
```json
{
  "message": "Student deleted successfully",
  "student": {
    "id": "STU1001",
    "name": "Arjun V. Sharma",
    "department": "Computer Science",
    "year": "4th Year",
    "email": "arjun.sharma@university.edu",
    "phone": "+1 (555) 234-9999"
  }
}
```
