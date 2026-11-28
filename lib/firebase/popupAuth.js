import { browserPopupRedirectResolver } from "firebase/auth";
import { auth } from "./auth";

let PopupResolver = null;

// signInWithPopup builds its resolver from the class it is given. This class hands back one
// shared instance, so the iframe loaded by preparePopupSignIn() is the one the click uses.
// Created on first use: the server build exports no resolver class to extend.
export function popupResolver() {
  if (!PopupResolver) {
    let shared = null;
    PopupResolver = class extends browserPopupRedirectResolver {
      constructor() {
        if (shared) return shared;
        super();
        shared = this;
      }
    };
  }
  return PopupResolver;
}

// Load the auth iframe before the click. signInWithPopup loads it first and only then opens
// the window, and Safari and mobile browsers block a window that opens after a slow load.
export function preparePopupSignIn() {
  const Resolver = popupResolver();
  Promise.resolve()
    .then(() => new Resolver()._initialize(auth))
    .catch(() => {});
}

export { browserPopupRedirectResolver };
