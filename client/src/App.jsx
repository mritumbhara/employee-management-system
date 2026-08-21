import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [showForm, setShowForm] = useState(false);
  const [employees, setEmployees] = useState([]);


  // Search and Department Filter
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    position: "",
  });

  const [editId, setEditId] = useState(null);

  // Load employees
  useEffect(() => {
    fetch("http://localhost:5000/employees")
      .then((res) => res.json())
      .then((data) => setEmployees(data))
      .catch((error) => console.log("Error:", error));
  }, []);

  // Input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add / Update
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId !== null) {
        const response = await fetch(
          `http://localhost:5000/employees/${editId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(formData),
          }
        );

        const updatedEmployee = await response.json();

        setEmployees(
          employees.map((employee) =>
            employee._id === editId ? updatedEmployee : employee
          )
        );

        setEditId(null);
      } else {
        const response = await fetch(
          "http://localhost:5000/employees",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(formData),
          }
        );

        const newEmployee = await response.json();

        setEmployees([...employees, newEmployee]);
      }

      setFormData({
        name: "",
        email: "",
        department: "",
        position: "",
      });

      setShowForm(false);
    } catch (error) {
      console.log("Error:", error);
    }
  };

  // Edit
  const handleEdit = (employee) => {
    setFormData({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      position: employee.position || "",
    });

    setEditId(employee._id);
    setShowForm(true);
  };

  // Delete
 const handleDelete = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this employee?"
  );

  if (!confirmDelete) {
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:5000/employees/${id}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      throw new Error("Delete failed");
    }

    setEmployees(
      employees.filter((employee) => employee._id !== id)
    );
  } catch (error) {
    console.log("Delete Error:", error);
  }
};

  
  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      department: "",
      position: "",
    });

    setEditId(null);
    setShowForm(false);
  };

  const departments = [
  ...new Set(employees.map((employee) => employee.department)),
];

  // Filter employees
  const filteredEmployees = employees
    .filter((employee) =>
      employee.name.toLowerCase().includes(search.toLowerCase())
    )
    .filter(
      (employee) =>
        departmentFilter === "All" ||
        employee.department.toLowerCase() ===
          departmentFilter.toLowerCase()
    );

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1>Employee Management System</h1>
        <p>Manage your employees easily and efficiently.</p>
      </header>

      <main className="container">

{/* Dashboard Cards */}
<div className="dashboard-cards">
  <div className="dashboard-card">
    <h3>Total Employees</h3>
    <p>{employees.length}</p>
  </div>

  <div className="dashboard-card">
    <h3>Total Departments</h3>
    <p>{departments.length}</p>
  </div>

  <div className="dashboard-card">
    <h3>Showing Employees</h3>
    <p>{filteredEmployees.length}</p>
  </div>
</div>

        {/* Top Bar */}
        <div className="top-bar">
          <h2>Employees ({employees.length})</h2>

          <button
            className="add-btn"
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setShowForm(true);
              }
            }}
          >
            {showForm ? "Close Form" : "+ Add Employee"}
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="form-container">
            <h2>
              {editId !== null
                ? "Edit Employee"
                : "Add New Employee"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <input
                  type="text"
                  name="name"
                  placeholder="Employee Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

                <input
                  type="text"
                  name="department"
                  placeholder="Department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                />

                <input
                  type="text"
                  name="position"
                  placeholder="Position"
                  value={formData.position}
                  onChange={handleChange}
                  required
                />
              </div>

              <button className="save-btn" type="submit">
                {editId !== null
                  ? "Update Employee"
                  : "Save Employee"}
              </button>
            </form>
          </div>
        )}

        {/* Search and Department Filter */}
        <div className="filters">
          <input
            type="text"
            placeholder="Search employee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
  value={departmentFilter}
  onChange={(e) => setDepartmentFilter(e.target.value)}
>
  <option value="All">All Departments</option>

  {departments.map((department) => (
    <option key={department} value={department}>
      {department}
    </option>
  ))}
</select>

<button
  className="clear-btn"
  onClick={() => {
    setSearch("");
    setDepartmentFilter("All");
  }}
>
  Clear Filters
</button>
        </div>

        {/* Employee Table */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Position</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    style={{ textAlign: "center" }}
                  >
                    No employees found
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee) => (
                  <tr key={employee._id}>
                    <td>{employee.name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.department}</td>
                    <td>{employee.position || "-"}</td>

                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(employee)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() =>
                          handleDelete(employee._id)
                        }
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default App;