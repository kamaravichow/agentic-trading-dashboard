"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const API_BASE = "http://localhost:8000";

export default function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const requestToken = searchParams.get("request_token");
    if (requestToken) {
      handleLogin(requestToken);
    } else {
      setError("No request token found in URL.");
    }
  }, [searchParams]);

  const handleLogin = async (token: string) => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_token: token }),
      });
      if (res.ok) {
        router.push("/");
      } else {
        const data = await res.json();
        setError(data.detail || "Login failed");
      }
    } catch (e) {
      setError("Failed to connect to backend");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">
            {error ? "Authentication Error" : "Connecting to Kite..."}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {error ? (
            <div className="text-red-500 text-center">{error}</div>
          ) : (
            <>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <p className="text-slate-500 text-sm">Finishing up your session securely...</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
