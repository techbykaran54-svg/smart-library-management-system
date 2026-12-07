import { useState } from "react";
import Sidebar from "../components/Sidebar";

const INITIAL_STUDENTS = [
  {
    id: 101,
    name: "Rahul Sharma",
    email: "rahul@example.com",
    department: "Computer Science",
    borrowedCount: 2,
    status: "Active",
  },
  {
    id: 102,
    name: "Priya Verma",
    email: "priya@example.com",
    department: "Information Technology",
    borrowedCount: 1,
    status: "Active",
  },
  {
    id: 103,
    name: "Aman Gupta",
    email: "aman@example.com",
    department: "Electronics",
    borrowedCount: 0,
    status: "Blocked",
  },
];

function ManageStudents() {
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;

    const newStudent = {
      id: Math.floor(100 + Math.random() * 900),
      name: formData.name.trim(),
      email: formData.email.trim(),
      department: formData.department.trim() || "General",
      borrowedCount: 0,
      status: "Active",
    };

    setStudents((prev) => [newStudent, ...prev]);
    setFormData({ name: "", email: "", department: "" });
  };

  const toggleStatus = (id) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === id
          ? {
              ...student,
              status: student.status === "Active" ? "Blocked" : "Active",
            }
          : student
      )
    );
  };

  const handleDeleteStudent = (id) => {
    setStudents((prev) => prev.filter((student) => student.id !== id));
  };

  const filteredStudents = students.filter((student) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      student.name.toLowerCase().includes(q) ||
      student.email.toLowerCase().includes(q) ||
      student.department.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar role="admin" />

      <main className="flex-1 p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-blue-950">
            Manage Students
          </h1>

          <input
            type="text"
            placeholder="Search by name, email, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-80 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-600"
          />
        </div>

        {/* Add Student Form */}
        <form
          onSubmit={handleAddStudent}
          className="bg-white p-5 rounded-xl shadow border border-gray-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Student Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter student name"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter student email"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Department
            </label>
            <input
              type="text"
              name="department"
              value={formData.department}
              onChange={handleChange}
              placeholder="e.g. Computer Science"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          <button
            type="submit"
            className="bg-blue-950 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
          >
            + Add Student
          </button>
        </form>

        {/* Students Table */}
        <div className="bg-white rounded-xl shadow border border-gray-200 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-blue-950 text-white">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Borrowed</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-600">#{student.id}</td>
                  <td className="py-3 px-4 font-semibold text-blue-950">
                    {student.name}
                  </td>
                  <td className="py-3 px-4 text-gray-700">{student.email}</td>
                  <td className="py-3 px-4 text-gray-700">
                    {student.department}
                  </td>
                  <td className="py-3 px-4">{student.borrowedCount}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold text-white ${
                        student.status === "Active"
                          ? "bg-emerald-600"
                          : "bg-red-600"
                      }`}
                    >
                      {student.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(student.id)}
                      className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium cursor-pointer"
                    >
                      {student.status === "Active" ? "Block" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStudent(student.id)}
                      className="px-3 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-xs font-medium cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default ManageStudents;