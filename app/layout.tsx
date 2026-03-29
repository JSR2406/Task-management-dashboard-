import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "@/components/ui/toaster"
import "./globals.css"
import { ErrorReporter, ReactErrorBoundary } from "@/components/error-reporter"

export const metadata: Metadata = {
  title: "Task Management Dashboard",
  description: "Interactive dashboard for tracking tasks, progress, and team workload",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <ReactErrorBoundary>{children}</ReactErrorBoundary>
        <Toaster />
        <Analytics />
        <ErrorReporter />
      </body>
    </html>
  )
}
