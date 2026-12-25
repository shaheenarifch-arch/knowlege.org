"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { parsePath } from "../lib/i18n";

/** Keeps <html lang dir> right when moving between languages without a page reload. */
export function LangSync() {
  const { locale } = parsePath(usePathname() ?? "/");
  useEffect(() => { document.documentElement.lang = locale; document.documentElement.dir = locale === "en" ? "ltr" : "rtl"; }, [locale]);
  return null;
}
