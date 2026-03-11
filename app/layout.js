import "./globals.css";
import { Providers } from "./providers";

export const metadata = {
  title: "RankFlash AI",
  description:
    "RankFlash AI is an ASO command center for keyword tracking, metadata generation, and app growth workflows.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
