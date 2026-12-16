
"use client";

import { usePriceFormatter } from "@/hooks/usePriceFormatter";
import type { CurrencyCode } from "@/types/locale";

interface PriceDisplayProps {
  amount: number;
  sourceCurrency?: CurrencyCode;
  className?: string;
}

export default function PriceDisplay({
  amount,
  sourceCurrency = "USD",
  className,
}: PriceDisplayProps) {
  const { formatPrice } = usePriceFormatter();

  return (
    <span className={className}>
      {formatPrice(amount, sourceCurrency)}
    </span>
  );
}
