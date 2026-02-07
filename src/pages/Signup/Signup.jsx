import { useState } from "react";
import GoogleLogo from "../../assets/google.png";
import Suprabha from "../../assets/suprabha-logo.png";
import { Link, useNavigate } from "react-router-dom";

import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";

export default function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const provider = new GoogleAuthProvider();

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // ================= EMAIL SIGNUP =================
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      return setError("Please fill all fields.");
    }

    setLoading(true);

    try {
      const res = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password,
      );

      const user = res.user;

      // Create user doc
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        createdAt: serverTimestamp(),
        profileComplete: false,
      });

      console.log("User created:", user.uid);

      navigate("/complete-profile");
    } catch (err) {
      console.error(err);

      switch (err.code) {
        case "auth/email-already-in-use":
          setError("Email already registered.");
          break;
        case "auth/invalid-email":
          setError("Invalid email address.");
          break;
        case "auth/weak-password":
          setError("Password should be at least 6 characters.");
          break;
        case "auth/network-request-failed":
          setError("Network error. Check your internet.");
          break;
        default:
          setError("Signup failed. Try again.");
      }
    }

    setLoading(false);
  }

  // ================= GOOGLE SIGNUP =================
  async function handleGoogleSignup() {
    setError("");
    setGoogleLoading(true);

    try {
      const res = await signInWithPopup(auth, provider);
      const user = res.user;

      // Create doc only if new user
      if (res._tokenResponse?.isNewUser) {
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          email: user.email,
          photoURL: user.photoURL || "",
          createdAt: serverTimestamp(),
          profileComplete: false,
        });
      }

      navigate("/complete-profile");
    } catch (err) {
      console.error(err);

      switch (err.code) {
        case "auth/popup-closed-by-user":
          setError("Popup closed before completing sign in.");
          break;
        case "auth/network-request-failed":
          setError("Network error. Check your internet.");
          break;
        default:
          setError("Google signup failed.");
      }
    }

    setGoogleLoading(false);
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#f8f9fa] px-2">
      <div className="w-full max-w-sm bg-white border border-gray-200 rounded-lg shadow-md p-6">
        {/* Logo */}
        <div className="w-24 mx-auto my-4">
          <img
            src={Suprabha}
            alt="Logo"
            className="w-full h-full object-contain"
          />
        </div>

        <p className="text-center text-sm text-gray-500 px-6">
          Create your account to continue.
        </p>

        {/* Google Button */}
        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={googleLoading}
          className="w-full mt-5 flex items-center justify-center gap-2 border border-gray-300 rounded-md py-2 text-sm hover:bg-gray-50 transition disabled:opacity-60"
        >
          <img src={GoogleLogo} alt="Google" className="w-5 h-5" />
          {googleLoading ? "Signing up..." : "Continue with Google"}
        </button>

        {/* Divider */}
        <div className="relative my-5 text-center text-sm">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <span className="relative bg-white px-2 text-gray-400">OR</span>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-md">
            {error}
          </div>
        )}

        {/* Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Email */}
          <div className="relative">
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email"
              className="peer w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:border-[#C75B12] focus:outline-none focus:ring-1 focus:ring-[#C75B12] placeholder:text-transparent"
            />
            <label className="absolute left-3 -top-2 text-xs text-gray-500 bg-white px-1">
              Email
            </label>
          </div>

          {/* Password */}
          <div className="relative">
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              className="peer w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:border-[#C75B12] focus:outline-none focus:ring-1 focus:ring-[#C75B12] placeholder:text-transparent"
            />
            <label className="absolute left-3 -top-2 text-xs text-gray-500 bg-white px-1">
              Password
            </label>
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#C75B12] text-white text-sm py-2 rounded-md hover:bg-[#D96A1F] transition disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
