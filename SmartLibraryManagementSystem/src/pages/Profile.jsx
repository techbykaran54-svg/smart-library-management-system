import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const PROFILE_IMAGE_URL =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4AwVda6g2woifCIhhn_VcRIXwJsC6qPnKzqF1bICbxw&s=10";

function Profile() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) {
      navigate("/login");
      return;
    }
    setUser(JSON.parse(savedUser));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <p className="text-xl font-semibold text-slate-700">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-blue-950 mb-8">
          My Profile
        </h1>

        {/* 2 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 1: Profile Photo & Quick Summary */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-8 flex flex-col items-center text-center justify-center space-y-4">
            <img
              src={PROFILE_IMAGE_URL}
              alt={user.name || "User Profile"}
              onError={(e) => {
                e.currentTarget.src =
                  "https://ui-avatars.com/api/?name=" +
                  encodeURIComponent(user.name || "User") +
                  "&size=200&background=1e3a8a&color=ffffff";
              }}
              className="w-36 h-36 rounded-full object-cover border-4 border-blue-900 shadow"
            />

            <div className="space-y-1">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                {user.name}
              </h2>
              <p className="text-lg text-slate-600 break-all">{user.email}</p>
            </div>

            <span className="inline-block px-4 py-1.5 rounded-full bg-blue-100 text-blue-900 text-base font-bold tracking-wide">
              {user.role || "STUDENT"}
            </span>
          </div>

          {/* Card 2: Account Details & Actions */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <h2 className="text-2xl font-bold text-blue-950 border-b border-slate-200 pb-3">
                Account Details
              </h2>

              <div className="space-y-4 text-lg">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                    Full Name
                  </p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">
                    {user.name}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                    Email Address
                  </p>
                  <p className="text-xl font-semibold text-slate-800 mt-0.5 break-all">
                    {user.email}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                    Role
                  </p>
                  <p className="text-xl font-bold text-blue-800 mt-0.5">
                    {user.role}
                  </p>
                </div>

                {user.id && (
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                      User ID
                    </p>
                    <p className="text-xl font-semibold text-slate-800 mt-0.5">
                      #{user.id}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full bg-red-600 hover:bg-red-500 text-white text-lg font-bold py-3 px-5 rounded-xl transition cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;