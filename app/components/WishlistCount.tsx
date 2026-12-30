"use client";

import { useWishlist } from "../context/WishlistContext";

const WishlistCount = () => {
  const { wishlist, isHydrated } = useWishlist();

  if (!isHydrated || wishlist.length === 0) {
    return null;
  }

  return (
    <span
      aria-hidden="true"
      className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white"
    >
      {wishlist.length}
    </span>
  );
};

export default WishlistCount;
