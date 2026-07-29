"use client";
import AdaptWorkspace from "@/components/AdaptWorkspace";
import { PageHeader } from "@/components/ui";

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader index="07" title="Expand" lede="Roughly double the length with scaffolding — definitions, examples, explicit connectives. Never invented facts." />
      <AdaptWorkspace mode="expand" />
    </div>
  );
}
