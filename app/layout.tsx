import type { Metadata } from "next";
import "./globals.css";
import { Inter } from 'next/font/google';
import NotistackProvider from "@/src/notistack/notistackProvider";
import { AuthProvider } from "@/src/hooks/useAuth";

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'DNC Group - Explorez le monde avec nous',
  description: 'Agence de voyage moderne - Planifiez, réservez, partez. Plus de 120 destinations, 98% de satisfaction client.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body
        className={`${inter.className} antialiased`}
      >
        <AuthProvider>
          <NotistackProvider>
            {children}
          </NotistackProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
