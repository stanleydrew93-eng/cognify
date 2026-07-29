"use client";
import AdaptWorkspace from "@/components/AdaptWorkspace";
import { PageHeader } from "@/components/ui";

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader index="09" title="Ask Scrybe" lede="Source-grounded question answering. Every claim is quoted from the text, or Scrybe says the text does not answer it." />
      <AdaptWorkspace mode="ask" />
    </div>
  );
}
