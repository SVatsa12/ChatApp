// app/layout.jsx
import "@/styles/globals.css";

export const metadata = {
  title: "Realtime Chat",
  description: "A clean realtime chat UI",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-neutral-900 text-neutral-100 antialiased">
        <div className="min-h-screen flex items-start justify-center py-12 px-4">
          <div className="w-full max-w-3xl">{children}</div>
        </div>
      </body>
    </html>
  );
}
