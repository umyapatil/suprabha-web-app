import { useState } from "react";
import GoogleLogo from "../../assets/google.png";
import Suprabha from "../../assets/suprabha-logo.png";
import { Link, useNavigate } from "react-router-dom";

import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

import { auth } from "../../firebase";

export default function Login() {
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

  // ================= EMAIL LOGIN =================
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      return setError("Please fill all fields.");
    }

    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        formData.email,
        formData.password,
      );

      console.log("User logged in:", userCredential.user);
      // ❌ Removed navigate("/") — App.jsx will handle redirect
    } catch (err) {
      console.error(err);

      switch (err.code) {
        case "auth/user-not-found":
          setError("No account found with this email.");
          break;
        case "auth/wrong-password":
          setError("Incorrect password.");
          break;
        case "auth/invalid-email":
          setError("Invalid email address.");
          break;
        case "auth/too-many-requests":
          setError("Too many attempts. Try again later.");
          break;
        case "auth/network-request-failed":
          setError("Network error. Check your internet.");
          break;
        default:
          setError("Invalid credentials. Please try again.");
      }
    }

    setLoading(false);
  }

  // ================= GOOGLE LOGIN =================
  async function handleGoogleLogin() {
    setError("");
    setGoogleLoading(true);

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      console.log("Google user:", user);
      // ❌ Removed navigate("/") — App.jsx will handle redirect
    } catch (err) {
      console.error(err);

      switch (err.code) {
        case "auth/popup-closed-by-user":
          setError("Popup closed before completing sign in.");
          break;
        case "auth/network-request-failed":
          setError("Network error. Check your internet.");
          break;
        case "auth/cancelled-popup-request":
          setError("Multiple popup requests. Try again.");
          break;
        default:
          setError("Google sign-in failed. Try again.");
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
          Welcome back. Login to continue.
        </p>

        {/* Google Button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="w-full mt-5 flex items-center justify-center gap-2 border border-gray-300 rounded-md py-2 text-sm hover:bg-gray-50 transition disabled:opacity-60"
        >
          <img src={GoogleLogo} alt="Google" className="w-5 h-5" />
          {googleLoading ? "Signing in..." : "Continue with Google"}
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
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Don’t have an account?{" "}
          <Link to="/signup" className="font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
