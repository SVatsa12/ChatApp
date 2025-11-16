import "./globals.css";

export const metadata = { title: "Realtime Chat" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <body suppressHydrationWarning className="h-full m-0 p-0 overflow-hidden">
        {children}
      </body>
    </html>
  );
}
