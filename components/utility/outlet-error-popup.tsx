"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface DeliveryErrorPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onViewOutlet: () => void;
}

export default function DeliveryErrorPopup({
  isOpen,
  onClose,
  onViewOutlet,
}: DeliveryErrorPopupProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) return; }}>
      <DialogContent
        className="sm:max-w-125 bg-card border border-border/60 p-6 sm:p-10 rounded-3xl shadow-2xl flex flex-col items-center text-center max-h-[90dvh] overflow-y-auto"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Delivery Unavailable</DialogTitle>
        </DialogHeader>
        <h2 className="text-3xl sm:text-4xl font-bold text-cyellow font-black mb-4 sm:mb-6 tracking-wide">
          Opps!
        </h2>

        <p className="text-gray-800 dark:text-gray-200 text-sm sm:text-base leading-relaxed mb-6 sm:mb-8 px-2 sm:px-4">
          We are sorry that we are unable to deliver the order to your address.
          You are welcome to visit our restaurant if you wish. Thank you.
        </p>
        <Button
          onClick={onViewOutlet}
          className="px-6 sm:px-8 h-10 sm:h-12 text-white font-semibold text-base sm:text-lg bg-cyellow hover:bg-cyellow/90 text-cblack font-black uppercase tracking-wider rounded-full shadow-pizza transition-all"
        >
          View Outlet
        </Button>
      </DialogContent>
    </Dialog>
  );
}
