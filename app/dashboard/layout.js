import { RequireAuth } from "./require-auth";

export default function DashboardLayout({ children }) {
  return <RequireAuth>{children}</RequireAuth>;
}
