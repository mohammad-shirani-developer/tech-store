import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  clearWishlist,
  WishlistProvider,
  useWishlist,
} from "../WishlistContext";

const KEY = "wishlist";

const readStorage = (): unknown =>
  JSON.parse(window.localStorage.getItem(KEY) ?? "[]");

const writeStorage = (value: unknown) => {
  window.localStorage.setItem(KEY, JSON.stringify(value));
};

/* The wishlist store caches its localStorage snapshot at module scope,
   so each test starts from a known empty state (same trick as the cart
   tests: clearWishlist() syncs the module cache with the cleared key). */
beforeEach(() => {
  window.localStorage.clear();
  clearWishlist();
});

const renderWishlist = () =>
  renderHook(() => useWishlist(), { wrapper: WishlistProvider });

describe("toggle", () => {
  it("adds an id, persists it, and reports it as wishlisted", () => {
    const { result } = renderWishlist();

    act(() => result.current.toggleWishlist(7));

    expect(result.current.wishlist).toEqual([7]);
    expect(result.current.isWishlisted(7)).toBe(true);
    expect(readStorage()).toEqual([7]);
  });

  it("toggling the same id twice removes it", () => {
    const { result } = renderWishlist();

    act(() => result.current.toggleWishlist(7));
    act(() => result.current.toggleWishlist(7));

    expect(result.current.wishlist).toEqual([]);
    expect(readStorage()).toEqual([]);
  });

  it("keeps insertion order and does not duplicate ids", () => {
    const { result } = renderWishlist();

    act(() => result.current.toggleWishlist(2));
    act(() => result.current.toggleWishlist(9));
    act(() => result.current.toggleWishlist(5));

    expect(result.current.wishlist).toEqual([2, 9, 5]);
    expect(readStorage()).toEqual([2, 9, 5]);
  });

  it("two same-tick toggles of one id do not both add it", () => {
    const { result } = renderWishlist();

    /* The second toggle must re-read storage, not the render-time
       snapshot — otherwise the id is added twice. */
    act(() => {
      result.current.toggleWishlist(3);
      result.current.toggleWishlist(3);
    });

    expect(result.current.wishlist).toEqual([]);
  });
});

describe("clearWishlist", () => {
  it("empties the list and the storage", () => {
    const { result } = renderWishlist();

    act(() => result.current.toggleWishlist(1));
    act(() => result.current.toggleWishlist(2));
    act(() => result.current.clearWishlist());

    expect(result.current.wishlist).toEqual([]);
    expect(readStorage()).toEqual([]);
  });
});

describe("persistence and recovery", () => {
  /* Recovery tests need the module-scope "already initialized" flag
     cleared, exactly like a fresh page load: vi.resetModules() gives the
     dynamically imported module a virgin registry, so its first snapshot
     read comes straight from the seeded localStorage. */
  const loadFreshModule = async () => {
    vi.resetModules();
    return import("../WishlistContext");
  };

  it("recovers a previously saved list on a fresh provider", async () => {
    writeStorage([4, 8]);

    const { WishlistProvider: FreshProvider, useWishlist: useFreshWishlist } =
      await loadFreshModule();

    const { result } = renderHook(() => useFreshWishlist(), {
      wrapper: FreshProvider,
    });

    expect(result.current.wishlist).toEqual([4, 8]);
    expect(result.current.isWishlisted(4)).toBe(true);
    expect(result.current.isWishlisted(5)).toBe(false);
  });

  it("degrades to an empty list when storage holds corrupted JSON", async () => {
    window.localStorage.setItem(KEY, "{not json");

    const { WishlistProvider: FreshProvider, useWishlist: useFreshWishlist } =
      await loadFreshModule();

    const { result } = renderHook(() => useFreshWishlist(), {
      wrapper: FreshProvider,
    });

    expect(result.current.wishlist).toEqual([]);
  });

  it("degrades to an empty list when storage holds a wrong shape", async () => {
    writeStorage({ ids: [1, 2] });

    const { WishlistProvider: FreshProvider, useWishlist: useFreshWishlist } =
      await loadFreshModule();

    const { result } = renderHook(() => useFreshWishlist(), {
      wrapper: FreshProvider,
    });

    expect(result.current.wishlist).toEqual([]);
  });

  it("filters non-integer and duplicate entries out of saved storage", async () => {
    writeStorage([1, "2", 3, 3, -4, 0.5]);

    const { WishlistProvider: FreshProvider, useWishlist: useFreshWishlist } =
      await loadFreshModule();

    const { result } = renderHook(() => useFreshWishlist(), {
      wrapper: FreshProvider,
    });

    expect(result.current.wishlist).toEqual([1, 3]);
  });
});
