type RatingProps = { rate: number; count: number };

export function Rating({ rate, count }: RatingProps) {
  return (
    <p className="text-xs text-fg-muted tabular-nums">
      {rate} ({count})
    </p>
  );
}
