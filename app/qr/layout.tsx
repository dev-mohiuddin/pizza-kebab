import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Special Offer | QR Code Order",
  description: "Scan QR code to view special offers and place your order instantly.",
};

export default function QrLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[100] bg-background overflow-y-auto">
      {children}
    </div>
  );
}
