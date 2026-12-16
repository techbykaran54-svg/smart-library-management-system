import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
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

function ReturnHistory() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      navigate("/login");
      return;
    }
    setCurrentUser(user);

    const loadHistory = async () => {
      setLoading(true);

      const savedHistory = readJsonArray("rentalHistory");
      const returnedFromRentals = readJsonArray("studentRentals")
        .filter((item) => String(item.status || "").toLowerCase() === "returned")
        .map((item, idx) => {
          const days = Number(item.days) || 1;
          return {
            ...item,
            id: item.id || `ret-${idx}`,
            days,
            amount: Number(item.amount) || days * RENT_PER_DAY,
            returnDate: item.returnDate || "2026-12-04",
            status: "Returned",
          };
        });

      const localCombined = [...savedHistory, ...returnedFromRentals];

      let backendReturned = [];
      try {
        const res = await fetch(`${API_BASE_URL}/api/borrow`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : data?.content || [];
          backendReturned = list
            .filter(
              (r) => String(r.status || "").trim().toUpperCase() === "RETURNED"
            )
            .map((r, idx) => {
              const days = Number(r.days) || 1;
              return {
                id: r.id ? `api-${r.id}` : `api-row-${idx}`,
                bookTitle: r.bookTitle || r.title || "Book",
                studentName: r.studentName || user.name || "Student",
                studentEmail: r.studentEmail || user.email || "",
                studentId: r.studentId || user.id || "",
                issueDate: r.issueDate || r.borrowDate || "-",
                returnDate: r.returnDate || "2026-12-04",
                days,
                amount: Number(r.amount) || days * RENT_PER_DAY,
                paid: Boolean(r.paid),
                status: "Returned",
              };
            });
        }
      } catch {
        // Backend unreachable: local history entries remain visible
      }

      const uniqueMap = new Map();
      [...localCombined, ...backendReturned].forEach((entry, idx) => {
        const key = entry.id ?? `hist-key-${idx}`;
        uniqueMap.set(key, entry);
      });

      setHistoryList(Array.from(uniqueMap.values()));
    };

    loadHistory().finally(() => setLoading(false));
  }, [navigate]);

  const totalDays = historyList.reduce(
    (sum, item) => sum + (Number(item.days) || 1),
    0
  );
  const totalAmount = historyList.reduce(
    (sum, item) =>
      sum + (Number(item.amount) || (Number(item.days) || 1) * RENT_PER_DAY),
    0
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar role="admin" />

      <main className="flex-1 p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-blue-950">
              Return History
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Returned books, rental durations, and ₹100/day billing history.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              to="/student/borrowed"
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-medium"
            >
              My Rentals
            </Link>
            <Link
              to="/admin"
              className="px-4 py-2 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-sm font-medium"
            >
              Dashboard
            </Link>
          </div>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl shadow border border-gray-200">
            <p className="text-xs uppercase font-semibold text-gray-500">
              Total Returned Books
            </p>
            <p className="text-2xl font-bold text-blue-950 mt-1">
              {historyList.length}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow border border-gray-200">
            <p className="text-xs uppercase font-semibold text-gray-500">
              Total Days
            </p>
            <p className="text-2xl font-bold text-blue-950 mt-1">
              {totalDays} Days
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow border border-gray-200">
            <p className="text-xs uppercase font-semibold text-gray-500">
              Total Amount
            </p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              ₹{totalAmount}
            </p>
          </div>
        </section>

        <section className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-4">
          <h2 className="text-lg font-bold text-blue-950">
            Returned Books Records
          </h2>

          {loading ? (
            <p className="text-sm text-gray-500">Loading return history...</p>
          ) : historyList.length === 0 ? (
            <p className="text-sm text-gray-500">
              No returned books found yet. Click <strong>Return</strong> on a
              book in{" "}
              <Link
                to="/student/borrowed"
                className="text-blue-700 underline font-medium"
              >
                My Rentals
              </Link>{" "}
              to record a return.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-blue-950 text-white">
                  <tr>
                    <th className="py-3 px-4">Book Title</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Issue Date</th>
                    <th className="py-3 px-4">Return Date</th>
                    <th className="py-3 px-4">Days</th>
                    <th className="py-3 px-4">Amount (₹)</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {historyList.map((entry, index) => {
                    const days = Number(entry.days) || 1;
                    const amount =
                      Number(entry.amount) || days * RENT_PER_DAY;
                    return (
                      <tr
                        key={entry.id ?? `row-${index}`}
                        className="hover:bg-gray-50"
                      >
                        <td className="py-3 px-4 font-semibold text-blue-950">
                          {entry.bookTitle || entry.title || "Book"}
                        </td>
                        <td className="py-3 px-4">
                          {entry.studentName ||
                            currentUser?.name ||
                            "Student"}
                        </td>
                        <td className="py-3 px-4">
                          {entry.issueDate || entry.borrowDate || "-"}
                        </td>
                        <td className="py-3 px-4">
                          {entry.returnDate || "2026-12-04"}
                        </td>
                        <td className="py-3 px-4">{days} Days</td>
                        <td className="py-3 px-4 font-bold text-gray-900">
                          ₹{amount}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-950">
                            {entry.status || "Returned"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ReturnHistory;