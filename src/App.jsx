
import { useEffect, useMemo, useState } from "react";
import {
    getEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee
} from "./services/employeeService";
import "./App.css";

const initialForm = {
    name: "",
    username: "",
    email: "",
    phone: "",
    website: "",
    company: {
        name: ""
    }
};

function App() {
    const [employees, setEmployees] = useState([]);
    const [formData, setFormData] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [companyFilter, setCompanyFilter] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const itemsPerPage = 5;

    // Fetch employees
    useEffect(() => {
        const controller = new AbortController();

        async function loadEmployees() {
            setLoading(true);
            setError("");

            try {
                const data = await getEmployees(controller.signal);

                setEmployees(Array.isArray(data) ? data : []);
            } catch (err) {
                if (err.code !== "ERR_CANCELED") {
                    if (err.response) {
                        setError(
                            `Server error: ${err.response.status}`
                        );
                    } else if (err.request) {
                        setError(
                            "Network error. Please check your internet connection."
                        );
                    } else {
                        setError(err.message || "Unable to load employees.");
                    }
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadEmployees();

        return () => {
            controller.abort();
        };
    }, []);

    // Get unique companies
    const companies = useMemo(() => {
        return [
            "All",
            ...new Set(
                employees.map((employee) => employee.company?.name)
                    .filter(Boolean)
            )
        ];
    }, [employees]);

    // Search and filter employees
    const filteredEmployees = useMemo(() => {
        return employees.filter((employee) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                employee.name.toLowerCase().includes(searchValue) ||
                employee.email.toLowerCase().includes(searchValue) ||
                employee.username.toLowerCase().includes(searchValue);

            const matchesCompany =
                companyFilter === "All" ||
                employee.company?.name === companyFilter;

            return matchesSearch && matchesCompany;
        });
    }, [employees, search, companyFilter]);

    // Pagination
    const totalPages = Math.ceil(
        filteredEmployees.length / itemsPerPage
    );

    const startIndex = (currentPage - 1) * itemsPerPage;

    const currentEmployees = filteredEmployees.slice(
        startIndex,
        startIndex + itemsPerPage
    );

    function handleInputChange(event) {
        const { name, value } = event.target;

        if (name === "company") {
            setFormData((previous) => ({
                ...previous,
                company: {
                    ...previous.company,
                    name: value
                }
            }));
        } else {
            setFormData((previous) => ({
                ...previous,
                [name]: value
            }));
        }
    }

    function resetForm() {
        setFormData(initialForm);
        setEditingId(null);
    }

    // Create and update employee
    async function handleSubmit(event) {
        event.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        const employeeData = {
            ...formData,
            company: {
                ...formData.company
            }
        };

        try {
            if (editingId !== null) {
                const updatedEmployee = await updateEmployee(
                    editingId,
                    employeeData
                );

                setEmployees((previous) =>
                    previous.map((employee) =>
                        employee.id === editingId
                            ? { ...employee, ...updatedEmployee, ...employeeData }
                            : employee
                    )
                );

                setMessage("Employee updated successfully.");
            } else {
                const newEmployee = await createEmployee(employeeData);

                const employeeWithId = {
                    ...employeeData,
                    ...newEmployee,
                    id: Date.now()
                };

                setEmployees((previous) => [
                    employeeWithId,
                    ...previous
                ]);

                setMessage("Employee added successfully.");
                setCurrentPage(1);
            }

            resetForm();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save employee. Please try again."
            );
        } finally {
            setSaving(false);
        }
    }

    // Edit employee
    function handleEdit(employee) {
        setFormData({
            name: employee.name,
            username: employee.username,
            email: employee.email,
            phone: employee.phone,
            website: employee.website,
            company: {
                name: employee.company?.name || ""
            }
        });

        setEditingId(employee.id);
        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Delete employee
    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this employee?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            await deleteEmployee(id);

            setEmployees((previous) =>
                previous.filter((employee) => employee.id !== id)
            );

            setMessage("Employee deleted successfully.");

            if (editingId === id) {
                resetForm();
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete employee."
            );
        }
    }

    // Reset pagination when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [search, companyFilter]);

    return (
        <div className="container">
            <header className="header">
                <div>
                    <h1>Employee Management</h1>
                    <p>Manage your employee records using REST APIs</p>
                </div>

                <div className="total-box">
                    <span>Total Employees</span>
                    <h2>{employees.length}</h2>
                </div>
            </header>

            <section className="form-section">
                <h2>
                    {editingId !== null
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
                            onChange={handleInputChange}
                            required
                        />

                        <input
                            type="text"
                            name="username"
                            placeholder="Username"
                            value={formData.username}
                            onChange={handleInputChange}
                            required
                        />

                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                        />

                        <input
                            type="text"
                            name="phone"
                            placeholder="Phone Number"
                            value={formData.phone}
                            onChange={handleInputChange}
                            required
                        />

                        <input
                            type="text"
                            name="website"
                            placeholder="Website"
                            value={formData.website}
                            onChange={handleInputChange}
                            required
                        />

                        <input
                            type="text"
                            name="company"
                            placeholder="Company"
                            value={formData.company.name}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button type="submit" disabled={saving}>
                            {saving
                                ? "Saving..."
                                : editingId !== null
                                    ? "Update Employee"
                                    : "Add Employee"}
                        </button>

                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={resetForm}
                        >
                            Reset
                        </button>
                    </div>
                </form>
            </section>

            {message && <div className="success">{message}</div>}

            {error && <div className="error">{error}</div>}

            <section className="employee-section">
                <div className="section-header">
                    <h2>Employee Records</h2>

                    <div className="filters">
                        <input
                            type="text"
                            placeholder="Search employees..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />

                        <select
                            value={companyFilter}
                            onChange={(event) =>
                                setCompanyFilter(event.target.value)
                            }
                        >
                            {companies.map((company) => (
                                <option key={company} value={company}>
                                    {company}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="loading">
                        Loading employees...
                    </div>
                ) : (
                    <>
                        {currentEmployees.length === 0 ? (
                            <div className="empty">
                                No employees found.
                            </div>
                        ) : (
                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Username</th>
                                            <th>Email</th>
                                            <th>Phone</th>
                                            <th>Company</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {currentEmployees.map((employee) => (
                                            <tr key={employee.id}>
                                                <td>{employee.name}</td>
                                                <td>{employee.username}</td>
                                                <td>{employee.email}</td>
                                                <td>{employee.phone}</td>
                                                <td>
                                                    {employee.company?.name}
                                                </td>
                                                <td>
                                                    <div className="actions">
                                                        <button
                                                            className="edit-btn"
                                                            onClick={() =>
                                                                handleEdit(employee)
                                                            }
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            className="delete-btn"
                                                            onClick={() =>
                                                                handleDelete(employee.id)
                                                            }
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="pagination">
                            <button
                                disabled={currentPage <= 1}
                                onClick={() =>
                                    setCurrentPage((page) => page - 1)
                                }
                            >
                                Previous
                            </button>

                            <span>
                                Page {totalPages === 0 ? 0 : currentPage} of{" "}
                                {totalPages}
                            </span>

                            <button
                                disabled={
                                    currentPage >= totalPages ||
                                    totalPages === 0
                                }
                                onClick={() =>
                                    setCurrentPage((page) => page + 1)
                                }
                            >
                                Next
                            </button>
                        </div>
                    </>
                )}
            </section>
        </div>
    );
}

export default App;
