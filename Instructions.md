# Educational Institute Management System
**File:** `instructions.md`

## 1. Project Overview
A standalone desktop application designed to streamline operations for an educational institute. The system focuses on core administrative tasks: student and teacher management, daily attendance tracking via unique Student IDs, and monthly fee payment monitoring.

## 2. Business Requirements

### 2.1. User Management & Registration
* **Student Registration:** The application must allow administrators to enroll new students and capture the following details:
    * Full Name
    * Student Contact Number
    * Guardian Contact Number
    * Enrolled Class / Course
    * Assigned Teacher
* **Unique Identification:** The system must automatically generate and assign a unique Student ID to each enrolled student.
* **Teacher Registration:** The system must allow administrators to add teachers and assign them to specific classes.

### 2.2. Attendance Tracking
* **Daily Attendance Interface:** A dedicated input view for attendance markers to rapidly enter or scan a Student ID.
* **Real-time Logging:** Upon entering the ID, the system must validate the student and immediately mark them as "Present" with a timestamp for the current date.

### 2.3. Financial Management
* **Monthly Fee Tracking:** The system must maintain a ledger of monthly tuition fee payments for each student.
* **Payment Status:** Provide clear visual indicators (e.g., Paid vs. Pending/Overdue) for the current month's fee, allowing staff to quickly identify students with outstanding balances.

### 2.4. Reporting & Data Management
* **Data Export:** The application must be able to export student records, teacher details, attendance logs, and payment histories into `.csv` or `.xlsx` (Excel) formats for external auditing and backup.

---

## 3. Technical Requirements

### 3.1. Architecture & Framework
* **Environment:** Standalone executable desktop application built using **Electron.js**.
* **Frontend:** **React** bootstrapped with **Vite** for fast rendering and optimized builds.
* **Languages:** Strict adherence to semantic HTML5 and clean, well-commented ES6+ JavaScript.

### 3.2. Design & User Experience (UX)
* **Styling:** **Tailwind CSS** (integrated via CDN or Vite's PostCSS setup) to enforce a scalable, utility-first design system.
* **Aesthetic:** The interface must maintain a clean, neutral, and highly professional design language (Apple/Stripe style). 
* **Theme:** Strictly light mode to ensure maximum clarity and readability. Do not implement dark mode.
* **Layout:** Prioritize generous whitespace, crisp typography, and intuitive data presentation.
* **Animation & Interactions:** **GSAP (GreenSock)** must be utilized for all UI motion. Focus on smooth page transitions and micro-interactions without causing performance bottlenecks.

### 3.3. Backend & Database Configuration
* **Inter-Process Communication (IPC):** Utilize Electron's IPC bridge to securely communicate between the React frontend and the Node.js/Electron main process.
* **Database:** A local relational database, such as **SQLite**, integrated within the Electron environment to ensure the app functions completely standalone without requiring a separate web server or database installation. 
* **Export Handling:** Utilize robust Node.js libraries (e.g., `exceljs` or `csv-writer`) running on the Electron main process to handle the generation and local saving of spreadsheet files directly to the user's file system.

## 4. Proposed Database Schema (High-Level)
* **Students Table:** `student_id` (Primary Key), `name`, `student_phone`, `guardian_phone`, `class`, `teacher_id` (Foreign Key).
* **Teachers Table:** `teacher_id` (Primary Key), `name`, `contact_info`.
* **Attendance Table:** `attendance_id` (Primary Key), `student_id` (Foreign Key), `date`, `status`.
* **Payments Table:** `payment_id` (Primary Key), `student_id` (Foreign Key), `month`, `year`, `status`.