"use client";

import { useCart } from "../context/CartContext";
import type { Product } from "../lib/api";
import { primaryButtonClasses } from "./ui/styles";

type AddToCartButtonProps = {
  product: Product;
  className?: string;
};

const AddToCartButton = ({
  product,
  className = "",
}: AddToCartButtonProps) => {
  const { addToCart } = useCart();

  const isOutOfStock = product.stock <= 0;

  return (
    <button
      type="button"
      onClick={() => addToCart(product)}
      disabled={isOutOfStock}
      className={`w-full ${primaryButtonClasses} ${className}`}
    >
      {isOutOfStock ? "Out of Stock" : "Add to Cart"}
    </button>
  );
};

export default AddToCartButton;
