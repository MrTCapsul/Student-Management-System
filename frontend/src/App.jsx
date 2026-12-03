
import { useEffect, useState } from "react";
import "./App.css";

const emptyForm = {
  name: "",
  studentId: "",
  email: "",
  department: "",
  semester: ""
};

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/students?search=${encodeURIComponent(search)}`
      );
      if (!res.ok) throw new Error("Could not load students");
      setStudents(await res.json());
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingId
        ? `/api/students/${editingId}`
        : "/api/students";

      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Operation failed");

      setForm(emptyForm);
      setEditingId(null);
      fetchStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  const editStudent = (student) => {
    setForm({
      name: student.name,
      studentId: student.studentId,
      email: student.email,
      department: student.department,
      semester: student.semester
    });
    setEditingId(student._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const res = await fetch(`/api/students/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Delete failed");
      fetchStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  const total = students.length;

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Student Management</h1>
          <p>Manage your students in one place</p>
        </div>
        <div className="logo">SMS</div>
      </header>

      <main className="container">
        <section className="stats">
          <div className="stat-card">
            <span>Total Students</span>
            <h2>{total}</h2>
          </div>
          <div className="stat-card">
            <span>System Status</span>
            <h2 className="online">● Online</h2>
          </div>
        </section>

        <section className="panel">
          <h2>{editingId ? "Update Student" : "Add New Student"}</h2>

          <form onSubmit={handleSubmit} className="student-form">
            <input name="name" placeholder="Full Name"
              value={form.name} onChange={handleChange} required />

            <input name="studentId" placeholder="Student ID"
              value={form.studentId} onChange={handleChange} required />

            <input name="email" type="email" placeholder="Email Address"
              value={form.email} onChange={handleChange} required />

            <input name="department" placeholder="Department"
              value={form.department} onChange={handleChange} required />

            <input name="semester" placeholder="Semester"
              value={form.semester} onChange={handleChange} required />

            <button type="submit">
              {editingId ? "Update Student" : "Add Student"}
            </button>

            {editingId && (
              <button type="button" className="cancel"
                onClick={() => {
                  setForm(emptyForm);
                  setEditingId(null);
                }}>
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="panel">
          <div className="table-heading">
            <h2>Student Records</h2>
            <input
              className="search"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {error && <p className="error">{error}</p>}

          {loading ? <p>Loading students...</p> : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Student ID</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Semester</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td>{student.name}</td>
                      <td>{student.studentId}</td>
                      <td>{student.email}</td>
                      <td>{student.department}</td>
                      <td>{student.semester}</td>
                      <td>
                        <button className="edit"
                          onClick={() => editStudent(student)}>
                          Edit
                        </button>
                        <button className="delete"
                          onClick={() => deleteStudent(student._id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td colSpan="6" className="empty">
                        No students found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <footer>© 2026 Student Management System | Course Project</footer>
      </main>
    </div>
  );
}

export default App;
