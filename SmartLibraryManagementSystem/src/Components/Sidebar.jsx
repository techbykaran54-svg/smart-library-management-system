import { Link, useNavigate } from "react-router-dom";

function Sidebar({ role = "student" }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const adminLinks = [
    { label: "Dashboard", to: "/admin" },
    { label: "Manage Books", to: "/admin/books" },
    { label: "Manage Students", to: "/admin/students" },
    { label: "Borrow Management", to: "/admin/borrow" },
    { label: "Return Management", to: "/admin/return" },
    { label: "Reservations", to: "/admin/reservations" },
    { label: "Reports", to: "/admin/reports" },
  ];

  const studentLinks = [
    { label: "Dashboard", to: "/student" },
    { label: "Browse Books", to: "/student/browse" },
    { label: "My Borrowed Books", to: "/student/borrowed" },
    { label: "My Reservations", to: "/student/reservations" },
    { label: "Return History", to: "/student/history" },
    { label: "Profile", to: "/profile" },
  ];

  const links = role === "admin" ? adminLinks : studentLinks;

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="w-64 min-h-screen bg-blue-950 text-white p-5 flex flex-col justify-between">
      <div>
        <h2 className="text-lg font-bold tracking-wide mb-2 border-b border-blue-800 pb-3">
          {role === "admin" ? "Admin Panel" : "Student Panel"}
        </h2>

        {user && (
          <div className="mb-5 pb-3 border-b border-blue-800 text-xs text-blue-200">
            <p className="text-sm font-semibold text-white">{user.name}</p>
            <p>{user.email}</p>
          </div>
        )}

        <ul className="space-y-2 text-sm">
          {links.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="block px-3 py-2 rounded hover:bg-blue-800 transition"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-4 border-t border-blue-800">
        <button
          onClick={handleLogout}
          className="w-full text-center px-3 py-2 rounded bg-blue-700 hover:bg-blue-600 text-sm font-medium"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;