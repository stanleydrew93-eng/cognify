"use client";
import AdaptWorkspace from "@/components/AdaptWorkspace";
import { PageHeader } from "@/components/ui";

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader index="06" title="Summarize" lede="Compress to roughly one third. Illustration and hedging go first; every locked token is carried forward." />
      <AdaptWorkspace mode="summarize" />
    </div>
  );
}
