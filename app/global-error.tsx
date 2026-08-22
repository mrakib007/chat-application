"use client";

import AppError from "./error";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#07111f]">
        <AppError error={error} reset={reset} />
      </body>
    </html>
  );
}
