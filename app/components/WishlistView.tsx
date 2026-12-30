"use client";

import Link from "next/link";

import type { Product } from "../lib/api";
import { useWishlist } from "../context/WishlistContext";
import ProductCard from "./ProductCard";
import { ProductCardGridSkeleton } from "./ProductCardSkeleton";
import { HEART_ICON } from "./ui/icons";
import { primaryButtonClasses, secondaryButtonClasses } from "./ui/styles";

type WishlistViewProps = {
  /** Server-fetched catalog (products by id lookup). */
  products: Product[];
};

const WishlistView = ({ products }: WishlistViewProps) => {
  const { wishlist, isHydrated, clearWishlist } = useWishlist();

  /* Before hydration the localStorage ids are unknown — show the same
     skeleton the products grid uses instead of an empty state that would
     flash and disappear. */
  if (!isHydrated) {
    return (
      <div>
        <p className="text-gray-500 dark:text-gray-400">Loading wishlist...</p>
        <div className="mt-8">
          <ProductCardGridSkeleton />
        </div>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="mt-12 flex flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
          <svg
            className="h-8 w-8 text-gray-500 dark:text-gray-400"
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
        </div>

        <h2 className="mt-4 text-2xl font-semibold text-gray-900 dark:text-white">
          Your wishlist is empty
        </h2>

        <p className="mt-3 text-gray-500 dark:text-gray-400">
          Tap the heart on any product to save it here.
        </p>

        <Link
          href="/products"
          className={`${primaryButtonClasses} mt-6 px-6 py-3`}
        >
          Browse products
        </Link>
      </div>
    );
  }

  /* Lookup by id in insertion order; a saved id the catalog no longer
     returns (API removed the product) is skipped, not rendered as a
     broken card. */
  const productsById = new Map(products.map((product) => [product.id, product]));
  const savedProducts = wishlist
    .map((id) => productsById.get(id))
    .filter((product): product is Product => Boolean(product));

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          <span className="font-medium text-gray-900 dark:text-white">
            {wishlist.length}
          </span>{" "}
          saved {wishlist.length === 1 ? "product" : "products"}
        </p>

        <button
          type="button"
          onClick={clearWishlist}
          className={`${secondaryButtonClasses} px-4 py-2 text-sm`}
        >
          Clear all
        </button>
      </div>

      {savedProducts.length === 0 ? (
        <p className="mt-12 text-center text-gray-500 dark:text-gray-400">
          The saved products are no longer available.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {savedProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={index < 4}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistView;
