import { LoadingSkeletonGrid } from "@/components/states";

export default function SchemesLoading() {
  return (
    <div className="py-section-sm">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
        <div className="bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg h-28 animate-pulse" />
        <LoadingSkeletonGrid count={9} />
      </div>
    </div>
  );
}
