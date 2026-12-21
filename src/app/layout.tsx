import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";


export const metadata: Metadata = {
  title: "NairaLenz · See where your naira really went",
  description:
    "Upload a Nigerian bank statement. We clean up every line, ask about the ones we can't read, and show you the full picture. Demo with sample data.",
  icons: { icon: "/logo.svg" },
};

// Applies the saved theme before paint, so there's no flash.
const themeScript = `try{var t=localStorage.getItem('nlz-theme');if(t==='dark')document.documentElement.dataset.theme='dark'}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
