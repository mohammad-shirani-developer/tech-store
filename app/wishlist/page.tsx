import type { Metadata } from "next";

import WishlistView from "../components/WishlistView";
import { pageContainerClasses } from "../components/ui/styles";
import { getProducts } from "../lib/api";

/* ISR: same catalog cache as the products page — the wishlist page
   refreshes the upstream DummyJSON data at most every 5 minutes, while
   the saved ids themselves are read client-side from localStorage. */
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Wishlist",
  description:
    "Products you saved with the heart button — kept in your browser.",
};

const WishlistPage = async () => {
  const products = await getProducts();

  return (
    <main className={pageContainerClasses}>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        Your Wishlist
      </h1>

      <WishlistView products={products} />
    </main>
  );
};

export default WishlistPage;
