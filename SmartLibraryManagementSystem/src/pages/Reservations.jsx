import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const AVAILABLE_BOOKS_TO_RESERVE = [
  {
    id: 1,
    title: "Clean Code",
    author: "Robert C. Martin",
    image:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 2,
    title: "Atomic Habits",
    author: "James Clear",
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 3,
    title: "Design Patterns",
    author: "Erich Gamma",
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 4,
    title: "System Design Interview",
    author: "Alex Xu",
    image:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=400&q=80",
  },
];

function createFallbackCover(title) {
  const safeTitle = String(title || "Book").slice(0, 20);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260" viewBox="0 0 200 260">
    <rect width="200" height="260" rx="10" fill="#172554"/>
    <text x="20" y="125" fill="#ffffff" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${safeTitle}</text>
    <text x="20" y="232" fill="#93c5fd" font-family="Arial, sans-serif" font-size="11">Library Reservation</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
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

function readStoredBooks() {
  try {
    const raw = localStorage.getItem("books");
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return AVAILABLE_BOOKS_TO_RESERVE;
    }
    return parsed.map((b, idx) => ({
      id: b.id ?? `book-${idx + 1}`,
      title: b.title || b.bookTitle || `Book ${idx + 1}`,
      author: b.author || b.writer || "Library Author",
      image: b.image || b.imageUrl || b.coverUrl || "",
    }));
  } catch {
    return AVAILABLE_BOOKS_TO_RESERVE;
  }
}

function readReservations() {
  try {
    const raw = localStorage.getItem("studentReservations");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function Reservations() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [catalogBooks, setCatalogBooks] = useState(AVAILABLE_BOOKS_TO_RESERVE);
  const [reservations, setReservations] = useState([]);
  const [selectedBookTitle, setSelectedBookTitle] = useState(
    AVAILABLE_BOOKS_TO_RESERVE[0].title
  );
  const [reserveDate, setReserveDate] = useState("2026-12-07");
  const [dateByBookId, setDateByBookId] = useState({});
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      navigate("/login");
      return;
    }
    setCurrentUser(user);

    const books = readStoredBooks();
    setCatalogBooks(books);
    if (books[0]?.title) {
      setSelectedBookTitle(books[0].title);
    }
    setReservations(readReservations());
  }, [navigate]);

  const saveReservations = (list) => {
    setReservations(list);
    try {
      localStorage.setItem("studentReservations", JSON.stringify(list));
    } catch {
      // Ignore storage errors
    }
  };

  const reserveBookObject = (book, dateValue) => {
    const chosenDate = dateValue || reserveDate || "2026-12-07";
    const newItem = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      bookTitle: book.title,
      author: book.author || "Library Author",
      image: book.image || "",
      studentName: currentUser?.name || currentUser?.fullName || "Student",
      reservedForDate: chosenDate,
      status: "Reserved",
    };

    saveReservations([newItem, ...reservations]);
    setStatusMsg(`Reserved "${book.title}" for ${chosenDate}.`);
  };

  const handleAddReservation = (e) => {
    e.preventDefault();
    const matchedBook =
      catalogBooks.find((b) => b.title === selectedBookTitle) || {
        title: selectedBookTitle,
        author: "Library Author",
        image: "",
      };
    reserveBookObject(matchedBook, reserveDate);
  };

  const handleCardReserve = (book) => {
    const cardDate = dateByBookId[book.id] || reserveDate || "2026-12-07";
    reserveBookObject(book, cardDate);
  };

  const handleCancelReservation = (id) => {
    const updated = reservations.filter((item) => item.id !== id);
    saveReservations(updated);
    setStatusMsg("Reservation cancelled.");
  };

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
              My Reservations
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Reserve directly from a book card or manage your reserved books.
            </p>
          </div>

          <Link
            to="/student/browse"
            className="px-4 py-2 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-sm font-medium whitespace-nowrap"
          >
            Browse Books
          </Link>
        </div>

        {statusMsg && (
          <div className="bg-blue-50 border border-blue-200 text-blue-900 px-4 py-3 rounded-lg text-sm font-medium">
            {statusMsg}
          </div>
        )}

        {/* Quick Reservation Form */}
        <form
          onSubmit={handleAddReservation}
          className="bg-white p-5 rounded-xl shadow border border-gray-200 flex flex-wrap items-end gap-4"
        >
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Select Book
            </label>
            <select
              value={selectedBookTitle}
              onChange={(e) => setSelectedBookTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              {catalogBooks.map((book) => (
                <option key={book.id} value={book.title}>
                  {book.title} ({book.author})
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-48">
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Reserve Date
            </label>
            <input
              type="date"
              value={reserveDate}
              onChange={(e) => setReserveDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            Reserve Book
          </button>
        </form>

        {/* Book Cards With Image & Reserve Option */}
        <section className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-4">
          <h2 className="text-lg font-bold text-blue-950">
            Books Available for Reservation
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {catalogBooks.map((book) => {
              const fallbackImg = createFallbackCover(book.title);
              return (
                <div
                  key={book.id}
                  className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2.5">
                    <img
                      src={book.image || fallbackImg}
                      alt={book.title}
                      onError={(e) => {
                        if (e.currentTarget.src !== fallbackImg) {
                          e.currentTarget.src = fallbackImg;
                        }
                      }}
                      className="w-full h-44 object-cover rounded-lg border border-gray-200"
                    />
                    <div>
                      <h3 className="font-bold text-blue-950 text-sm truncate">
                        {book.title}
                      </h3>
                      <p className="text-xs text-gray-600 truncate">
                        {book.author}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-gray-200">
                    <input
                      type="date"
                      value={dateByBookId[book.id] || reserveDate}
                      onChange={(e) =>
                        setDateByBookId((prev) => ({
                          ...prev,
                          [book.id]: e.target.value,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleCardReserve(book)}
                      className="w-full py-2 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      Reserve This Book
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Reserved List */}
        <section className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-4">
          <h2 className="text-lg font-bold text-blue-950">
            Reserved Books List ({reservations.length})
          </h2>

          {reservations.length === 0 ? (
            <p className="text-sm text-gray-500">No books reserved yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-blue-950 text-white">
                  <tr>
                    <th className="py-3 px-4">Image</th>
                    <th className="py-3 px-4">Book Title</th>
                    <th className="py-3 px-4">Author</th>
                    <th className="py-3 px-4">Reserved For</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {reservations.map((item) => {
                    const fallbackImg = createFallbackCover(item.bookTitle);
                    return (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <img
                            src={item.image || fallbackImg}
                            alt={item.bookTitle}
                            onError={(e) => {
                              if (e.currentTarget.src !== fallbackImg) {
                                e.currentTarget.src = fallbackImg;
                              }
                            }}
                            className="w-10 h-14 object-cover rounded border border-gray-200"
                          />
                        </td>
                        <td className="py-3 px-4 font-semibold text-blue-950">
                          {item.bookTitle}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {item.author}
                        </td>
                        <td className="py-3 px-4">{item.reservedForDate}</td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleCancelReservation(item.id)}
                            className="px-3 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-xs font-medium cursor-pointer"
                          >
                            Cancel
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

export default Reservations;