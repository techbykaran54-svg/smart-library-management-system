import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../Components/Sidebar";
import { API_BASE_URL } from "../config/api";

const RENT_PER_DAY = 100;

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.user || parsed?.data || parsed;
  } catch {
    return null;
  }
}

function readJsonArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function extractList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function Reports() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalAdmins, setTotalAdmins] = useState(0);
  const [totalBooks, setTotalBooks] = useState(0);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      navigate("/login");
      return;
    }

    const loadReportData = async () => {
      setLoading(true);

      const localRentals = readJsonArray("studentRentals");
      const localHistory = readJsonArray("rentalHistory");
      const localBooks = readJsonArray("books");
      const localStudents = readJsonArray("students");
      const localUsers = readJsonArray("users");

      let apiRecords = [];
      let booksCount = localBooks.length;
      let studentsCount = localStudents.length;
      let adminsCount = 0;

      try {
        const borrowRes = await fetch(`${API_BASE_URL}/api/borrow`);
        if (borrowRes.ok) {
          const data = await borrowRes.json();
          apiRecords = extractList(data);
        }
      } catch {
        // Fallback to local records when backend is offline
      }

      try {
        const booksRes = await fetch(`${API_BASE_URL}/api/books`);
        if (booksRes.ok) {
          const data = await booksRes.json();
          const list = extractList(data);
          if (list.length > 0) {
            booksCount = list.length;
          }
        }
      } catch {
        // Ignore books fetch error
      }

      // Fetch user, student, and admin counts from backend endpoints
      const userEndpoints = [
        `${API_BASE_URL}/api/users`,
        `${API_BASE_URL}/api/students`,
      ];

      for (const endpoint of userEndpoints) {
        try {
          const res = await fetch(endpoint);
          if (res.ok) {
            const data = await res.json();
            const list = extractList(data);
            if (list.length > 0) {
              const roleUsers = list.filter((u) => u?.role);
              if (roleUsers.length > 0) {
                studentsCount = roleUsers.filter(
                  (u) => String(u.role).toUpperCase() === "STUDENT"
                ).length;
                adminsCount = roleUsers.filter(
                  (u) => String(u.role).toUpperCase() === "ADMIN"
                ).length;
              } else {
                studentsCount = list.length;
              }
              break;
            }
          }
        } catch {
          // Try next endpoint
        }
      }

      // Fallback to localStorage users/students if backend count is zero
      if (studentsCount === 0 && adminsCount === 0 && localUsers.length > 0) {
        studentsCount = localUsers.filter(
          (u) => String(u.role || "STUDENT").toUpperCase() === "STUDENT"
        ).length;
        adminsCount = localUsers.filter(
          (u) => String(u.role || "").toUpperCase() === "ADMIN"
        ).length;
      }

      // Show at least 1 admin if the logged-in user is an ADMIN
      if (
        adminsCount === 0 &&
        String(user?.role || "").toUpperCase() === "ADMIN"
      ) {
        adminsCount = 1;
      }

      setTotalStudents(studentsCount);
      setTotalAdmins(adminsCount);
      setTotalBooks(booksCount);

      const merged = new Map();
      [...localHistory, ...localRentals, ...apiRecords].forEach((item, idx) => {
        const days = Number(item.days) || 1;
        const amount = Number(item.amount) || days * RENT_PER_DAY;
        const normalized = {
          id: item.id ?? `rep-${idx}`,
          bookTitle: item.bookTitle || item.title || "Book",
          studentName: item.studentName || "Student",
          issueDate: item.issueDate || item.borrowDate || "-",
          returnDate: item.returnDate || "-",
          days,
          amount,
          paid: Boolean(item.paid),
          status: item.status || "Rented",
        };
        merged.set(normalized.id, normalized);
      });

      setRecords(Array.from(merged.values()));
    };

    loadReportData().finally(() => setLoading(false));
  }, [navigate]);

  const totalRevenue = records.reduce((sum, r) => sum + r.amount, 0);
  const paidRevenue = records
    .filter((r) => r.paid)
    .reduce((sum, r) => sum + r.amount, 0);
  const pendingRevenue = records
    .filter((r) => !r.paid)
    .reduce((sum, r) => sum + r.amount, 0);

  const filteredRecords = records.filter((r) => {
    const matchesFilter =
      filter === "ALL" ||
      (filter === "PAID" && r.paid) ||
      (filter === "PENDING" && !r.paid) ||
      (filter === "RETURNED" && String(r.status).toLowerCase() === "returned");

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.bookTitle.toLowerCase().includes(q) ||
      r.studentName.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar role="admin" />

      <main className="flex-1 p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-blue-950">
              Library Reports (₹{RENT_PER_DAY}/day)
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Complete overview of students, admins, books, and rental revenue.
            </p>
          </div>

          <Link
            to="/admin"
            className="px-4 py-2 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-sm font-medium"
          >
            Dashboard
          </Link>
        </div>

        {/* Main Entities Summary: Students, Admins, Books, Revenue */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl shadow border border-gray-200">
            <p className="text-xs uppercase font-semibold text-gray-500">
              Total Students
            </p>
            <p className="text-2xl font-bold text-blue-950 mt-1">
              {totalStudents}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow border border-gray-200">
            <p className="text-xs uppercase font-semibold text-gray-500">
              Total Admins
            </p>
            <p className="text-2xl font-bold text-blue-950 mt-1">
              {totalAdmins}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow border border-gray-200">
            <p className="text-xs uppercase font-semibold text-gray-500">
              Total Books
            </p>
            <p className="text-2xl font-bold text-blue-950 mt-1">
              {totalBooks}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow border border-gray-200">
            <p className="text-xs uppercase font-semibold text-gray-500">
              Total Revenue
            </p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              ₹{totalRevenue}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Paid: ₹{paidRevenue} | Pending: ₹{pendingRevenue}
            </p>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="bg-white p-4 rounded-xl shadow border border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student or book title..."
            className="flex-1 min-w-[220px] px-4 py-2 border border-gray-300 rounded-lg text-sm"
          />

          <div className="flex flex-wrap gap-2">
            {["ALL", "PAID", "PENDING", "RETURNED"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  filter === tab
                    ? "bg-blue-950 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </section>

        {/* Rental Report Table */}
        <section className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-4">
          <h2 className="text-lg font-bold text-blue-950">
            Rental & Billing Report
          </h2>

          {loading ? (
            <p className="text-sm text-gray-500">Loading report...</p>
          ) : filteredRecords.length === 0 ? (
            <p className="text-sm text-gray-500">
              No records match the selected filter.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-blue-950 text-white">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Book Title</th>
                    <th className="py-3 px-4">Days</th>
                    <th className="py-3 px-4">Amount (₹)</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredRecords.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">
                        {row.studentName}
                      </td>
                      <td className="py-3 px-4 font-semibold text-blue-950">
                        {row.bookTitle}
                      </td>
                      <td className="py-3 px-4">{row.days} Days</td>
                      <td className="py-3 px-4 font-bold text-gray-900">
                        ₹{row.amount}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold text-white ${
                            row.paid ? "bg-emerald-600" : "bg-amber-600"
                          }`}
                        >
                          {row.paid ? "Paid" : "Pending"}
                        </span>
                      </td>
                      <td className="py-3 px-4">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Reports;