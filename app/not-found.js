import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: "32rem" }}>
        <p style={{ opacity: 0.7, marginBottom: "0.75rem" }}>404</p>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>
          Page not found
        </h1>
        <p style={{ opacity: 0.8, marginBottom: "1.5rem" }}>
          The page you requested does not exist.
        </p>
        <Link href="/" className="primary-cta">
          Back to home
        </Link>
      </div>
    </main>
  );
}
