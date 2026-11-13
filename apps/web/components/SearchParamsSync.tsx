"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export default function SearchParamsSync({
  onSync,
}: {
  onSync: (paramsString: string) => void;
}) {
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();

  useEffect(() => {
    onSync(paramsString);
  }, [paramsString, onSync]);

  return null;
}
