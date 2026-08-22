"use client";

import { useEffect, useMemo } from "react";
import { Provider } from "react-redux";
import { readSession } from "../lib/session";
import { hydrateAuth } from "./features/authSlice";
import { makeStore } from "./store";

export default function ReduxProvider({ children }: { children: React.ReactNode }) {
  const store = useMemo(() => makeStore(), []);

  useEffect(() => {
    store.dispatch(hydrateAuth(readSession()));
  }, [store]);

  useEffect(() => {
    const handleStorage = () => {
      if (!readSession()) {
        store.dispatch(hydrateAuth(null));
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
