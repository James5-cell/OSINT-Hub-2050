"use client";
import Link from "@/components/LocalizedLink";
import { ArrowRight } from "lucide-react";
import { useLocale } from "@/lib/locale-context";
import ResourceSearchBox from "./ResourceSearchBox";
import KeywordChips from "./KeywordChips";

export default function IndexView() {
  const { locale } = useLocale();
  const zh = locale === "zh-TW";
  const paths = [
    {
      href: "/learn#digital-footprint",
      title: zh ? "數位足跡" : "Digital footprints",
      description: zh ? "從公開人員頁、貼文和署名文章認識線索。" : "Recognise clues in staff pages, public posts and bylines.",
    },
    {
      href: "/learn#search-terms",
      title: zh ? "怎麼下搜尋詞" : "What to type in a search",
      description: zh ? "用姓名或公司名起手，再用其他線索縮小範圍。" : "Start with a name and add a clue to narrow the results.",
    },
    {
      href: "/learn#search-sources",
      title: zh ? "怎麼選查詢來源" : "Where to look",
      description: zh ? "知道何時用搜尋引擎，何時直接查官方資料庫。" : "Know when to use a search engine or go straight to an official register.",
    },
  ];
  return (
    <div className="resource-home mx-auto w-full max-w-5xl px-5">
      <section className="resource-hero" aria-labelledby="find-resources-heading">
        <h1 id="find-resources-heading">{zh ? "你想查什麼？" : "What do you want to look up?"}</h1>
        <p className="resource-lead">
          {zh
            ? "輸入姓名、公司名稱或網址，找到可以查的公開來源和做法。"
            : "Enter a person’s name, company name or website to find public sources and see how to use them."}
        </p>
        <ResourceSearchBox />
        <div className="resource-popular">
          <span>{zh ? "或從這裡開始" : "Or start with"}</span>
          <KeywordChips />
        </div>
      </section>
      <section className="resource-paths" aria-labelledby="explore-heading">
        <div className="resource-paths-heading">
          <h2 id="explore-heading">
            <Link href="/learn">{zh ? "OSINT 入門" : "OSINT basics"}</Link>
          </h2>
        </div>
        <div>
          {paths.map((path) => (
            <Link href={path.href} className="resource-path" key={path.href}>
              <span><strong>{path.title}</strong><span>{path.description}</span></span>
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
