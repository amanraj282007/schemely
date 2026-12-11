"use client";

import { ServiceErrorState } from "@/components/states";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="py-section-sm md:py-section-lg">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
        <ServiceErrorState
          title="Unable to reach scheme service"
          description="This page could not load right now. Please try again in a moment."
          onRetry={reset}
        />
      </div>
    </div>
  );
}
