import { useState } from "react";
import { auth, db } from "../../firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import PageContainer from "../../components/shared/PageContainer";

export default function CompleteProfile() {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const [form, setForm] = useState({
    name: "",
    dob: "",
    education: "",
    phone: "",
    city: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [msgType, setMsgType] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function validateForm() {
    let newErrors = {};

    if (!form.name.trim()) newErrors.name = "Name is required";
    else if (!/^[A-Za-z\s]+$/.test(form.name))
      newErrors.name = "Name should contain only letters";
    else if (form.name.length < 3)
      newErrors.name = "Name must be at least 3 characters";

    if (!form.phone) newErrors.phone = "Phone is required";
    else if (!/^[6-9]\d{9}$/.test(form.phone))
      newErrors.phone = "Enter valid 10-digit phone number";

    if (!form.dob) newErrors.dob = "Date of birth is required";
    else {
      const birthYear = new Date(form.dob).getFullYear();
      const age = new Date().getFullYear() - birthYear;
      if (age < 13) newErrors.dob = "You must be at least 13 years old";
    }

    if (!form.education.trim()) newErrors.education = "Education is required";
    else if (form.education.length < 2)
      newErrors.education = "Enter valid education";

    if (!form.city.trim()) newErrors.city = "City is required";
    else if (!/^[A-Za-z\s]+$/.test(form.city))
      newErrors.city = "City must contain only letters";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);

    if (!user) {
      setMsgType("error");
      setMessage("You must be logged in.");
      return;
    }

    if (!validateForm()) {
      setMsgType("error");
      return;
    }

    setLoading(true);

    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          ...form,
          email: user.email,
          profileComplete: true,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      setMsgType("success");
      setMessage("Profile saved successfully 🎉");

      // ✅ Safe redirect AFTER Firestore write completes
      navigate("/", { replace: true });
    } catch (err) {
      console.error(err);
      setMsgType("error");
      setMessage("Failed to save profile.");
    }

    setLoading(false);
  }

  return (
    <PageContainer>
      <div className="h-full flex items-center justify-center">
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-lg shadow w-96 space-y-2"
        >
          {message && (
            <div
              className={`p-2 rounded text-sm text-center font-medium ${
                msgType === "error"
                  ? "bg-red-100 text-red-700 border border-red-300"
                  : "bg-green-100 text-green-700 border border-green-300"
              }`}
            >
              {message}
            </div>
          )}

          <h2 className="text-xl font-semibold text-center">
            Complete Your Profile
          </h2>

          <input
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            className={`border p-2 w-full rounded ${
              errors.name ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}

          <input
            type="date"
            name="dob"
            value={form.dob}
            onChange={handleChange}
            className={`border p-2 w-full rounded ${
              errors.dob ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.dob && <p className="text-red-500 text-sm">{errors.dob}</p>}

          <input
            name="education"
            placeholder="Education"
            value={form.education}
            onChange={handleChange}
            className={`border p-2 w-full rounded ${
              errors.education ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.education && (
            <p className="text-red-500 text-sm">{errors.education}</p>
          )}

          <input
            name="phone"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
            className={`border p-2 w-full rounded ${
              errors.phone ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.phone && (
            <p className="text-red-500 text-sm">{errors.phone}</p>
          )}

          <input
            value={user?.email || ""}
            readOnly
            className="border p-2 w-full rounded bg-gray-100"
          />

          <input
            name="city"
            placeholder="City"
            value={form.city}
            onChange={handleChange}
            className={`border p-2 w-full rounded ${
              errors.city ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.city && <p className="text-red-500 text-sm">{errors.city}</p>}

          <button
            disabled={loading}
            className="bg-orange-600 hover:bg-orange-700 text-white w-full py-2 rounded mt-2"
          >
            {loading ? "Saving..." : "Save & Continue"}
          </button>
        </form>
      </div>
    </PageContainer>
  );
}
