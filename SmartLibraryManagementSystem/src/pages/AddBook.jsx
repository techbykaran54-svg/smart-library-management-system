import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../Components/Sidebar";
import { API_BASE_URL } from "../config/api";

const STORAGE_KEY = "books";
const DEFAULT_RENT_PER_DAY = 100;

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

function readLocalBooks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function AdminBooksWithImage() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [copies, setCopies] = useState("1");
  const [amount, setAmount] = useState("100");
  const [image, setImage] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      navigate("/login");
      return;
    }

    const loadBooks = async () => {
      const localList = readLocalBooks();
      let apiList = [];

      try {
        const res = await fetch(`${API_BASE_URL}/api/books`);
        if (res.ok) {
          const data = await res.json();
          apiList = Array.isArray(data) ? data : data?.content || [];
        }
      } catch {
        // Fallback to local books when backend is offline
      }

      const combined = [...localList, ...apiList];
      const uniqueMap = new Map();

      combined.forEach((b, idx) => {
        if (!b || typeof b !== "object") return;
        const bookTitle = b.title || b.bookTitle || b.name || "";
        if (!bookTitle) return;
        const bookAuthor = b.author || b.authorName || "Unknown";
        const id = b.id ?? b.bookId ?? `book-${idx + 1}`;
        const key = `${bookTitle.toLowerCase().trim()}__${bookAuthor
          .toLowerCase()
          .trim()}`;

        if (!uniqueMap.has(key)) {
          uniqueMap.set(key, {
            id,
            title: bookTitle,
            author: bookAuthor,
            category: b.category || "General",
            copies: Number(b.copies) || 1,
            amount: Number(b.amount ?? b.rentPerDay) || DEFAULT_RENT_PER_DAY,
            image: b.image || b.imageUrl || b.coverUrl || "",
          });
        }
      });

      setBooks(Array.from(uniqueMap.values()));
    };

    loadBooks();
  }, [navigate]);

  const handleAddBook = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanAuthor = author.trim();

    if (!cleanTitle || !cleanAuthor) {
      setStatusMsg("Book Title and Author are both required.");
      return;
    }

    const newBook = {
      id: Date.now(),
      title: cleanTitle,
      author: cleanAuthor,
      category: category.trim() || "General",
      copies: Math.max(1, Number(copies) || 1),
      amount: Math.max(1, Number(amount) || DEFAULT_RENT_PER_DAY),
      image: image.trim(),
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/books`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBook),
      });
      if (res.ok) {
        const saved = await res.json();
        if (saved?.id) newBook.id = saved.id;
      }
    } catch {
      // Save to localStorage if backend is unavailable
    }

    const updated = [newBook, ...books];
    setBooks(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }

    setTitle("");
    setAuthor("");
    setCategory("");
    setCopies("1");
    setAmount("100");
    setImage("");
    setStatusMsg(`"${cleanTitle}" added with cover image!`);
  };

  const totalCopies = books.reduce((sum, b) => sum + (Number(b.copies) || 1), 0);

  return (
    <div className="flex min-h-screen bg-gray-100 overflow-x-hidden">
      <Sidebar role="admin" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 space-y-6">
        {/* Top Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl shadow border border-gray-200">
            <p className="text-xs font-semibold text-gray-500">Total Books</p>
            <p className="text-2xl font-bold text-blue-950 mt-1">
              {books.length}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Total Copies: {totalCopies}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow border border-gray-200">
            <p className="text-xs font-semibold text-gray-500">
              Active / All Borrows
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">2</p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow border border-gray-200">
            <p className="text-xs font-semibold text-gray-500">
              Reservations
            </p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">2</p>
          </div>
        </section>

        {statusMsg && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-lg text-sm font-medium flex flex-wrap items-center justify-between gap-2">
            <span>{statusMsg}</span>
            <Link
              to="/student/browse"
              className="underline font-bold text-emerald-900"
            >
              View in Browse Books →
            </Link>
          </div>
        )}

        {/* Add Book Form */}
        <section className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-5">
          <h2 className="text-lg font-bold text-blue-950">Add Book</h2>

          <form
            onSubmit={handleAddBook}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Book Title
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
                Author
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
                Amount (₹)
              </label>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Image URL
              </label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Paste image address..."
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

          {/* Books Table with Image & Amount */}
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="py-2.5 px-3">Image</th>
                  <th className="py-2.5 px-3">Book</th>
                  <th className="py-2.5 px-3">Author</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Copies</th>
                  <th className="py-2.5 px-3">Amount</th>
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
                      ₹{b.amount}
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

export default AdminBooksWithImage;