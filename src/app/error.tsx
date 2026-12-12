"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h2>Something went wrong</h2>
      <p>{error?.message || "Unexpected application error"}</p>
      <button
        onClick={() => reset()}
        style={{ padding: "8px 14px", cursor: "pointer" }}
      >
        Try again
      </button>
    </div>
  );
}
