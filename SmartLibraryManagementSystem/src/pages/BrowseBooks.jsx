import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../Components/Sidebar";
import { API_BASE_URL } from "../config/api";

const STORAGE_KEY = "books";
const SYNC_EVENT = "library-books-updated";
const RESERVATIONS_KEY = "studentReservations";
const PREVIEW_LIMIT = 4;

const FALLBACK_BOOKS = [
  {
    id: 101,
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
    amount: 100,
    image:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80",
    description: "A handbook of agile software craftsmanship.",
  },
  {
    id: 102,
    title: "Atomic Habits",
    author: "James Clear",
    category: "Self-Growth",
    amount: 100,
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80",
    description: "Practical guide to building good habits daily.",
  },
  {
    id: 103,
    title: "Design Patterns",
    author: "Erich Gamma",
    category: "Software Design",
    amount: 100,
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80",
    description: "Reusable object-oriented design patterns.",
  },
  {
    id: 104,
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    category: "Computer Science",
    amount: 100,
    image:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=400&q=80",
    description: "Data structures, sorting, graphs, and algorithms.",
  },
];

function createFallbackCover(title, category) {
  const safeTitle = String(title || "Library Book").slice(0, 26);
  const safeCat = String(category || "Book").slice(0, 18);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="320" viewBox="0 0 240 320">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#172554"/>
        <stop offset="100%" stop-color="#1d4ed8"/>
      </linearGradient>
    </defs>
    <rect width="240" height="320" rx="12" fill="url(#g)"/>
    <rect x="16" y="16" width="208" height="288" rx="8" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
    <text x="28" y="54" fill="#93c5fd" font-family="Arial, sans-serif" font-size="12" font-weight="bold">${safeCat.toUpperCase()}</text>
    <text x="28" y="135" fill="#ffffff" font-family="Arial, sans-serif" font-size="20" font-weight="bold">${safeTitle}</text>
    <text x="28" y="282" fill="#bfdbfe" font-family="Arial, sans-serif" font-size="12">Library System • ₹100/day</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function normalizeBookItem(raw, index = 0) {
  if (!raw || typeof raw !== "object") return null;
  const title = String(raw.title || raw.bookTitle || raw.name || "").trim();
  if (!title) return null;

  const author = String(
    raw.author || raw.writer || raw.authorName || "Unknown Author"
  ).trim();
  const category = String(raw.category || raw.genre || "General").trim();
  const amount = Math.max(1, Number(raw.amount ?? raw.rentPerDay) || 100);
  const image = String(
    raw.image || raw.imageUrl || raw.coverUrl || raw.cover || ""
  ).trim();
  const description = String(
    raw.description ||
      raw.summary ||
      `Writer: ${author} • Available for daily rental at ₹${amount}/day.`
  ).trim();

  return {
    id: raw.id ?? raw.bookId ?? `book-${index + 1}`,
    title,
    author,
    category,
    amount,
    image,
    description,
  };
}

function readLocalBooks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    const arr = Array.isArray(parsed) ? parsed : [];
    return arr.map((item, idx) => normalizeBookItem(item, idx)).filter(Boolean);
  } catch {
    return [];
  }
}

function mergeWithFallback(list) {
  const combined = [...(Array.isArray(list) ? list : []), ...FALLBACK_BOOKS];
  const uniqueMap = new Map();

  combined.forEach((b) => {
    const key = `${String(b.title).toLowerCase().trim()}__${String(
      b.author
    )
      .toLowerCase()
      .trim()}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, b);
    }
  });

  return Array.from(uniqueMap.values());
}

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

function readReservations() {
  try {
    const raw = localStorage.getItem(RESERVATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function BrowseBooks() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [books, setBooks] = useState(() => mergeWithFallback(readLocalBooks()));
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

    const loadAllBooks = async () => {
      setLoading(true);
      const localList = readLocalBooks();
      let apiList = [];

      try {
        const res = await fetch(`${API_BASE_URL}/api/books`);
        if (res.ok) {
          const data = await res.json();
          const rawList = Array.isArray(data)
            ? data
            : data?.content || data?.books || [];
          apiList = rawList
            .map((item, idx) => normalizeBookItem(item, idx))
            .filter(Boolean);
        }
      } catch {
        // Backend offline hone par local + fallback books use hongi
      }

      setBooks(mergeWithFallback([...localList, ...apiList]));
    };

    loadAllBooks().finally(() => setLoading(false));

    const onSync = () => setBooks(mergeWithFallback(readLocalBooks()));
    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener("storage", onSync);
    };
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
    const rate = Number(book.amount) || 100;
    const totalRent = days * rate;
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
      const existingRaw = localStorage.getItem("studentRentals");
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const newEntry = {
        id: Date.now(),
        ...recordPayload,
      };
      const updated = [newEntry, ...(Array.isArray(existing) ? existing : [])];
      localStorage.setItem("studentRentals", JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }

    setMessage(
      `Rented "${book.title}" for ${days} ${
        days === 1 ? "day" : "days"
      } — Total Amount: ₹${totalRent}.`
    );
  };

  const handleReserveBook = (book) => {
    const todayStr = new Date().toISOString().split("T")[0];
    const newReservation = {
      id: Date.now(),
      bookTitle: book.title,
      author: book.author || "Library Author",
      image: book.image || "",
      studentName: currentUser?.name || currentUser?.fullName || "Student",
      reservedForDate: todayStr,
      status: "Reserved",
    };

    const existing = readReservations();
    try {
      localStorage.setItem(
        RESERVATIONS_KEY,
        JSON.stringify([newReservation, ...existing])
      );
    } catch {
      // Ignore storage errors
    }

    setMessage(
      `"${book.title}" reserve ho gayi hai! My Reservations mein check karo.`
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

  const hasSearch = search.trim().length > 0;
  const displayedBooks =
    showAll || hasSearch ? filteredBooks : filteredBooks.slice(0, PREVIEW_LIMIT);

  return (
    <div className="flex min-h-screen bg-gray-100 overflow-x-hidden">
      <Sidebar role="student" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-blue-950">
              Browse & Borrow Books (₹100/day)
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Books rent karein ya Reserve button se apni reservation list mein add karein.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              {showAll ? "Show Less" : `See All (${filteredBooks.length})`}
            </button>

            <Link
              to="/student/reservations"
              className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium whitespace-nowrap"
            >
              My Reservations
            </Link>

            <Link
              to="/student/borrowed"
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-medium whitespace-nowrap"
            >
              My Rentals & Payment
            </Link>
          </div>
        </div>

        {message && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-lg text-sm font-medium flex flex-wrap items-center justify-between gap-2">
            <span>{message}</span>
            <Link
              to="/student/reservations"
              className="underline font-bold text-emerald-900"
            >
              View Reservations →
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

        <section className="space-y-4">
          <div className="text-xs text-gray-600 font-medium">
            Showing {displayedBooks.length} of {filteredBooks.length} books
          </div>

          {loading ? (
            <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
              <p className="text-sm text-gray-500">Loading books...</p>
            </div>
          ) : displayedBooks.length === 0 ? (
            <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
              <p className="text-sm text-gray-500">No books found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {displayedBooks.map((book) => {
                const days = Number(daysByBook[book.id]) || 1;
                const rate = Number(book.amount) || 100;
                const amount = days * rate;
                const fallbackImg = createFallbackCover(
                  book.title,
                  book.category
                );

                return (
                  <div
                    key={book.id}
                    className="bg-white rounded-xl shadow border border-gray-200 p-4 flex flex-col sm:flex-row gap-4"
                  >
                    <img
                      src={book.image || fallbackImg}
                      alt={book.title}
                      onError={(e) => {
                        if (e.currentTarget.src !== fallbackImg) {
                          e.currentTarget.src = fallbackImg;
                        }
                      }}
                      className="w-full sm:w-28 h-40 sm:h-36 object-cover rounded-lg border border-gray-200 shrink-0"
                    />

                    <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-950">
                            {book.category || "General"}
                          </span>
                          <span className="text-sm font-bold text-emerald-700">
                            ₹{amount} ({days} {days === 1 ? "day" : "days"})
                          </span>
                        </div>

                        <h2 className="text-lg font-bold text-blue-950 mt-1.5">
                          {book.title}
                        </h2>
                        <p className="text-xs font-medium text-gray-600">
                          Author: {book.author}
                        </p>
                        <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">
                          {book.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                          <span>Days:</span>
                          <input
                            type="number"
                            min="1"
                            max="60"
                            value={days}
                            onChange={(e) =>
                              handleDaysChange(book.id, e.target.value)
                            }
                            className="w-16 px-2 py-1 border border-gray-300 rounded-md text-sm font-semibold"
                          />
                        </label>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleReserveBook(book)}
                            className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Reserve
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRentBook(book)}
                            className="px-3.5 py-1.5 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Rent Book
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default BrowseBooks;