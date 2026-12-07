import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { books } from "../BooksData/books";

const FALLBACK_BOOK_IMAGE =
  "https://worldwidejudaica.com/cdn/shop/files/between-two-worlds-novel-books-english-novel-162595.jpg?v=1727209243&width=480";

function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/student/browse?search=${encodeURIComponent(searchQuery)}`);
  };

  // New Arrivals ke liye books (chahe toh 6 ki jagah 12 ya books kar sakte ho)
  const newArrivals = books.slice(0, 6);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
      {/* Hero Banner with Search Bar */}
      <section className="relative bg-blue-950 text-white py-20 px-6">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=80')",
          }}
        ></div>

        <div className="relative max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl font-bold mb-4">
            Find Your Next Great Read
          </h1>
          <p className="text-blue-200 text-sm sm:text-base mb-8">
            Search thousands of books, check real-time availability, and manage
            your library account effortlessly.
          </p>

          <form
            onSubmit={handleSearch}
            className="flex max-w-xl mx-auto bg-white rounded-lg overflow-hidden shadow-lg"
          >
            <input
              type="text"
              placeholder="Search by book title, author, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-3 text-gray-800 text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="bg-blue-700 hover:bg-blue-600 text-white px-6 py-3 text-sm font-medium transition"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12">
        {/* New Arrivals Section */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-blue-950">
            New Arrivals
          </h2>
          <Link
            to="/student/browse"
            className="text-sm font-medium text-blue-700 hover:underline"
          >
            See All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 mb-14">
          {newArrivals.map((book) => (
            <div
              key={book.id}
              className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden flex flex-col justify-between hover:shadow-md transition"
            >
              <div>
                <div className="h-44 bg-blue-950 overflow-hidden">
                  <img
                    src={book.image || FALLBACK_BOOK_IMAGE}
                    alt={book.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_BOOK_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3">
                  <span className="text-[11px] uppercase tracking-wider text-blue-700 font-semibold">
                    {book.category}
                  </span>
                  <h3 className="font-bold text-sm text-blue-950 leading-snug line-clamp-2 mt-0.5">
                    {book.title}
                  </h3>
                  <p className="text-xs text-gray-600 truncate mt-0.5">
                    {book.author}
                  </p>
                  <p
                    className={`text-xs font-medium mt-1 ${
                      book.availableCopies > 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {book.availableCopies > 0
                      ? `${book.availableCopies} Available`
                      : "Out of Stock"}
                  </p>
                </div>
              </div>

              <div className="px-3 pb-3">
                <Link
                  to="/student/browse"
                  className="block text-center bg-blue-950 hover:bg-blue-800 text-white text-xs py-1.5 rounded transition"
                >
                  View Book
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Links Section */}
        <h2 className="text-xl font-bold text-blue-950 mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/login"
            className="bg-white p-6 rounded-lg shadow border border-gray-200 hover:border-blue-600 transition flex items-center justify-between"
          >
            <div>
              <h3 className="text-lg font-bold text-blue-950">Student Login</h3>
              <p className="text-sm text-gray-600 mt-1">
                Browse books, check due dates, and manage your reservations.
              </p>
            </div>
            <span className="text-blue-700 font-bold text-xl">&rarr;</span>
          </Link>

          <Link
            to="/login"
            className="bg-white p-6 rounded-lg shadow border border-gray-200 hover:border-blue-600 transition flex items-center justify-between"
          >
            <div>
              <h3 className="text-lg font-bold text-blue-950">Admin Login</h3>
              <p className="text-sm text-gray-600 mt-1">
                Manage books, issue/return records, and student accounts.
              </p>
            </div>
            <span className="text-blue-700 font-bold text-xl">&rarr;</span>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-blue-950 text-blue-200 py-6 px-6 mt-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p className="font-semibold text-white">
            Smart Library Management System
          </p>
          <div className="flex gap-6">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <Link to="/student/browse" className="hover:text-white">
              Browse Books
            </Link>
            <Link to="/login" className="hover:text-white">
              Login
            </Link>
            <Link to="/register" className="hover:text-white">
              Register
            </Link>
          </div>
          <p className="text-xs text-blue-300">
            &copy; {new Date().getFullYear()} Smart Library. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Home;