"use client";
import { Suspense, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { localizedHref } from "@/lib/routes";
import dynamic from "next/dynamic";
import IndexView from "@/components/IndexView";
import ToolDetailPanel from "@/components/ToolDetailPanel";
import SearchParamsSync from "@/components/SearchParamsSync";
import { useLocale } from "@/lib/locale-context";
import type { Tool } from "@/lib/types";

const CategoryView = dynamic(() => import("@/components/CategoryView"));

export default function HomeClient() {
  const router = useRouter();
  const { locale } = useLocale();
  const [paramsString, setParamsString] = useState("");
  const [tool, setTool] = useState<Tool | null>(null);
  const handleSync = useCallback((next: string) => {
    setParamsString(next);
  }, []);

  const category = useMemo(
    () => new URLSearchParams(paramsString).get("category"),
    [paramsString]
  );

  return (
    <main className="flex-1">
      <Suspense fallback={null}>
        <SearchParamsSync onSync={handleSync} />
      </Suspense>
      {category ? (
        <CategoryView
          mode="target"
          categoryId={category}
          onBack={() => router.push(localizedHref("/", locale))}
          onDetails={setTool}
        />
      ) : (
        <IndexView />
      )}
      <ToolDetailPanel tool={tool} onClose={() => setTool(null)} />
    </main>
  );
}
