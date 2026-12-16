"use client";
import { Button } from "@/components/ui/button";
import { v4 as uuidv4 } from "uuid";
import { useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ShoppingBag, Trash2, Plus, Minus, PenLine } from "lucide-react";
import Image from "next/image";
import { useRouter, useParams, usePathname, useSearchParams } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  removeItem,
  updateQuantity,
  clearCart,
  cleanInvalidCombos,
} from "@/redux/slices/cart-slice";
import { useMemo, useCallback, useState } from "react";
import CartItemDetailsDialog from "./cart-item-details-dialog";
import EditCartItemDialog from "./edit-cart-item-dialog";
import { useCartAnimation } from "@/providers/cart-animation-provider";
import { getOnlineDiscountQuote } from "@/lib/api/place-order";
import { cn, formatCurrency } from "@/lib/utils";

export function AddToCart({
  scrolled,
  alwaysSolid,
  isTarget = false,
}: {
  scrolled: boolean;
  alwaysSolid?: boolean;
  isTarget?: boolean;
}) {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isResMode, setIsResMode] = useState(false);
  const { items: cartItems } = useSelector((state: any) => state.cart);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedCartItem, setSelectedCartItem] = useState<any>(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { cartIconRef } = useCartAnimation();
  const [discountOffer, setDiscountOffer] = useState<any>(null);

  // Fetch discount offer details when cart opens
  useEffect(() => {
    if (isResMode) return;
    const fetchDiscountOffer = async () => {
      try {
        const res = await getOnlineDiscountQuote();
        if (res?.status === "success" && res?.data?.offer) {
          setDiscountOffer(res.data.offer);
        }
      } catch (error) {
        console.error("Error fetching online discount offer:", error);
      }
    };
    if (sheetOpen) {
      fetchDiscountOffer();
    }
  }, [isResMode, sheetOpen]);


  // Check reservation mode from sessionStorage
  useEffect(() => {
    const mode = sessionStorage.getItem("reservationMode");
    if (mode === "true") {
      setIsResMode(true);
    }
  }, []);

  // Update reservation mode based on pathname
  useEffect(() => {
    if (pathname?.startsWith("/reservation")) {
      setIsResMode(true);
      sessionStorage.setItem("reservationMode", "true");
    }
  }, [pathname]);

  useEffect(() => {
    if (cartItems?.length > 0) {
      dispatch(cleanInvalidCombos(cartItems));
    }
  }, [sheetOpen]);

  const filteredCartItems = useMemo(() => {
    if (!cartItems?.length) {
      return [];
    }

    if (isResMode) {
      return cartItems.filter((item: any) => item?.type === "reservation");
    }

    return cartItems.filter((item: any) => item?.type === "online-order");
  }, [cartItems, isResMode]);

  const totalPrice = useMemo(() => {
    return filteredCartItems.reduce((total: number, item: any) => {
      return total + (item.price * item.quantity || 0);
    }, 0);
  }, [filteredCartItems]);

  const activeDiscount = useMemo(() => {
    if (!discountOffer || isResMode || !totalPrice) return 0;
    const threshold = Number(discountOffer.spend_threshold || 0);
    if (totalPrice >= threshold) {
      if (discountOffer.discount_type === "percentage") {
        return totalPrice * (Number(discountOffer.discount_value || 0) / 100);
      } else {
        return Math.min(totalPrice, Number(discountOffer.discount_value || 0));
      }
    }
    return 0;
  }, [discountOffer, totalPrice, isResMode]);


  const handleQuantityChange = useCallback(
    (itemId: string, delta: number, currentQuantity: number) => {
      const newQuantity = currentQuantity + delta;
      if (newQuantity > 0 && newQuantity <= 10) {
        dispatch(updateQuantity({ id: itemId, quantity: newQuantity }));
      }
    },
    [dispatch],
  );

  // Handle item delete
  const handleDeleteItem = useCallback(
    (itemId: string, itemName: string) => {
      dispatch(removeItem(itemId));
      toast.error(`${itemName} removed from cart`, {
        icon: <Trash2 className="w-4 h-4 text-red-500" />,
      });
    },
    [dispatch],
  );

  const handleCheckout = useCallback(() => {
    let checkoutUrl = `/checkout?type=${isResMode ? "reservation" : "online-order"}`;
    
    const reservationId = searchParams.get('reservation_id');
    const key = searchParams.get('key');
    
    if (reservationId) checkoutUrl += `&reservation_id=${reservationId}`;
    if (key) checkoutUrl += `&key=${key}`;
    
    router.push(checkoutUrl);
    setSheetOpen(false);
  }, [router, isResMode, searchParams]);

  // Handle view details
  const handleViewDetails = useCallback((item: any) => {
    setSelectedCartItem(item);
    setDetailsOpen(true);
  }, []);

  // Handle edit item
  const handleEditItem = useCallback((item: any) => {
    setSelectedCartItem(item);
    setEditOpen(true);
  }, []);

  const handleClearCart = useCallback(() => {
    cartItems.forEach((item: any) => {
      let shouldRemove = false;

      if (isResMode) {
        shouldRemove = item?.type === "reservation";
      } else {
        shouldRemove = item?.type !== "reservation";
      }

      if (shouldRemove) {
        const identifier = item?.uuid || item?.id;
        if (identifier) {
          dispatch(removeItem(identifier));
        }
      }
    });
    setClearConfirmOpen(false);
    toast.error("Selected items cleared from cart");
  }, [dispatch, cartItems, isResMode]);
  //  Broadway lib/api/server-settings.ts

  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetTrigger asChild>
        <div
          ref={isTarget ? (cartIconRef as any) : null}
          className={`p-1.5 md:p-2 relative rounded-full cursor-pointer transition-colors bg-white/20 dark:bg-slate-800/60 ring-1 ring-white/10 ${
            scrolled || alwaysSolid
              ? "bg-gray-100! dark:bg-slate-800! ring-0"
              : ""
          }`}
        >
          <ShoppingBag
            className={`w-4 h-4 md:w-5 md:h-5 ${
              scrolled || alwaysSolid ? "text-foreground" : "text-white"
            }`}
          />
          <div>
            {filteredCartItems?.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] md:text-[10px] font-bold w-3.5 h-3.5 md:w-4 md:h-4 rounded-full flex items-center justify-center">
                {filteredCartItems.length}
              </span>
            )}
          </div>
        </div>
      </SheetTrigger>

      <SheetContent className="w-[95vw] sm:w-full sm:max-w-lg p-0 flex flex-col gap-0 bg-white dark:bg-slate-950 border-l border-border overflow-hidden">
        {/* Header - Fixed */}
        <SheetHeader className="shrink-0 px-6 py-4 flex flex-row items-center justify-between border-b border-border/50 bg-white dark:bg-slate-950">
          <SheetTitle className="text-xl font-semibold text-foreground">
            Your Order
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-6 py-6 bg-[#FDFDFD] dark:bg-slate-950/50">
            <div className="flex h-full relative flex-col gap-4 pr-4">
              <AnimatePresence initial={false} mode="popLayout">
                {filteredCartItems?.length > 0 ? (
                  filteredCartItems.map((ITM: any) => {
                    const item = { ...ITM, uuid: ITM.uuid || uuidv4() };
                    return (
                      <motion.div
                        key={item?.uuid}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 50, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="flex gap-2 p-3 rounded-lg bg-gray-50 dark:bg-input/30 border border-transparent hover:border-gray-200 dark:hover:border-slate-800 transition-colors"
                      >
                        <div className="flex flex-col justify-between py-1">
                          <button
                            onClick={() =>
                              handleDeleteItem(item?.uuid, item?.name)
                            }
                            className="text-red-500 cursor-pointer hover:text-red-600 transition-colors p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {!item?.combo_items && (
                            <button
                              onClick={() => handleEditItem(item)}
                              className="text-green-500 cursor-pointer hover:text-green-600 transition-colors p-1"
                            >
                              <PenLine className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        {/* Product Image */}
                        <div className="h-20 w-20 shrink-0 rounded-md overflow-hidden bg-white">
                          {item?.main_item?.file_manager_url ? (
                            <Image
                              src={item?.main_item?.file_manager_url}
                              alt={item?.name}
                              height={80}
                              width={80}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              priority={false}
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-secondary">
                              <span className="mt-2 text-sm text-center">
                                Image not available
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex min-h-20 justify-between items-start">
                            <div className="flex flex-col items-start h-full py-1 justify-between">
                              <div>
                                <h4 className="font-semibold text-sm text-foreground">
                                  {item?.name}
                                </h4>
                                <div className="text-[12px] text-muted-foreground">
                                  <p>
                                    Size:{" "}
                                    {item?.main_item?.selectedVariant?.name ||
                                      "Regular"}
                                  </p>
                                </div>
                              </div>
                              <div>
                                <span
                                  onClick={() => handleViewDetails(item)}
                                  className="hover:underline text-cyellow font-medium text-sm cursor-pointer"
                                >
                                  View Details
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end min-h-20 justify-between">
                              {/* Top Right: Price & Delete */}
                              <div className="flex items-start gap-1">
                                <span className="text-cyellow font-semibold text-sm">
                                  {formatCurrency(item?.price * item?.quantity)}
                                </span>
                              </div>
                              {/* Bottom Right: Quantity Controls */}
                              <div className="flex justify-end mt-2">
                                <div className="flex items-center gap-2">
                                  <Button
                                    onClick={() =>
                                      handleQuantityChange(
                                        item?.uuid,
                                        -1,
                                        item?.quantity,
                                      )
                                    }
                                    disabled={item?.quantity <= 1}
                                    size="icon"
                                    variant="secondary"
                                    className="h-6 w-6 cursor-pointer rounded bg-gray-300 dark:bg-slate-700 hover:bg-gray-400 text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </Button>
                                  <span className="w-4 text-center text-sm font-medium">
                                    {item?.quantity}
                                  </span>
                                  <Button
                                    onClick={() =>
                                      handleQuantityChange(
                                        item?.uuid,
                                        1,
                                        item?.quantity,
                                      )
                                    }
                                    disabled={item?.quantity >= 10}
                                    size="icon"
                                    variant="secondary"
                                    className="h-6 w-6 rounded cursor-pointer bg-gray-300 dark:bg-slate-700 hover:bg-gray-400 text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                ) : (
                  <motion.div
                    key="empty-cart"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full h-full flex flex-col items-center justify-center pt-20"
                  >
                    <div className="flex justify-center items-center flex-col">
                      <ShoppingBag className="w-12 h-12 text-muted-foreground mb-4" />
                      <h4 className="text-lg text-center font-semibold text-foreground">
                        Your cart is empty
                      </h4>
                      <p className="text-sm text-center text-muted-foreground">
                        Add items to your cart to see them here.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </ScrollArea>
        </div>

        {/* Footer - Fixed */}
        <SheetFooter className="shrink-0 px-6 py-6 bg-gray-50 dark:bg-slate-900/50 border-t border-border sm:justify-center flex-col gap-4">
          {discountOffer && !isResMode && filteredCartItems.length > 0 && (
            <div className="w-full bg-white dark:bg-slate-950 rounded-xl p-4 border border-border/60 shadow-sm space-y-2.5 mb-2">
              <div className="flex justify-between text-xs items-center">
                <span className="font-semibold text-foreground">
                  {totalPrice >= Number(discountOffer.spend_threshold) ? (
                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 animate-pulse">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                      🎉 {discountOffer.name} Applied!
                    </span>
                  ) : (
                    <span className="text-muted-foreground">
                      Add <span className="font-bold text-cyellow">{formatCurrency(Number(discountOffer.spend_threshold) - totalPrice)}</span> more to get <span className="font-bold text-foreground">{discountOffer.name}</span>
                    </span>
                  )}
                </span>
                <span className="text-xs font-bold text-muted-foreground">
                  {Math.min(100, Math.round((totalPrice / Number(discountOffer.spend_threshold)) * 100))}%
                </span>
              </div>
              
              <div className="w-full h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                <div 
                  className={cn(
                    "h-full transition-all duration-700 ease-out rounded-full",
                    totalPrice >= Number(discountOffer.spend_threshold) 
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500" 
                      : "bg-gradient-to-r from-cyellow to-amber-500"
                  )}
                  style={{ width: `${Math.min(100, (totalPrice / Number(discountOffer.spend_threshold)) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {activeDiscount > 0 && (
            <div className="w-full space-y-1.5 mb-1.5">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium">{formatCurrency(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                <span>Auto Discount ({discountOffer?.name})</span>
                <span>- {formatCurrency(activeDiscount)}</span>
              </div>
            </div>
          )}

          <div className="w-full flex justify-between items-center mb-1">
            <span className="text-base font-semibold text-foreground">
              Total
            </span>
            <span className="text-lg font-bold text-foreground">
              {formatCurrency(totalPrice - activeDiscount)}
            </span>
          </div>
          <p className="w-full text-center text-xs text-muted-foreground pb-1">
            Pickup / Delivery options & service charges applied at checkout
          </p>
          {/* <Link href="/checkout" className="w-full cursor-pointer"> */}
          <Button
            disabled={filteredCartItems.length === 0}
            onClick={handleCheckout}
            className="w-full h-12 bg-cyellow hover:bg-[#a6764b] text-white font-medium text-base rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Proceed to Checkout
          </Button>
          {/* </Link> */}
          {filteredCartItems?.length > 0 && (
            <Button
              onClick={() => setClearConfirmOpen(true)}
              variant="outline"
              className="w-full h-10 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-950/20 font-medium"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear Cart
            </Button>
          )}
        </SheetFooter>
      </SheetContent>

      {/* Cart Item Details Dialog */}
      {selectedCartItem && (
        <>
          <CartItemDetailsDialog
            cartItem={selectedCartItem}
            open={detailsOpen}
            onOpenChange={setDetailsOpen}
          />
          <EditCartItemDialog
            cartItem={selectedCartItem}
            open={editOpen}
            onOpenChange={setEditOpen}
          />
        </>
      )}

      {/* Clear Cart Confirmation Dialog */}
      <Dialog open={clearConfirmOpen} onOpenChange={setClearConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear Cart?</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove the visible items from your cart?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setClearConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleClearCart}>
              Clear Cart
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Sheet>
  );
}
