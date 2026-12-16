import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../Components/Sidebar";
import { API_BASE_URL } from "../config/api";

const RENT_PER_DAY = 100;

const DEFAULT_BOOKS = [
  {
    id: 1,
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
  },
  {
    id: 2,
    title: "Atomic Habits",
    author: "James Clear",
    category: "Self-Growth",
  },
  {
    id: 3,
    title: "Design Patterns",
    author: "Erich Gamma",
    category: "Software Design",
  },
  {
    id: 4,
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    category: "Computer Science",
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

function ManageBorrowBooks() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(true);
  const [daysByBook, setDaysByBook] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      navigate("/login");
      return;
    }
    setCurrentUser(user);

    const loadBooks = async () => {
      setLoading(true);
      const localBooks = readJsonArray("books");
      let backendBooks = [];

      try {
        const res = await fetch(`${API_BASE_URL}/api/books`);
        if (res.ok) {
          const data = await res.json();
          backendBooks = Array.isArray(data) ? data : data?.content || [];
        }
      } catch {
        // Fallback to local and default books when backend is offline
      }

      const combined = [...backendBooks, ...localBooks, ...DEFAULT_BOOKS];
      const uniqueMap = new Map();

      combined.forEach((book, index) => {
        const title = book.title || book.bookTitle || `Book ${index + 1}`;
        const key = `${String(title).toLowerCase().trim()}-${book.id ?? index}`;
        if (!uniqueMap.has(key)) {
          uniqueMap.set(key, {
            ...book,
            id: book.id ?? `mbook-${index + 1}`,
            title,
          });
        }
      });

      setBooks(Array.from(uniqueMap.values()));
    };

    loadBooks().finally(() => setLoading(false));
  }, [navigate]);

  const handleDaysChange = (bookId, value) => {
    const validDays = Math.max(1, Math.min(60, Number(value) || 1));
    setDaysByBook((prev) => ({
      ...prev,
      [bookId]: validDays,
    }));
  };

  const handleRentBook = async (book) => {
    const days = Number(daysByBook[book.id]) || 1;
    const totalRent = days * RENT_PER_DAY;
    const todayStr = new Date().toISOString().split("T")[0];

    const due = new Date(todayStr);
    due.setDate(due.getDate() + days);
    const dueDateStr = due.toISOString().split("T")[0];

    const recordPayload = {
      studentName: currentUser?.name || currentUser?.fullName || "Student",
      studentEmail: currentUser?.email || "",
      studentId: String(currentUser?.id || ""),
      bookTitle: book.title,
      author: book.author || "",
      issueDate: todayStr,
      dueDate: dueDateStr,
      days,
      amount: totalRent,
      paid: false,
      status: "Rented",
    };

    try {
      await fetch(`${API_BASE_URL}/api/borrow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(recordPayload),
      });
    } catch {
      // Keep local rental working when backend POST is offline
    }

    try {
      const existing = readJsonArray("studentRentals");
      const newEntry = {
        id: Date.now(),
        ...recordPayload,
      };
      localStorage.setItem(
        "studentRentals",
        JSON.stringify([newEntry, ...existing])
      );
    } catch {
      // Ignore storage errors
    }

    setMessage(
      `Rented "${book.title}" for ${days} ${
        days === 1 ? "day" : "days"
      } — Amount: ₹${totalRent}.`
    );
  };

  const filteredBooks = books.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(b.title || "").toLowerCase().includes(q) ||
      String(b.author || "").toLowerCase().includes(q) ||
      String(b.category || "").toLowerCase().includes(q)
    );
  });

  const visibleBooks =
    showAll || search.trim().length > 0
      ? filteredBooks
      : filteredBooks.slice(0, 4);

  const sidebarRole =
    String(currentUser?.role || "").toLowerCase() === "admin"
      ? "admin"
      : "student";

  return (
    <div className="flex min-h-screen bg-gray-100 overflow-x-hidden">
      <Sidebar role={sidebarRole} />

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-blue-950">
              Manage Borrow Books (₹{RENT_PER_DAY}/day)
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Browse books, choose rental days, and manage book rentals.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              to="/student/borrowed"
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-medium whitespace-nowrap"
            >
              My Rentals &amp; Payment
            </Link>
            <Link
              to="/student/browse"
              className="px-4 py-2 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-sm font-medium whitespace-nowrap"
            >
              Browse Books
            </Link>
          </div>
        </div>

        {message && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-lg text-sm font-medium flex flex-wrap items-center justify-between gap-2">
            <span>{message}</span>
            <Link
              to="/student/borrowed"
              className="underline font-bold text-emerald-900"
            >
              Go to Payment Section →
            </Link>
          </div>
        )}

        <section className="bg-white p-4 rounded-xl shadow border border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by book title, author, or category..."
            className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-700"
          />

          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="px-4 py-2 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            {showAll ? "Show Less" : `See All (${filteredBooks.length})`}
          </button>
        </section>

        <section className="bg-white p-4 sm:p-6 rounded-xl shadow border border-gray-200 space-y-3">
          <div className="text-xs text-gray-500 font-medium">
            Showing {visibleBooks.length} of {filteredBooks.length} books
          </div>

          {loading ? (
            <p className="text-sm text-gray-500">Loading books...</p>
          ) : visibleBooks.length === 0 ? (
            <p className="text-sm text-gray-500">No books found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-blue-950 text-white">
                  <tr>
                    <th className="py-3 px-4">Book Title</th>
                    <th className="py-3 px-4">Author</th>
                    <th className="py-3 px-4">Days</th>
                    <th className="py-3 px-4">Rent (₹)</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {visibleBooks.map((book) => {
                    const days = Number(daysByBook[book.id]) || 1;
                    const amount = days * RENT_PER_DAY;
                    return (
                      <tr key={book.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4 font-semibold text-blue-950">
                          {book.title}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {book.author || "-"}
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            min="1"
                            max="60"
                            value={days}
                            onChange={(e) =>
                              handleDaysChange(book.id, e.target.value)
                            }
                            className="w-20 px-2.5 py-1 border border-gray-300 rounded-md text-sm font-semibold"
                          />
                        </td>
                        <td className="py-3 px-4 font-bold text-gray-900">
                          ₹{amount}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleRentBook(book)}
                            className="px-3.5 py-1.5 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Rent Book
                          </button>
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

export default ManageBorrowBooks;