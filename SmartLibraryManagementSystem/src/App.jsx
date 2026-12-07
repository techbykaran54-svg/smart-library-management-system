import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import BrowseBooks from "./pages/BrowseBooks";
import ManageBooks from "./pages/ManageBooks";
import ReturnBooks from "./pages/ReturnHistory";
import MyBorrowedBooks from "./pages/MyBorrowedBooks";
import Reservations from "./pages/Reservations";
import ManageStudents from "./pages/ManageStudents";
import BorrowList from "./components/BorrowList";
import Profile from "./pages/Profile";
import Reports from "./pages/Reports";
import ManageBorrowBooks from "./pages/ManageBorrowBooks";

function AdminPlaceholder({ title }) {
  return (
    <div className="p-8 min-h-screen bg-gray-100">
      <h1 className="text-2xl font-bold text-blue-950">{title}</h1>
      <p className="text-sm text-gray-600 mt-2">
        This admin section is ready to be wired up.
      </p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />

        {/* Student Routes */}
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/browse" element={<BrowseBooks />} />
        <Route path="/student/borrowed" element={<MyBorrowedBooks />} />
        <Route path="/student/reservations" element={<Reservations />} />
        <Route path="/student/profile" element={<Profile />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/books" element={<ManageBooks />} />
        <Route path="/admin/borrow" element={<AdminPlaceholder title="Borrow Management" />} />
        <Route path="/admin/return" element={<ReturnBooks />} />
        <Route path="/admin/reservations" element={<Reservations />} />
        <Route path="/admin/students" element={<ManageStudents />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/admin/borrow-list" element={<BorrowList />} />
        <Route path="/student/manage-borrow" element={<ManageBorrowBooks />} />
<Route path="/admin/manage-borrow" element={<ManageBorrowBooks />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;