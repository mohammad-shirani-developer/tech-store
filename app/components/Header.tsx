"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import CartCount from "./CartCount";
import ThemeToggle from "./ThemeToggle";
import WishlistCount from "./WishlistCount";
import { CART_ICON, CLOSE_ICON, HEART_ICON } from "./ui/icons";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
];

/* Live search: keystrokes are debounced into the shareable ?q= URL, so
   results update while typing — no Enter required. Enter still applies the
   query instantly (it just skips the debounce), and the input mirrors the
   URL on refresh, shared links and history navigation. The URL is read
   directly in an effect instead of useSearchParams: the Header lives in
   the root layout, which Next prerenders statically, so searchParams
   render empty for it in both SSR and hydration. Effects (route changes
   + history navigation) and the initial paint cover every case; in-app
   submits come from this very form, which already holds the typed query.
   Typing is never clobbered while the field is focused. */
const SEARCH_DEBOUNCE_MS = 350;

const HeaderSearch = () => {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      const input = inputRef.current;

      if (!input || document.activeElement === input) {
        return;
      }

      const query =
        new URLSearchParams(window.location.search).get("q") ?? "";

      if (input.value !== query) {
        input.value = query;
      }
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);

    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [pathname]);

  /* A pending live-search debounce is dropped when the route changes or
     the header unmounts — stale keystrokes never navigate after the fact. */
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
    };
  }, [pathname]);

  /* Applies a query to the URL. On /products it REPLACES in place without
     scrolling (live keystrokes must not yank the user to the top), and from
     anywhere else it pushes once — so the browser Back button still
     returns to the page the search started from. An empty query restores
     the unfiltered browse grid. */
  const commitQuery = (raw: string) => {
    const nextQuery = raw.trim();
    const onProductsPage = pathname === "/products";

    if (nextQuery) {
      const target = `/products?q=${encodeURIComponent(nextQuery)}`;

      if (onProductsPage) {
        router.replace(target, { scroll: false });
      } else {
        router.push(target);
      }
    } else if (onProductsPage) {
      router.replace("/products", { scroll: false });
    }
  };

  const handleSearchInput = (event: React.FormEvent<HTMLInputElement>) => {
    const value = event.currentTarget.value;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      debounceRef.current = null;
      commitQuery(value);
    }, SEARCH_DEBOUNCE_MS);
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    /* Enter applies the query right away instead of waiting out the
       pending debounce. */
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }

    const formData = new FormData(event.currentTarget);
    commitQuery(String(formData.get("q") ?? ""));
  };

  return (
    <form
      role="search"
      onSubmit={handleSearch}
      className="hidden max-w-md flex-1 lg:block"
    >
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
          <svg
            className="h-4 w-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
        </div>

        <input
          ref={inputRef}
          type="search"
          name="q"
          placeholder="Search for products..."
          aria-label="Search for products"
          onInput={handleSearchInput}
          className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-500 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/30 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:bg-gray-900"
        />
      </div>
    </form>
  );
};

const Header = () => {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  /* Close the slide-down menu with Escape for keyboard users. */
  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-gray-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </span>

          <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Tech<span className="text-blue-600 dark:text-blue-400">Store</span>
          </span>
        </Link>

        {/* Desktop search (lg+) */}
        <HeaderSearch />

        {/* Desktop nav (lg+) */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`text-sm font-medium transition ${
                  isActive
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />

          <Link
            href="/wishlist"
            aria-label="Open wishlist"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <span className="sr-only">Wishlist</span>

            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d={HEART_ICON}
              />
            </svg>

            <WishlistCount />
          </Link>

          <Link
            href="/cart"
            aria-label="Open cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <span className="sr-only">Cart</span>

            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d={CART_ICON}
              />
            </svg>

            <CartCount />
          </Link>

          {/* Mobile hamburger (below lg) */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={
              isMobileMenuOpen ? "Close menu" : "Open menu"
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 lg:hidden"
          >
            {isMobileMenuOpen ? (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={CLOSE_ICON}
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {isMobileMenuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile navigation"
          className="animate-menu-in border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950 lg:hidden"
        >
          <ul className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`block rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
};

export default Header;
