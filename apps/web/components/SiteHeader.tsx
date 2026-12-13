"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";
import Link from "@/components/LocalizedLink";
import { useLocale } from "@/lib/locale-context";
import { routePath } from "@/lib/routes";
import SettingsPanel from "./SettingsPanel";
import SiteLogo from "./SiteLogo";

export default function SiteHeader() {
  const pathname = routePath(usePathname());
  const { dict, locale } = useLocale();
  const [panelOpen, setPanelOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const zh = locale === "zh-TW";
  const links = [
    { href: "/search", label: zh ? "找資源" : "Find resources", short: zh ? "找資源" : "Find" },
    { href: "/learn", label: zh ? "OSINT 入門" : "OSINT basics", short: zh ? "入門" : "Basics" },
    { href: "/directory", label: zh ? "工具目錄" : "Directory", short: zh ? "目錄" : "Tools" },
  ];

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const root = document.documentElement;
    const updateHeight = () => root.style.setProperty("--site-header-height", `${element.offsetHeight}px`);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--site-header-height");
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">{zh ? "跳至主要內容" : "Skip to main content"}</a>
      <header ref={header} className="site-header sticky top-0 z-40 border-b">
        <div className="site-header-inner mx-auto max-w-screen-xl px-4 sm:px-5">
          <Link href="/" className="site-wordmark" aria-label={zh ? "OSINT Hub 首頁" : "OSINT Hub home"}>
            <SiteLogo />
          </Link>
          <div className="site-header-controls flex items-center gap-2">
            <nav className="site-primary-nav" aria-label={zh ? "主要導覽" : "Primary navigation"}>
              <ul className="site-nav-list list-none m-0 p-0">
                {links.map(({ href, label, short }) => {
                  const current = pathname === href;
                  const learningSection = href === "/learn" && (pathname === "/tasks" || pathname.startsWith("/workflows"));
                  return (
                    <li key={href}>
                      <Link href={href} className="site-nav-link" aria-current={current ? "page" : undefined}
                        data-section-active={learningSection || undefined}>
                        <span className="hidden md:inline">{label}</span>
                        <span className="md:hidden">{short}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <button className="site-settings-toggle" type="button" onClick={() => setPanelOpen(true)}
              aria-label={dict.settings.title} aria-haspopup="dialog">
              <Settings size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <SettingsPanel open={panelOpen} onClose={() => setPanelOpen(false)} />
    </>
  );
}
