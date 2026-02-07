import { useEffect, useState } from "react";
import { auth, db } from "../../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import PageContainer from "../../components/shared/PageContainer";

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [userDoc, setUserDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false); // 🔥 saving state

  const [form, setForm] = useState({
    name: "",
    dob: "",
    education: "",
    phone: "",
    city: "",
  });

  // ================= LOAD USER =================
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        navigate("/login");
        return;
      }

      setUser(currentUser);

      const ref = doc(db, "users", currentUser.uid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data();
        setUserDoc(data);

        setForm({
          name: data.name || "",
          dob: data.dob?.toDate
            ? data.dob.toDate().toISOString().split("T")[0]
            : data.dob || "",
          education: data.education || "",
          phone: data.phone || "",
          city: data.city || "",
        });
      }

      setLoading(false);
    });

    return () => unsub();
  }, [navigate]);

  // ================= SAVE =================
  async function handleSave() {
    setSaving(true);

    try {
      const ref = doc(db, "users", user.uid);

      await updateDoc(ref, {
        name: form.name,
        dob: form.dob,
        education: form.education,
        phone: form.phone,
        city: form.city,
      });

      setUserDoc({ ...userDoc, ...form });
      setShowEdit(false);
    } catch (err) {
      console.error("Update failed:", err);
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <PageContainer>
        <div className="h-full grid place-items-center">Loading profile...</div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="bg-[#f8f9fa]">
        <div className="max-w-5xl mx-auto px-6 py-10">
          {/* ===== TOP PROFILE ===== */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <img
              src={
                user.photoURL ||
                "https://cdn-icons-png.flaticon.com/512/149/149071.png"
              }
              alt="Profile"
              className="w-28 h-28 rounded-full border object-cover"
            />

            <div>
              <h2 className="text-xl font-semibold">
                {userDoc?.name || "User"}
              </h2>
              <p className="text-sm text-gray-500">{user.email}</p>
              <p className="text-xs text-gray-400 break-all">UID: {user.uid}</p>
            </div>
          </div>

          {/* ===== PERSONAL DETAILS ===== */}
          <div className="mt-6 bg-white border rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-md font-semibold">Personal Details</h3>

              <button
                onClick={() => setShowEdit(true)}
                className="text-sm border px-3 py-1 rounded hover:bg-gray-100"
              >
                Edit
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <Detail label="Name" value={userDoc?.name} />
              <Detail
                label="Date of Birth"
                value={
                  userDoc?.dob?.toDate
                    ? userDoc.dob.toDate().toLocaleDateString()
                    : userDoc?.dob
                }
              />
              <Detail label="Education" value={userDoc?.education} />
              <Detail label="Phone Number" value={userDoc?.phone} />
              <Detail label="Email" value={user.email} />
              <Detail label="City" value={userDoc?.city} />
            </div>
          </div>
        </div>

        {/* ================= MODAL ================= */}
        {showEdit && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-2">
            <div className="w-full max-w-sm bg-white border border-gray-200 rounded-lg shadow-md p-6">
              <h2 className="text-center text-lg font-semibold text-gray-800 mb-1">
                Edit Personal Details
              </h2>
              <p className="text-center text-sm text-gray-500 mb-5">
                Update your personal information
              </p>

              <div className="space-y-4">
                <Input
                  label="Name"
                  value={form.name}
                  onChange={(v) => setForm({ ...form, name: v })}
                />

                <Input
                  type="date"
                  label="Date of Birth"
                  value={form.dob}
                  onChange={(v) => setForm({ ...form, dob: v })}
                />

                <Input
                  label="Education"
                  value={form.education}
                  onChange={(v) => setForm({ ...form, education: v })}
                />

                <Input
                  label="Phone Number"
                  value={form.phone}
                  onChange={(v) => setForm({ ...form, phone: v })}
                />

                <Input
                  label="City"
                  value={form.city}
                  onChange={(v) => setForm({ ...form, city: v })}
                />
              </div>

              <div className="flex gap-2 mt-6">
                <button
                  onClick={() => setShowEdit(false)}
                  disabled={saving}
                  className="w-full border border-gray-300 rounded-md py-2 text-sm hover:bg-gray-50 transition disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full bg-[#C75B12] text-white text-sm py-2 rounded-md hover:bg-[#D96A1F] transition disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageContainer>
  );
}

/* ===== SMALL COMPONENTS ===== */

function Detail({ label, value }) {
  return (
    <div className="border rounded-md p-4">
      <p className="text-gray-500">{label}</p>
      <p className="font-medium">{value || "—"}</p>
    </div>
  );
}

function Input({ label, value, onChange, type = "text" }) {
  return (
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        className="peer w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:border-[#C75B12] focus:outline-none focus:ring-1 focus:ring-[#C75B12] placeholder:text-transparent"
      />
      <label className="absolute left-3 -top-2 text-xs text-gray-500 bg-white px-1">
        {label}
      </label>
    </div>
  );
}
