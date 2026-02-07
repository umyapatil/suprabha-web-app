import { useState, useRef, useEffect } from "react";
import Suprabha from "../../assets/suprabha-logo-icon.png";
import { auth } from "../../firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const [open, setOpen] = useState(false); // desktop dropdown
  const [menuOpen, setMenuOpen] = useState(false); // mobile overlay
  const [user, setUser] = useState(auth.currentUser);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setOpen(false);
      setMenuOpen(false);
      navigate("/login");
    } catch (error) {
      console.error("Logout Error:", error.message);
    }
  };

  // Listen for auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Close desktop dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => navigate("/")}
            >
              <img src={Suprabha} alt="Suprabha" className="h-9 w-auto" />
              <span className="font-semibold text-lg text-gray-800 hidden sm:block">
                Suprabha Academy
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-6 text-gray-700 font-medium">
              <p
                onClick={() => navigate("/")}
                className="cursor-pointer hover:text-[#C75B12]"
              >
                Dashboard
              </p>

              <p
                onClick={() => alert("Coming soon!")}
                className="cursor-pointer hover:text-[#C75B12]"
              >
                My Courses
              </p>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-3">
              {/* Hamburger (Mobile Only) */}
              <button
                className="md:hidden p-2 rounded hover:bg-gray-100"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                ☰
              </button>

              {/* Desktop Profile Only */}
              <div className="relative hidden md:block" ref={dropdownRef}>
                <button
                  onClick={() => setOpen(!open)}
                  className="text-gray-700 hover:text-[#C75B12] rounded-full bg-gray-200 p-1"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-7 h-7"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 20c1.8-3.5 5-5 8-5s6.2 1.5 8 5"
                    />
                  </svg>
                </button>

                {open && (
                  <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-md py-2 text-sm">
                    <button
                      onClick={() => {
                        navigate("/profile");
                        setOpen(false);
                      }}
                      className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                    >
                      Profile
                    </button>

                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* MOBILE OVERLAY MENU */}
      {menuOpen && (
        <>
          {/* Background Overlay */}
          <div
            className="fixed inset-0 bg-black/30 z-40 md:hidden"
            onClick={() => setMenuOpen(false)}
          />

          {/* Floating Menu */}
          <div className="fixed top-16 left-0 w-full bg-white shadow-lg z-50 md:hidden animate-slideDown">
            <div className="flex flex-col gap-1 text-gray-700 font-medium p-3">
              <p
                onClick={() => {
                  navigate("/");
                  setMenuOpen(false);
                }}
                className="px-3 py-2 rounded hover:bg-gray-100"
              >
                Dashboard
              </p>

              <p
                onClick={() => {
                  alert("Coming soon!");
                  setMenuOpen(false);
                }}
                className="px-3 py-2 rounded hover:bg-gray-100"
              >
                My Courses
              </p>

              <hr className="my-1" />

              {user ? (
                <>
                  <p
                    onClick={() => {
                      navigate("/profile");
                      setMenuOpen(false);
                    }}
                    className="px-3 py-2 rounded hover:bg-gray-100"
                  >
                    Profile
                  </p>

                  <p
                    onClick={handleLogout}
                    className="px-3 py-2 rounded hover:bg-gray-100 text-red-600"
                  >
                    Logout
                  </p>
                </>
              ) : (
                <>
                  <p
                    onClick={() => {
                      navigate("/login");
                      setMenuOpen(false);
                    }}
                    className="px-3 py-2 rounded hover:bg-gray-100"
                  >
                    Login
                  </p>

                  <p
                    onClick={() => {
                      navigate("/signup");
                      setMenuOpen(false);
                    }}
                    className="px-3 py-2 rounded hover:bg-gray-100"
                  >
                    Sign up
                  </p>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
