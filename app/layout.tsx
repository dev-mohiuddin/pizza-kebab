import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { ThemeProvider } from "@/providers/theme-provider";
import ReduxProvider from "@/providers/redux-provider";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Toaster } from "@/components/ui/sonner";
import { GlobalPopups } from "@/components/utility/global-popups";
import { SettingsInitializer } from "@/components/utility/settings-initializer";
import { SettingsHydrator } from "@/components/utility/settings-hydrator";
import { StripExtensionAttrs } from "@/components/utility/strip-extension-attrs";
import { CartAnimationProvider } from "@/providers/cart-animation-provider";
import { fetchAllSettings } from "@/lib/api/server-settings";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const favIcon = await fetchAllSettings().then((c) => c?.setting?.fav_icon).catch(() => undefined);
  return {
    title: "Authentic Wood-Fired Pizza & Sizzling Kebabs | Online Ordering",
    description:
      "Order delicious artisan pizzas and flame-grilled kebabs online. Fresh ingredients, authentic spices, and fast doorstep delivery.",
    ...(favIcon ? { icons: { icon: favIcon, shortcut: favIcon, apple: favIcon } } : {}),
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <StripExtensionAttrs />
        <Toaster position="top-right" />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <SettingsInitializer>
            <ReduxProvider>
              <CartAnimationProvider>
                <SettingsHydrator />
                <div className="flex flex-col min-h-screen">
                  <Navbar />
                  <main className="grow">{children}</main>
                  <Footer />
                  <GlobalPopups />
                </div>
              </CartAnimationProvider>
            </ReduxProvider>
          </SettingsInitializer>
        </ThemeProvider>
      </body>
    </html>
  );
}
