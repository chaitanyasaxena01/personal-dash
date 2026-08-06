import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { StoreHydration } from "@/components/providers/store-hydration";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PersonalDash — Expense Tracker",
    template: "%s · PersonalDash",
  },
  description:
    "A polished personal finance dashboard with interactive charts, budgets, filters, and CSV export. Built with Next.js, TypeScript, and Recharts.",
  keywords: [
    "expense tracker",
    "personal finance",
    "budget",
    "dashboard",
    "Next.js",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <StoreHydration>
            <AppShell>{children}</AppShell>
          </StoreHydration>
        </ThemeProvider>
      </body>
    </html>
  );
}
