import "./globals.css";
import { ToastProvider } from "./components/UI/ToastProvider";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-bg text-slate-900 dark:bg-bg-dark dark:text-slate-100 transition-colors">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}