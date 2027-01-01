"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/* Closes the phone "Menu" and the desktop menu groups (details.menu, details.navgroup in Nav) when a link in it is
   tapped, when the page changes, on a tap outside it, and on Escape.
   Without this the <details> stays open across page changes, because the
   layout (and so the nav) is kept between pages. */
export function MenuAutoClose() {
  const pathname = usePathname();

  useEffect(() => {
    document.querySelectorAll<HTMLDetailsElement>("details.menu[open],details.navgroup[open]").forEach((d) => { d.open = false; });
  }, [pathname]);

  useEffect(() => {
    const close = () => document.querySelectorAll<HTMLDetailsElement>("details.menu[open],details.navgroup[open]").forEach((d) => { d.open = false; });
    const onPointer = (e: Event) => {
      const t = e.target as Element | null;
      const menu = t?.closest?.("details.menu,details.navgroup");
      if (!menu) { close(); return; }
      document.querySelectorAll<HTMLDetailsElement>("details.menu[open],details.navgroup[open]").forEach((d) => { if (d !== menu) d.open = false; });
      if (t?.closest?.(".menulinks a")) close();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("click", onPointer);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onPointer); document.removeEventListener("keydown", onKey); };
  }, []);

  return null;
}
