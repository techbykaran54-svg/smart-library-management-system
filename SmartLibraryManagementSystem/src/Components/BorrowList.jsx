import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config/api";

export default function BorrowList() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/borrow`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Data load nahi ho paya");
        }
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.content || [];
        setRecords(list);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading records...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      <h2>Borrow Records</h2>
      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>ID</th>
            <th>Student Name</th>
            <th>Student ID</th>
            <th>Book Title</th>
            <th>Issue Date</th>
            <th>Due Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((rec) => (
            <tr key={rec.id}>
              <td>{rec.id}</td>
              <td>{rec.studentName}</td>
              <td>{rec.studentId}</td>
              <td>{rec.bookTitle}</td>
              <td>{rec.issueDate}</td>
              <td>{rec.dueDate}</td>
              <td>{rec.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}