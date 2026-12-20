import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WanGP Studio — AI Video Generator",
  description: "The best open-source generative AI tool for video, image, and audio creation. Powered by WanGP.",
  keywords: "AI video generation, WanGP, Wan2GP, AI image generation, text to video, generative AI",
  openGraph: {
    title: "WanGP Studio",
    description: "Generate stunning AI videos, images and audio with WanGP",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
