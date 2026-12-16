import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { API_BASE_URL } from "../config/api";

const RENT_PER_DAY = 100;

const SAMPLE_RENTALS = [
  {
    id: 101,
    studentName: "Rahul Sharma",
    studentEmail: "rahul@example.com",
    bookTitle: "Clean Code",
    author: "Robert C. Martin",
    issueDate: "2026-12-04",
    days: 3,
    status: "Rented",
    paid: false,
  },
  {
    id: 102,
    studentName: "Priya Verma",
    studentEmail: "priya@example.com",
    bookTitle: "Atomic Habits",
    author: "James Clear",
    issueDate: "2026-12-04",
    days: 5,
    status: "Rented",
    paid: false,
  },
];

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

function getDueDate(issueDateStr, days) {
  const base = issueDateStr ? new Date(issueDateStr) : new Date("2026-12-04");
  if (Number.isNaN(base.getTime())) return "-";
  const due = new Date(base);
  due.setDate(due.getDate() + (Number(days) || 1));
  return due.toISOString().split("T")[0];
}

function MyBorrowedBooks() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentMessage, setPaymentMessage] = useState("");

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      navigate("/login");
      return;
    }
    setCurrentUser(user);

    const loadRentals = async () => {
      setLoading(true);
      const localRentals = readJsonArray("studentRentals").map((item) => ({
        ...item,
        days: Number(item.days) || 1,
        paid: Boolean(item.paid),
        status: item.status || "Rented",
      }));

      let backendList = [];
      try {
        const query = user.id
          ? `studentId=${encodeURIComponent(user.id)}`
          : `email=${encodeURIComponent(user.email || "")}`;

        const res = await fetch(`${API_BASE_URL}/api/borrow?${query}`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : data?.content || [];
          backendList = list.map((item) => ({
            ...item,
            days: Number(item.days) || 1,
            paid: Boolean(item.paid),
            status: item.status || "Rented",
          }));
        }
      } catch {
        // Backend unreachable: local rentals and sample fallback remain available
      }

      if (localRentals.length > 0 || backendList.length > 0) {
        const merged = new Map();
        [...localRentals, ...backendList].forEach((row, idx) => {
          merged.set(row.id ?? `rental-${idx}`, row);
        });
        setRentals(Array.from(merged.values()));
        return;
      }

      const userEmail = (user.email || "").toLowerCase();
      const matched = SAMPLE_RENTALS.filter(
        (item) => item.studentEmail.toLowerCase() === userEmail
      );
      setRentals(matched.length > 0 ? matched : SAMPLE_RENTALS);
    };

    loadRentals().finally(() => setLoading(false));
  }, [navigate]);

  const handleDaysChange = (id, value) => {
    const parsedDays = Math.max(1, Math.min(60, Number(value) || 1));
    setPaymentMessage("");
    setRentals((prev) => {
      const updated = prev.map((item) =>
        item.id === id && !item.paid ? { ...item, days: parsedDays } : item
      );
      try {
        localStorage.setItem("studentRentals", JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const handleReturnBook = async (id) => {
    const todayStr = new Date().toISOString().split("T")[0];

    try {
      await fetch(`${API_BASE_URL}/api/borrow/${id}/return`, {
        method: "PUT",
      });
    } catch {
      // Backend unreachable: local return and history persistence still complete
    }

    setRentals((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        const days = Number(target.days) || 1;
        const historyItem = {
          id: `${target.id}-${Date.now()}`,
          bookTitle: target.bookTitle || target.title || "Book",
          studentName:
            currentUser?.name ||
            currentUser?.fullName ||
            target.studentName ||
            "Student",
          studentEmail: currentUser?.email || target.studentEmail || "",
          studentId: String(currentUser?.id || target.studentId || ""),
          issueDate: target.issueDate || target.borrowDate || todayStr,
          returnDate: todayStr,
          days,
          amount: days * RENT_PER_DAY,
          paid: Boolean(target.paid),
          status: "Returned",
        };

        try {
          const existing = readJsonArray("rentalHistory");
          const updatedHistory = [historyItem, ...existing];
          localStorage.setItem("rentalHistory", JSON.stringify(updatedHistory));
        } catch {
          // Ignore storage quota or serialization errors
        }
      }

      const updatedRentals = prev.map((item) =>
        item.id === id
          ? { ...item, status: "Returned", returnDate: todayStr }
          : item
      );

      try {
        localStorage.setItem("studentRentals", JSON.stringify(updatedRentals));
      } catch {
        // Ignore storage errors
      }

      return updatedRentals;
    });
  };

  const unpaidItems = rentals.filter((item) => !item.paid);
  const totalDays = unpaidItems.reduce(
    (sum, item) => sum + (Number(item.days) || 1),
    0
  );
  const totalPayable = totalDays * RENT_PER_DAY;

  const handlePayNow = () => {
    if (totalPayable <= 0) return;
    setRentals((prev) => {
      const updated = prev.map((item) =>
        !item.paid ? { ...item, paid: true } : item
      );
      try {
        localStorage.setItem("studentRentals", JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
    setPaymentMessage(
      `₹${totalPayable} payment (${totalDays} days @ ₹${RENT_PER_DAY}/day) completed!`
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar role="student" />

      <main className="flex-1 p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-blue-950">
              My Book Rentals & Payment
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Rate:{" "}
              <span className="font-semibold text-blue-950">
                ₹{RENT_PER_DAY} / day
              </span>{" "}
              per book | Student:{" "}
              <span className="font-semibold text-gray-900">
                {currentUser?.name || currentUser?.fullName || "Student"}
              </span>
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              to="/admin/return"
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-medium"
            >
              Return History
            </Link>
            <Link
              to="/student"
              className="px-4 py-2 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-sm font-medium"
            >
              Dashboard
            </Link>
          </div>
        </div>

        <section className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-4">
          <h2 className="text-lg font-bold text-blue-950">
            Borrowed Books (Select Rental Days)
          </h2>

          {loading ? (
            <p className="text-sm text-gray-500">Loading rentals...</p>
          ) : rentals.length === 0 ? (
            <p className="text-sm text-gray-500">
              No books are currently rented.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-blue-950 text-white">
                  <tr>
                    <th className="py-3 px-4">Book Title</th>
                    <th className="py-3 px-4">Issue Date</th>
                    <th className="py-3 px-4">Days (₹{RENT_PER_DAY}/day)</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Amount (₹)</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {rentals.map((book) => {
                    const days = Number(book.days) || 1;
                    const amount = days * RENT_PER_DAY;
                    return (
                      <tr key={book.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4 font-semibold text-blue-950">
                          {book.bookTitle || book.title}
                        </td>
                        <td className="py-3 px-4">
                          {book.issueDate || book.borrowDate || "2026-12-04"}
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            min="1"
                            max="60"
                            value={days}
                            disabled={book.paid}
                            onChange={(e) =>
                              handleDaysChange(book.id, e.target.value)
                            }
                            className="w-20 px-2.5 py-1 border border-gray-300 rounded-md text-sm font-semibold text-gray-900 disabled:bg-gray-100"
                          />
                        </td>
                        <td className="py-3 px-4">
                          {getDueDate(book.issueDate || book.borrowDate, days)}
                        </td>
                        <td className="py-3 px-4 font-bold text-gray-900">
                          ₹{amount}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold text-white ${
                              book.paid ? "bg-emerald-600" : "bg-amber-600"
                            }`}
                          >
                            {book.paid ? "Paid" : "Pending"}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {book.status !== "Returned" ? (
                            <button
                              onClick={() => handleReturnBook(book.id)}
                              className="px-3 py-1 rounded bg-blue-950 hover:bg-blue-800 text-white text-xs font-medium cursor-pointer"
                            >
                              Return
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">
                              Returned
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-4">
          <h2 className="text-lg font-bold text-blue-950">Payment Summary</h2>

          {unpaidItems.length > 0 ? (
            <div className="space-y-2 text-sm text-gray-700 border-b border-gray-200 pb-4">
              {unpaidItems.map((item) => {
                const days = Number(item.days) || 1;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between"
                  >
                    <span>
                      <strong>{item.bookTitle || item.title}</strong> ({days}{" "}
                      {days === 1 ? "day" : "days"} × ₹{RENT_PER_DAY})
                    </span>
                    <span className="font-semibold text-gray-900">
                      ₹{days * RENT_PER_DAY}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              No pending rental payments.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                Total Payable Amount ({totalDays} Days)
              </p>
              <p
                className={`text-3xl font-bold mt-0.5 ${
                  totalPayable > 0 ? "text-blue-950" : "text-emerald-700"
                }`}
              >
                ₹{totalPayable}
              </p>
              {paymentMessage && (
                <p className="text-sm text-emerald-700 font-medium mt-1">
                  {paymentMessage}
                </p>
              )}
            </div>

            <button
              onClick={handlePayNow}
              disabled={totalPayable <= 0}
              className={`px-6 py-3 rounded-lg text-sm font-bold transition ${
                totalPayable > 0
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                  : "bg-gray-200 text-gray-500 cursor-not-allowed"
              }`}
            >
              {totalPayable > 0 ? `Pay ₹${totalPayable} Now` : "All Paid"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default MyBorrowedBooks;