import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { API_BASE_URL } from "../config/api";

const API_BASE = `${API_BASE_URL}/api/books`;
const STORAGE_KEY = "books";
const SYNC_EVENT = "library-books-updated";
const DEFAULT_RENT = 100;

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

function normalizeBookItem(raw, index = 0) {
  if (!raw || typeof raw !== "object") return null;
  const title = String(raw.title || raw.bookTitle || raw.name || "").trim();
  if (!title) return null;

  const author = String(
    raw.author || raw.writer || raw.authorName || "Unknown Author"
  ).trim();
  const category = String(raw.category || raw.genre || "General").trim();
  const copies = Math.max(
    1,
    Number(raw.totalCopies ?? raw.availableCopies ?? raw.copies) || 1
  );
  const amount = Math.max(
    1,
    Number(raw.amount ?? raw.rentPerDay) || DEFAULT_RENT
  );
  const image = String(
    raw.image || raw.imageUrl || raw.coverUrl || raw.cover || ""
  ).trim();

  return {
    id: raw.id ?? raw.bookId ?? `book-${index + 1}`,
    title,
    author,
    category,
    copies,
    availableCopies: Number(raw.availableCopies ?? copies),
    totalCopies: Number(raw.totalCopies ?? copies),
    amount,
    image,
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

function writeLocalBooks(list) {
  const normalized = (Array.isArray(list) ? list : [])
    .map((item, idx) => normalizeBookItem(item, idx))
    .filter(Boolean);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    // Ignore storage quota errors
  }
  return normalized;
}

function mergeUniqueBooks(primaryList, secondaryList) {
  const combined = [
    ...(Array.isArray(primaryList) ? primaryList : []),
    ...(Array.isArray(secondaryList) ? secondaryList : []),
  ];
  const uniqueMap = new Map();

  combined.forEach((b, idx) => {
    const item = normalizeBookItem(b, idx);
    if (!item) return;
    const key = `${item.title.toLowerCase()}__${item.author.toLowerCase()}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, item);
    }
  });

  return Array.from(uniqueMap.values());
}

function ManageBooks() {
  const navigate = useNavigate();
  const [books, setBooks] = useState(() => readLocalBooks());
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [copies, setCopies] = useState("1");
  const [amount, setAmount] = useState("100");
  const [imageAddress, setImageAddress] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      navigate("/login");
      return;
    }

    const localBooks = readLocalBooks();
    if (localBooks.length > 0) {
      setBooks(localBooks);
    }

    const loadAllBooks = async () => {
      try {
        const res = await fetch(API_BASE);
        if (res.ok) {
          const data = await res.json();
          const rawList = Array.isArray(data)
            ? data
            : data?.content || data?.books || [];
          const dbBooks = rawList
            .map((item, idx) => normalizeBookItem(item, idx))
            .filter(Boolean);

          // Only overwrite localStorage when backend returns non-empty books;
          // otherwise keep localStorage books so they do not disappear.
          if (dbBooks.length > 0) {
            const merged = mergeUniqueBooks(dbBooks, localBooks);
            const synced = writeLocalBooks(merged);
            setBooks(synced);
            return;
          }
        }
      } catch {
        // Fallback to localStorage if backend is stopped
      }

      setBooks(localBooks);
    };

    loadAllBooks();

    const onSync = () => setBooks(readLocalBooks());
    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener("storage", onSync);
    };
  }, [navigate]);

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) {
      setIsError(true);
      setStatusMsg("Book Title and Author are both required.");
      return;
    }

    const cleanCopies = Math.max(1, Number(copies) || 1);
    const cleanAmount = Math.max(1, Number(amount) || DEFAULT_RENT);
    const payload = {
      title: title.trim(),
      author: author.trim(),
      category: category.trim() || "General",
      copies: cleanCopies,
      totalCopies: cleanCopies,
      availableCopies: cleanCopies,
      amount: cleanAmount,
      image: imageAddress.trim(),
    };

    let savedBook = normalizeBookItem({ ...payload, id: Date.now() });
    let savedInDb = false;

    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const dbData = await res.json();
        const parsedDb = normalizeBookItem(dbData);
        if (parsedDb) {
          savedBook = {
            ...parsedDb,
            amount: parsedDb.amount || cleanAmount,
            copies: parsedDb.copies || cleanCopies,
            image: parsedDb.image || payload.image,
          };
        }
        savedInDb = true;
      }
    } catch {
      savedInDb = false;
    }

    const updated = writeLocalBooks(mergeUniqueBooks([savedBook], books));
    setBooks(updated);

    setTitle("");
    setAuthor("");
    setCategory("");
    setCopies("1");
    setAmount("100");
    setImageAddress("");
    setIsError(false);
    setStatusMsg(
      savedInDb
        ? `"${savedBook.title}" saved to the database!`
        : `"${savedBook.title}" saved to localStorage (check backend — not saved to database).`
    );
  };

  const handleDeleteBook = async (bookId) => {
    try {
      const res = await fetch(`${API_BASE}/${bookId}`, {
        method: "DELETE",
      });
      if (!res.ok && res.status !== 404) {
        setIsError(true);
        setStatusMsg("Failed to delete book from the database.");
        return;
      }
    } catch {
      // Offline fallback deletion
    }

    const updated = writeLocalBooks(books.filter((b) => b.id !== bookId));
    setBooks(updated);
    setIsError(false);
    setStatusMsg("Book removed.");
  };

  return (
    <div className="flex min-h-screen bg-gray-100 overflow-x-hidden">
      <Sidebar role="admin" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-blue-950">
              Manage Books (Admin)
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Added books stay synced across the database (`books` table) and `localStorage`.
            </p>
          </div>

          <Link
            to="/student/browse"
            className="px-4 py-2 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-sm font-medium whitespace-nowrap"
          >
            View Browse Books
          </Link>
        </div>

        {statusMsg && (
          <div
            className={`px-4 py-3 rounded-lg text-sm font-medium border ${
              isError
                ? "bg-red-50 border-red-300 text-red-800"
                : "bg-emerald-50 border-emerald-300 text-emerald-800"
            }`}
          >
            {statusMsg}
          </div>
        )}

        <section className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-5">
          <h2 className="text-lg font-bold text-blue-950">Add Book</h2>

          <form
            onSubmit={handleAddBook}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Book Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Book name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Author *
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Category"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Copies
              </label>
              <input
                type="number"
                min="1"
                value={copies}
                onChange={(e) => setCopies(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Amount (₹/day)
              </label>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Cover Image URL
              </label>
              <input
                type="text"
                value={imageAddress}
                onChange={(e) => setImageAddress(e.target.value)}
                placeholder="Paste image URL..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-6 flex justify-end pt-1">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-blue-950 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                + Add Book
              </button>
            </div>
          </form>

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="py-2.5 px-3">Image</th>
                  <th className="py-2.5 px-3">Book</th>
                  <th className="py-2.5 px-3">Author</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Copies</th>
                  <th className="py-2.5 px-3">Rate</th>
                  <th className="py-2.5 px-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {books.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="py-2.5 px-3">
                      {b.image ? (
                        <img
                          src={b.image}
                          alt={b.title}
                          className="w-11 h-14 object-cover rounded border border-gray-300"
                        />
                      ) : (
                        <div className="w-11 h-14 rounded bg-blue-950 text-white text-[10px] font-bold flex items-center justify-center">
                          BOOK
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-gray-900">
                      {b.title}
                    </td>
                    <td className="py-2.5 px-3 text-gray-700">{b.author}</td>
                    <td className="py-2.5 px-3 text-gray-700">{b.category}</td>
                    <td className="py-2.5 px-3">{b.copies}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700">
                      ₹{b.amount}/day
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleDeleteBook(b.id)}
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
        </section>
      </main>
    </div>
  );
}

export default ManageBooks;