"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

/**
 * Drop-in replacement for `react-firebase-hooks/auth`'s `useAuthState(auth)`,
 * compatible with React 18 and React 19 without unmaintained peer dependencies.
 */
export function useAuthState(auth) {
  const [state, setState] = useState(() => {
    const initial = auth?.currentUser;
    return {
      user: initial,
      loading: initial === undefined || initial === null,
      error: undefined,
    };
  });

  useEffect(() => {
    if (!auth) {
      setState({ user: undefined, loading: false, error: undefined });
      return undefined;
    }

    return onAuthStateChanged(
      auth,
      (user) => setState({ user, loading: false, error: undefined }),
      (error) => setState({ user: undefined, loading: false, error })
    );
  }, [auth]);

  return [state.user, state.loading, state.error];
}
