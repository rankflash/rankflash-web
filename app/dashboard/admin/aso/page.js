import { redirect } from "next/navigation";

export default function AdminASORedirectPage({ searchParams }) {
  const q = new URLSearchParams(searchParams).toString();
  redirect("/dashboard/aso" + (q ? "?" + q : ""));
}
