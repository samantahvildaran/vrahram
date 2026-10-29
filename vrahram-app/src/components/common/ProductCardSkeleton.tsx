import { card, shimmer } from "@/components/ui/ui.styles";

export function ProductCardSkeleton() {
  return (
    <div className={`${card} !p-3 sm:!p-5`}>
      <div className={`${shimmer} aspect-square w-full rounded-2xl`} />
      <div className={`${shimmer} mt-4 h-3 w-20`} />
      <div className={`${shimmer} mt-3 h-5 w-3/4`} />
      <div className={`${shimmer} mt-3 h-3 w-full`} />
      <div className={`${shimmer} mt-2 h-3 w-2/3`} />
      <div className={`${shimmer} mt-4 h-9 w-full`} />
    </div>
  );
}
