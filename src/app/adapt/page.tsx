"use client";
import AdaptWorkspace from "@/components/AdaptWorkspace";
import { PageHeader } from "@/components/ui";

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader index="05" title="Adapt" lede="Re-level dense prose to one of ten precision levels — from Early Reader to Maximum Density. Every locked token stays exactly where it is." />
      <AdaptWorkspace mode="adapt" />
    </div>
  );
}
