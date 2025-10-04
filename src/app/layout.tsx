import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { CursorBubbleAnimation } from '@/components/CursorBubbleAnimation';
import { InstallAppButton } from '@/components/install-app-button';

export const metadata: Metadata = {
  title: 'Gift Inn',
  description: 'Find your perfect guesthouse stay.',
  icons: {
    icon: 'https://i.ibb.co/nNNK7cq4/older-removebg-preview.png',
    shortcut: 'https://i.ibb.co/nNNK7cq4/older-removebg-preview.png',
    apple: 'https://i.ibb.co/nNNK7cq4/older-removebg-preview.png',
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
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@200..800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen bg-background flex flex-col">
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <CursorBubbleAnimation />
            <InstallAppButton />
            {children}
            <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
