"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLocale } from "@/lib/locale-context";
import { localizedHref } from "@/lib/routes";

type Props = Omit<ComponentProps<typeof NextLink>, "href"> & { href: string };

export default function LocalizedLink({ href, ...props }: Props) {
  const { locale } = useLocale();
  return <NextLink {...props} href={localizedHref(href, locale)} />;
}
