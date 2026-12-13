export const researchStages = [
  {
    id: "question",
    title: { en: "Define the question", "zh-TW": "限定問題" },
    description: {
      en: "Pick one fact to check. Name the subject, the place and the time that matter to the answer.",
      "zh-TW": "選一件可以核對的事，寫清楚對象、地區和相關時間。",
    },
    check: {
      en: "A reader should be able to tell which fact, entity and time your answer will cover.",
      "zh-TW": "讀者一眼能看出你要查哪件事、哪個對象和哪段時間。",
    },
    references: ["botwrightNotes"],
  },
  {
    id: "sources",
    title: { en: "Identify the sources", "zh-TW": "識別來源" },
    description: {
      en: "Decide who is likely to have the original record. Check what each source covers and what it needs from you.",
      "zh-TW": "先想誰可能持有原始資料，再核對各來源的涵蓋範圍和所需線索。",
    },
    check: {
      en: "Name the source that holds the kind of record you need. Check its time period, region or subject coverage.",
      "zh-TW": "說出哪個來源收錄你要的資料，並核對它涵蓋的時期、地區或主題。",
    },
    references: ["hassanProcess", "botwrightNotes"],
  },
  {
    id: "collection",
    title: { en: "Collect material", "zh-TW": "收集資料" },
    description: {
      en: "Save the source URL, what you observed, and when the material was published and accessed. Record dates the source mentions separately. Keep track of relevant searches, including those with no results.",
      "zh-TW": "記下來源網址、觀察到的內容、發布日期與查閱日期。資料提到的事件日期另外記錄。保留有助於複查的查詢，包括查無結果的嘗試。",
    },
    check: {
      en: "Someone else should be able to open the same record and distinguish when it was published from when the event happened or was planned.",
      "zh-TW": "另一位讀者能開啟同一份資料，分清楚資料發布日期、事件發生日期或預定日期。",
    },
    references: ["hassanProcess", "botwrightNotes", "degarmoTimestamps"],
  },
  {
    id: "verification",
    title: { en: "Organise and verify", "zh-TW": "整理與核實" },
    description: {
      en: "Group reposts that cite the same original. Compare dates, identifiers and versions, then look for independent evidence.",
      "zh-TW": "把引用同一份原始資料的轉載放在一起。核對日期、識別資料和版本，再找獨立證據。",
    },
    check: {
      en: "Check which items come from the same original and which give their own evidence. Compare the dates and identifiers in the underlying records.",
      "zh-TW": "指出哪些材料引用同一份原文，哪些提供各自取得的證據。回到原件比對日期與識別資料。",
    },
    references: ["hassanProcess", "degarmoSources"],
  },
  {
    id: "analysis",
    title: { en: "Analyse the evidence", "zh-TW": "分析證據" },
    description: {
      en: "Check each item against the same claim. Say whether it supports the claim, conflicts with it or provides context. Explain why.",
      "zh-TW": "用同一個主張逐條比對資料。指出它支持主張、與主張衝突或提供背景，並寫下一句理由。",
    },
    check: {
      en: "Point to the exact field, passage or image detail that supports your judgment about each record.",
      "zh-TW": "針對每一份材料，指出你用哪個欄位、段落或畫面細節做判斷。",
    },
    references: ["hassanProcess", "degarmoSources"],
  },
  {
    id: "report",
    title: { en: "Present a bounded conclusion", "zh-TW": "交付結論" },
    description: {
      en: "State what the evidence supports and when it applies. Cite the original records and include search notes that help someone repeat the work.",
      "zh-TW": "寫出證據支持的結論和適用時間。引用來源，附上能讓另一位讀者重做查證的查詢紀錄。",
    },
    check: {
      en: "Check that every fact in your answer points to a cited record and that the wording matches the period covered by the evidence.",
      "zh-TW": "結論中的每項事實都要能指回一份引用的資料，措辭要對應證據涵蓋的時期。",
    },
    references: ["hassanProcess", "botwrightNotes"],
  },
] as const;
