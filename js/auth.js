import { auth } from "./firebase.js";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const provider = new GoogleAuthProvider();

/* Improve provider behavior */
provider.setCustomParameters({
  prompt: "select_account"
});

let isLoggingIn = false;

export async function login() {
  if (isLoggingIn) return;
  isLoggingIn = true;

  try {
    const res = await signInWithPopup(auth, provider);
    console.log("LOGIN SUCCESS", res.user);
    return res;
  } catch (err) {
    console.error("AUTH ERROR:", err);

    if (err.code === "auth/popup-blocked") {
      alert("Popup blocked. Please allow popups.");
    } else if (err.code === "auth/network-request-failed") {
      alert("Network error. Check your connection.");
    } else {
      alert("Login failed. Please try again.");
    }

    throw err;
  } finally {
    isLoggingIn = false;
  }
}

export async function logout() {
  try {
    await signOut(auth);
  } catch (err) {
    console.error("Logout failed:", err);
    alert("Logout failed");
  }
}

export function observeAuth(callback) {
  return onAuthStateChanged(
    auth,
    user => callback(user),
    error => {
      console.error("Auth state error:", error);
    }
  );
}
