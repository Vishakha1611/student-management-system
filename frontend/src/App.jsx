import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import "./App.css";

const API_URL = "http://localhost:8080/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    course: "",
    score: "",
    attendance: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [currentView, setCurrentView] = useState("dashboard");
  const [message, setMessage] = useState("");

  // Get all students
  const fetchStudents = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }

      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server");
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Handle input
  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleLoginChange = (event) => {
    setLoginForm({
      ...loginForm,
      [event.target.name]: event.target.value,
    });
  };

  const handleLogin = (event) => {
    event.preventDefault();

    if (!loginForm.email || !loginForm.password) {
      setMessage("Please enter email and password");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(loginForm.email)) {
      setMessage("Please enter a valid email");
      return;
    }

    if (loginForm.password.length < 4) {
      setMessage("Password must be at least 4 characters");
      return;
    }

    setMessage("Login successful");
    setIsLoggedIn(true);
    setLoginForm({ email: "", password: "" });
  };

  // Add / Update student
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name || !form.email || !form.course || form.score === "" || !form.attendance) {
      setMessage("Please fill all fields including score and attendance");
      return;
    }

    try {
      if (editingId) {
        const response = await fetch(`${API_URL}/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        });

        if (!response.ok) {
          throw new Error("Failed to update student");
        }

        setMessage("Student updated successfully");
        setEditingId(null);
      } else {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        });

        if (!response.ok) {
          throw new Error("Failed to add student");
        }

        setMessage("Student added successfully");
      }

      setForm({
        name: "",
        email: "",
        course: "",
        score: "",
        attendance: "",
      });

      await fetchStudents();
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong");
    }
  };

  const handleView = (student) => {
    setSelectedStudent(student);
    setCurrentView("student-detail");
  };

  const handleBackToDashboard = () => {
    setCurrentView("dashboard");
    setSelectedStudent(null);
  };

  const handleDownloadPdf = () => {
    if (!selectedStudent) return;

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Student Details", 20, 20);

    doc.setFontSize(12);
    let y = 40;
    const details = [
      `ID: ${selectedStudent.id ?? "-"}`,
      `Name: ${selectedStudent.name ?? "-"}`,
      `Email: ${selectedStudent.email ?? "-"}`,
      `Course: ${selectedStudent.course ?? "-"}`,
      `Score: ${selectedStudent.score ?? "-"}`,
      `Attendance: ${selectedStudent.attendance ?? "-"}`,
    ];

    details.forEach((line) => {
      doc.text(line, 20, y);
      y += 12;
    });

    doc.save(`${selectedStudent.name || "student"}-details.pdf`);
  };

  const handleDownloadPdfFromServer = async () => {
    if (!selectedStudent) return;

    try {
      const response = await fetch(`${API_URL}/${selectedStudent.id}/download-pdf`);
      
      if (!response.ok) {
        throw new Error("Failed to download PDF from server");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${selectedStudent.name || "student"}-details.pdf`;
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
      
      setMessage("PDF downloaded successfully");
    } catch (error) {
      console.error(error);
      setMessage("Failed to download PDF from server");
    }
  };

  const handleDownloadAllStudentsPdf = async () => {
    try {
      const response = await fetch(`${API_URL}/download-pdf/all`);
      
      if (!response.ok) {
        throw new Error("Failed to download PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "all-students-report.pdf";
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
      
      setMessage("All students PDF downloaded successfully");
    } catch (error) {
      console.error(error);
      setMessage("Failed to download all students PDF");
    }
  };

  // Edit student
  const handleEdit = (student) => {
    setEditingId(student.id);

    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
      score: student.score ?? "",
      attendance: student.attendance ?? "",
    });

    setMessage("");
  };

  // Delete student
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete student");
      }

      setMessage("Student deleted successfully");

      await fetchStudents();
    } catch (error) {
      console.error(error);
      setMessage("Unable to delete student");
    }
  };

  // Cancel edit
  const handleCancel = () => {
    setEditingId(null);

    setForm({
      name: "",
      email: "",
      course: "",
      score: "",
      attendance: "",
    });

    setMessage("");
  };

  // Get unique courses
  const courses = [
    "All",
    ...new Set(
      students
        .map((student) => student.course)
        .filter((course) => course)
    ),
  ];

  // Search + Course Filter
  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      student.name.toLowerCase().includes(searchText) ||
      student.email.toLowerCase().includes(searchText) ||
      student.course.toLowerCase().includes(searchText) ||
      String(student.score ?? "").toLowerCase().includes(searchText) ||
      (student.attendance || "").toLowerCase().includes(searchText);

    const matchesCourse =
      selectedCourse === "All" ||
      student.course === selectedCourse;

    return matchesSearch && matchesCourse;
  });

  const studentsByCourse = filteredStudents.reduce((groups, student) => {
    const courseName = student.course || "Unassigned";

    if (!groups[courseName]) {
      groups[courseName] = [];
    }

    groups[courseName].push(student);
    return groups;
  }, {});

  // Number of unique courses
  const totalCourses = new Set(
    students
      .map((student) => student.course)
      .filter((course) => course)
  ).size;

  return (
    <div className="app">
      {!isLoggedIn ? (
        <div className="login-page">
          <div className="login-card">
            <h1>Login</h1>
            <p>Welcome back to Student Management System</p>

            {message && <div className="message">{message}</div>}

            <form className="login-form" onSubmit={handleLogin}>
              <div className="form-group login-field">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={loginForm.email}
                  onChange={handleLoginChange}
                />
              </div>

              <div className="form-group login-field">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                />
              </div>

              <button type="submit" className="primary-button login-button">
                Login
              </button>
            </form>
          </div>
        </div>
      ) : (
        <>

      {/* Header */}
      <header className="header">
        <h1>Student Management System</h1>
        <p>Manage student information easily</p>

        <button
          className="logout-button"
          onClick={() => {
            setIsLoggedIn(false);
            setMessage("Logged out successfully");
          }}
        >
          Logout
        </button>
      </header>

      <main className="container">

        {/* Dashboard */}
        <section className="dashboard">

          <div className="dashboard-card">
            <h3>Total Students</h3>
            <p>{students.length}</p>
          </div>

          <div className="dashboard-card">
            <h3>Total Courses</h3>
            <p>{totalCourses}</p>
          </div>

          <div className="dashboard-card">
            <h3>Displayed Students</h3>
            <p>{filteredStudents.length}</p>
          </div>

        </section>

        {/* Message */}
        {message && (
          <div className="message">
            {message}
          </div>
        )}

        {/* Add Student Form */}
        <section className="card">

          <h2>
            {editingId ? "Update Student" : "Add New Student"}
          </h2>

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label>Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter student name"
                value={form.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Email</label>

              <input
                type="email"
                name="email"
                placeholder="Enter email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Course</label>

              <input
                type="text"
                name="course"
                placeholder="Enter course"
                value={form.course}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Score</label>

              <input
                type="number"
                name="score"
                min="0"
                max="100"
                step="0.1"
                placeholder="Enter score"
                value={form.score}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Attendance</label>

              <input
                type="text"
                name="attendance"
                placeholder="e.g. 92%"
                value={form.attendance}
                onChange={handleChange}
              />
            </div>

            <div className="button-group">

              <button
                type="submit"
                className="primary-button"
              >
                {editingId ? "Update Student" : "Add Student"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

        {currentView === "dashboard" ? (
          <>
            <section className="card">
              <div className="student-header">
                <h2>Students</h2>

                <div className="header-controls">
                  <span className="student-count">
                    {students.length} Student
                    {students.length !== 1 ? "s" : ""}
                  </span>
                  
                  <button className="download-all-button" onClick={handleDownloadAllStudentsPdf} title="Download all students report as PDF">
                    📥 Download All PDF
                  </button>
                </div>
              </div>

              <div className="filters">
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search by name, email or course..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <select
                  className="course-filter"
                  value={selectedCourse}
                  onChange={(event) => setSelectedCourse(event.target.value)}
                >
                  {courses.map((course) => (
                    <option key={course} value={course}>
                      {course === "All" ? "All Courses" : course}
                    </option>
                  ))}
                </select>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="empty">
                  <p>No students found.</p>
                  <p>Try another search or course.</p>
                </div>
              ) : (
                <div className="course-groups">
                  {Object.entries(studentsByCourse).map(([courseName, courseStudents]) => (
                    <div key={courseName} className="course-group">
                      <div className="course-group-header">
                        <h3>{courseName}</h3>
                        <span>
                          {courseStudents.length} student{courseStudents.length !== 1 ? "s" : ""}
                        </span>
                      </div>

                      <div className="table-container">
                        <table>
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Course</th>
                              <th>Score</th>
                              <th>Attendance</th>
                              <th>Actions</th>
                            </tr>
                          </thead>

                          <tbody>
                            {courseStudents.map((student, index) => (
                              <tr key={student.id}>
                                <td>{index + 1}</td>
                                <td>{student.name}</td>
                                <td>
                                  <a
                                    href={`mailto:${student.email}?subject=${encodeURIComponent("Student Inquiry")}`}
                                    className="email-link"
                                  >
                                    {student.email}
                                  </a>
                                </td>
                                <td>{student.course}</td>
                                <td>{student.score ?? "-"}</td>
                                <td>{student.attendance ?? "-"}</td>
                                <td>
                                  <div className="action-buttons">
                                    <button className="view-button" onClick={() => handleView(student)}>
                                      View
                                    </button>

                                    <button className="edit-button" onClick={() => handleEdit(student)}>
                                      Edit
                                    </button>

                                    <button className="delete-button" onClick={() => handleDelete(student.id)}>
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <section className="card student-detail-page">
            <div className="student-header detail-header">
              <h2>{selectedStudent?.name || "Student Details"}</h2>

              <div className="detail-actions">
                <button className="primary-button" onClick={handleDownloadPdfFromServer} title="Download from server">
                  📥 Download PDF (Server)
                </button>
                <button className="secondary-button" onClick={handleDownloadPdf} title="Download from browser">
                  📥 Download PDF (Browser)
                </button>
                <button className="cancel-button" onClick={handleBackToDashboard}>
                  Back
                </button>
              </div>
            </div>

            <div className="details-grid detail-grid">
              <div>
                <strong>Student ID</strong>
                <p>{selectedStudent?.id ?? "-"}</p>
              </div>

              <div>
                <strong>Name</strong>
                <p>{selectedStudent?.name ?? "-"}</p>
              </div>

              <div>
                <strong>Email</strong>
                <p>
                  <a
                    href={`mailto:${selectedStudent?.email ?? ""}?subject=${encodeURIComponent("Student Inquiry")}`}
                    className="email-link"
                  >
                    {selectedStudent?.email ?? "-"}
                  </a>
                </p>
              </div>

              <div>
                <strong>Course</strong>
                <p>{selectedStudent?.course ?? "-"}</p>
              </div>

              <div>
                <strong>Score</strong>
                <p>{selectedStudent?.score ?? "-"}</p>
              </div>

              <div>
                <strong>Attendance</strong>
                <p>{selectedStudent?.attendance ?? "-"}</p>
              </div>
            </div>
          </section>
        )}

      </main>
        </>
      )}
    </div>
  );
}

export default App;