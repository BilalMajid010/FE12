
import api from "../api/axiosInstance";

// Get all employees
export async function getEmployees(signal) {
    const response = await api.get("/users", { signal });
    return response.data;
}

// Get one employee
export async function getEmployee(id) {
    const response = await api.get(`/users/${id}`);
    return response.data;
}

// Create employee
export async function createEmployee(employee) {
    const response = await api.post("/users", employee);
    return response.data;
}

// Replace employee
export async function replaceEmployee(id, employee) {
    const response = await api.put(`/users/${id}`, employee);
    return response.data;
}

// Partially update employee
export async function updateEmployee(id, employee) {
    const response = await api.patch(`/users/${id}`, employee);
    return response.data;
}

// Delete employee
export async function deleteEmployee(id) {
    const response = await api.delete(`/users/${id}`);
    return response.data;
}
