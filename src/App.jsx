import "./App.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Signup from "./pages/Signup/Signup";
import CompleteProfile from "./pages/CompleteProfile/CompleteProfile";
import Profile from "./pages/Profile/Profile";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "./firebase";
import { doc, onSnapshot } from "firebase/firestore";

import Navbar from "./components/shared/Navbar";

/* ================= APP WRAPPER ================= */

function AppWrapper() {
  const location = useLocation();

  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState(null);
  const [profileComplete, setProfileComplete] = useState(null);

  useEffect(() => {
    let unsubscribeProfile = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);

      if (!u) {
        setProfileComplete(null);
        setAuthChecked(true);
        return;
      }

      // 🔥 REAL-TIME PROFILE LISTENER
      const userRef = doc(db, "users", u.uid);

      unsubscribeProfile = onSnapshot(
        userRef,
        (snap) => {
          const complete =
            snap.exists() && snap.data()?.profileComplete === true;

          setProfileComplete(complete);
          setAuthChecked(true);
        },
        (err) => {
          console.error("Profile listener failed:", err);
          setAuthChecked(true);
        },
      );
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  /* ================= FULL SCREEN LOADER ================= */

  if (!authChecked) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-gray-50 z-50">
        <div className="flex flex-col items-center gap-3 text-gray-600">
          <div className="w-7 h-7 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  const path = location.pathname;
  const authPages = ["/login", "/signup"];
  const onboardingPage = "/complete-profile";

  /* ================= ROUTE GUARDS ================= */

  // NOT LOGGED IN
  if (!user && !authPages.includes(path)) {
    return <Navigate to="/login" replace />;
  }

  // LOGGED IN BUT PROFILE INCOMPLETE
  if (user && profileComplete === false && path !== onboardingPage) {
    return <Navigate to="/complete-profile" replace />;
  }

  // LOGGED IN + PROFILE COMPLETE
  if (
    user &&
    profileComplete === true &&
    [...authPages, onboardingPage].includes(path)
  ) {
    return <Navigate to="/" replace />;
  }

  /* ================= APP CONTENT ================= */

  return (
    <>
      {/* Hide Navbar on auth pages */}
      {!authPages.includes(path) && <Navbar />}

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/complete-profile" element={<CompleteProfile />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </>
  );
}

/* ================= ROOT APP ================= */

function App() {
  return (
    <Router>
      <AppWrapper />
    </Router>
  );
}

export default App;
