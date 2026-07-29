"use client";
import AdaptWorkspace from "@/components/AdaptWorkspace";
import { PageHeader } from "@/components/ui";

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader index="05" title="Adapt" lede="Re-level dense prose to a target reading grade. Seven grade bands, thirteen audiences, and a lock engine that refuses to let a number drift." />
      <AdaptWorkspace mode="adapt" />
    </div>
  );
}
