"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from "react";

type WishlistContextType = {
  /** Saved product ids in insertion order (oldest first, like the cart). */
  wishlist: number[];
  isWishlisted: (productId: number) => boolean;
  /** Adds the id, or removes it when already saved (the heart toggle). */
  toggleWishlist: (productId: number) => void;
  clearWishlist: () => void;
  isHydrated: boolean;
};

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined,
);

const WISHLIST_KEY = "wishlist";

/* -----------------------------
   Wishlist Store
----------------------------- */

let wishlistSnapshot = "";
let wishlistInitialized = false;

const wishlistListeners = new Set<() => void>();

/* Structured validation for whatever localStorage returns: a corrupted or
   wrong-shape payload must degrade to an empty wishlist instead of crashing
   every heart button or the wishlist page. */
const parseWishlist = (raw: string): number[] => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  const ids: number[] = [];
  const seen = new Set<number>();

  for (const entry of parsed) {
    if (typeof entry === "number" && Number.isInteger(entry) && entry > 0) {
      /* Hand-corrupted storage can hold the same id twice. */
      if (seen.has(entry)) {
        continue;
      }

      seen.add(entry);
      ids.push(entry);
    }
  }

  return ids;
};

/* Cross-tab sync: the "storage" event fires in every tab except the
   writer — refresh the snapshot so a second tab shows the real hearts
   instead of overwriting the first tab's list with its own stale view
   on its next toggle. */
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== WISHLIST_KEY && event.key !== null) {
      return;
    }

    try {
      wishlistSnapshot = window.localStorage.getItem(WISHLIST_KEY) ?? "";
    } catch {
      wishlistSnapshot = "";
    }

    wishlistListeners.forEach((listener) => {
      listener();
    });
  });
}

const subscribeToWishlist = (listener: () => void) => {
  wishlistListeners.add(listener);

  return () => {
    wishlistListeners.delete(listener);
  };
};

const getWishlistSnapshot = () => {
  if (typeof window === "undefined") {
    return "";
  }

  if (!wishlistInitialized) {
    wishlistInitialized = true;

    try {
      wishlistSnapshot = localStorage.getItem(WISHLIST_KEY) ?? "";
    } catch {
      /* Storage blocked (strict privacy modes): degrade to an empty
         wishlist instead of crashing the render tree. */
      wishlistSnapshot = "";
    }
  }

  return wishlistSnapshot;
};

const getServerWishlistSnapshot = () => {
  return "";
};

const updateWishlist = (ids: number[]) => {
  const newSnapshot = JSON.stringify(ids);

  wishlistSnapshot = newSnapshot;

  try {
    localStorage.setItem(WISHLIST_KEY, newSnapshot);
  } catch {
    /* Persistence failure (private mode / quota): the in-memory wishlist
       and the UI stay consistent for this session, the list just will not
       survive a reload. */
  }

  wishlistListeners.forEach((listener) => {
    listener();
  });
};

export const clearWishlist = () => {
  updateWishlist([]);
};

/* -----------------------------
   Hydration Store
----------------------------- */

const emptySubscribe = () => () => {};

const getClientHydrationSnapshot = () => {
  return true;
};

const getServerHydrationSnapshot = () => {
  return false;
};

/* -----------------------------
   Wishlist Provider
----------------------------- */

export const WishlistProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const snapshotValue = useSyncExternalStore(
    subscribeToWishlist,
    getWishlistSnapshot,
    getServerWishlistSnapshot,
  );

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  let wishlist: number[] = [];

  if (snapshotValue) {
    wishlist = parseWishlist(snapshotValue);
  }

  const isWishlisted = useCallback(
    (productId: number) => wishlist.includes(productId),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- wishlist is recreated every render from the snapshot; the linter cannot see through useSyncExternalStore.
    [snapshotValue],
  );

  const toggleWishlist = useCallback(
    (productId: number) => {
      /* Toggling reads the fresh snapshot (not the render-time array) so
         two cards toggled in the same tick cannot both add the same id. */
      const current = parseWishlist(getWishlistSnapshot());
      const next = current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId];

      updateWishlist(next);
    },
    [],
  );

  const clearWishlistCb = useCallback(() => {
    clearWishlist();
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isWishlisted,
        toggleWishlist,
        clearWishlist: clearWishlistCb,
        isHydrated,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

/* -----------------------------
   useWishlist
----------------------------- */

export const useWishlist = () => {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }

  return context;
};
