import { LoadingSkeletonGrid } from "@/components/states";

export default function Loading() {
  return (
    <div className="py-section-sm">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="w-36 h-4 rounded-sm bg-light-surface-container-highest animate-pulse" />
          <div className="w-72 h-9 rounded-sm bg-light-surface-container-highest animate-pulse" />
        </div>
        <LoadingSkeletonGrid count={6} />
      </div>
    </div>
  );
}
