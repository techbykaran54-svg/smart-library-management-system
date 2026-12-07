import { Link, useLocation, useNavigate } from "react-router-dom";

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = getStoredUser();
  const isAdmin = currentUser?.role?.toUpperCase() === "ADMIN";
  const roleBadge = currentUser ? (isAdmin ? "Admin" : "Student") : null;

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav
      key={location.pathname}
      className="bg-blue-950 text-white px-6 py-3 flex items-center justify-between"
    >
      <Link to="/" className="font-bold text-lg">
        Library System
      </Link>

      {currentUser ? (
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">{currentUser.name}</span>

          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              isAdmin
                ? "bg-amber-300 text-blue-950"
                : "bg-blue-100 text-blue-950"
            }`}
          >
            {roleBadge}
          </span>

          <Link
            to={isAdmin ? "/admin" : "/student"}
            className="text-xs bg-blue-800 hover:bg-blue-700 px-3 py-1 rounded"
          >
            Dashboard
          </Link>

          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-500 text-white text-xs px-3 py-1 rounded cursor-pointer"
          >
            Logout
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-4 text-sm">
          <Link to="/login" className="hover:underline">
            Login
          </Link>
          <Link
            to="/register"
            className="bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded"
          >
            Register
          </Link>
        </div>
      )}
    </nav>
  );
}

export default Navbar;