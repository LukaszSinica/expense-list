import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/themeProvider";
import Header from "@/components/header";

export const metadata: Metadata = {
  title: { default: "Expense tracker", template: "%s | Expense tracker" },
  description:
    "Record daily spending by category and see its history. The data stays in your browser.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 sm:px-6">
            <Header />
            <main className="flex flex-1 flex-col pb-10">{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
