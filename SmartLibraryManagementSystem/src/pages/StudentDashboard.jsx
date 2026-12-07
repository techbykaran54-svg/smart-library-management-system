import Sidebar from "../components/Sidebar";

function StudentDashboard() {
  const stats = [
    { label: "Borrowed Books", value: 2 },
    { label: "Reserved Books", value: 1 },
    { label: "Due Soon", value: 1 },
    { label: "Overdue Books", value: 0 },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar role="student" />

      <main className="flex-1 p-6">
        <h1 className="text-2xl font-bold text-blue-950 mb-6">
          Student Dashboard
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {stats.map((item) => (
            <div
              key={item.label}
              className="bg-white p-5 rounded-lg shadow border border-gray-200"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="text-2xl font-bold text-blue-950 mt-2">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-white p-5 rounded-lg shadow border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Active Borrowings &amp; Due Dates
          </h2>
          <p className="text-sm text-gray-600">
            Borrowed books and return due dates will appear here.
          </p>
        </div>
      </main>
    </div>
  );
}

export default StudentDashboard;