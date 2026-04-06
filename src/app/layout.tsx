import type { Metadata } from "next";
import "./globals.css";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SiteNav } from "@/components/ui/SiteNav";

export const metadata: Metadata = {
  title: "REM — How sleep loss changes your brain",
  description:
    "An interactive data story exploring how sleep deprivation affects attention, memory, mood, and brain function. With a personalized simulation.",
  keywords: ["sleep deprivation", "brain", "cognition", "neuroscience", "REM sleep", "data visualization"],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "REM",
    description: "An interactive data story about sleep and the brain.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#faf6ef" />
      </head>
      <body className="min-h-screen bg-nb-cream text-nb-brown antialiased font-body">
        <ProgressBar />
        <SiteNav />
        {children}
      </body>
    </html>
  );
}
