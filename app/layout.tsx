import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "FlipSwitch",
  description: "Feature Flags MVP",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="header">
          <div className="brand">⚡ FlipSwitch</div>
          <nav className="nav">
            <Link href="/dashboard/flags">Flags</Link>
            <Link href="/dashboard/logs">Audit Logs</Link>
          </nav>
        </header>
        <main className="container">{children}</main>
        <footer className="footer">FlipSwitch • MVP for interview</footer>
      </body>
    </html>
  );
}
