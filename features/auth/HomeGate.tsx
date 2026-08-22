"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAppSelector } from "../../redux/hooks";
import LandingPage from "../marketing/LandingPage";
import AuthLoadingScreen from "./AuthLoadingScreen";

export default function HomeGate() {
  const router = useRouter();
  const { isAuthenticated, isHydrated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isHydrated && isAuthenticated) {
      router.replace("/chat");
    }
  }, [isAuthenticated, isHydrated, router]);

  if (!isHydrated || isAuthenticated) {
    return <AuthLoadingScreen />;
  }

  return <LandingPage />;
}
