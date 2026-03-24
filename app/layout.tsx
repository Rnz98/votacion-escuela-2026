import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Votación - Ruleta de Selección",
  description: "Sistema de votación con ruleta para seleccionar cargos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
