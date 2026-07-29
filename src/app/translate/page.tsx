"use client";
import AdaptWorkspace from "@/components/AdaptWorkspace";
import { PageHeader } from "@/components/ui";

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader index="08" title="Translate" lede="Six languages. Names, numbers, dates, URLs and citations stay in their original form, untranslated." />
      <AdaptWorkspace mode="translate" />
    </div>
  );
}
