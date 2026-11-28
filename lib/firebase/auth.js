import {
  initializeAuth,
  GoogleAuthProvider,
  browserLocalPersistence,
  indexedDBLocalPersistence
} from "firebase/auth";
import { app } from "./app";

// No popup resolver here. With one, Firebase loads Google's gapi script and the auth iframe
// on mobile and Safari before it reports the signed-in user, on every page. Popup sign-in
// passes popupResolver() from ./popupAuth instead. IndexedDB is preferred, localStorage is
// the fallback (Safari private mode).
export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence]
});
export const googleProvider = new GoogleAuthProvider();
