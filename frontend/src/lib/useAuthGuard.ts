"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getToken } from "./auth";

export const useAuthGuard = () => {
  const router = useRouter();

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
    }
  }, [router]);
};
