import { searchExamples, type LearningGuide } from "./learning-guides";

export const learningMethods: readonly LearningGuide[] = [
  {
    id: "find-documents",
    title: { en: "Find an official notice or report", "zh-TW": "找官方公告或報告" },
    summary: {
      en: "Use the publisher, document type and year to find the original. The example is the Library of Congress annual report for fiscal year 2021.",
      "zh-TW": "用發布機構、文件種類和年度找到原件。這裡以美國國會圖書館的 2021 財政年度年報為例。",
    },
    references: ["hassanSearch", "locReportIndex"],
    steps: [
      {
        title: { en: "Search the publisher’s site", "zh-TW": "限定在發布機構網站" },
        action: {
          en: "Use the title in quotation marks, specify the year and use site: to focus the search on loc.gov. Add filetype:pdf for this example.",
          "zh-TW": "把文件名稱放在雙引號中，加上年度，再用 site: 限定 loc.gov。這份文件是 PDF，可以加上 filetype:pdf。",
        },
        query: searchExamples.report,
        check: {
          en: "Look for a result on the Library of Congress site. Open it and match the title on the cover.",
          "zh-TW": "打開美國國會圖書館網站的結果，核對封面上的文件名稱。",
        },
        references: ["googleSearch", "googleOperators", "locReport"],
      },
      {
        title: { en: "Read the reporting period", "zh-TW": "核對報告期間" },
        action: {
          en: "Read the fiscal year stated on the cover or title page.",
          "zh-TW": "讀封面或書名頁標明的財政年度。",
        },
        check: {
          en: "The cover states that this report is for the fiscal year ending 30 September 2021.",
          "zh-TW": "原件封面寫的是截至 2021 年 9 月 30 日的財政年度。",
        },
        references: ["locReport"],
      },
      {
        title: { en: "Check the publisher’s index", "zh-TW": "查不到時轉到機構索引" },
        action: {
          en: "Remove filetype:pdf or open the publisher’s annual report index and choose the year directly.",
          "zh-TW": "移除 filetype:pdf，或直接打開機構的年報索引查所需年度。",
        },
        check: {
          en: "The Library of Congress lists reports by year. Use its 2021 entry to reach the PDF.",
          "zh-TW": "圖書館把年報依年度排列，從 2021 年的項目即可開啟 PDF。",
        },
        references: ["googleSite", "locReportIndex"],
      },
    ],
  },
  {
    id: "check-claim",
    title: { en: "Check a claim against its original source", "zh-TW": "回到原文核對一個說法" },
    summary: {
      en: "Find the record behind the claim and see what its date actually describes. The example claim is that the Library of Congress was founded in 1897.",
      "zh-TW": "去找主張引用的紀錄，再看日期描述的是哪件事。例子是「美國國會圖書館於 1897 年成立」。",
    },
    references: ["degarmoSources", "locHistory"],
    steps: [
      {
        title: { en: "Open the original timeline", "zh-TW": "打開圖書館的年表" },
        action: {
          en: "Search for the Library’s timeline or open it directly. In the section “For the Congress, 1800–1897”, find the entry for 1 November 1897.",
          "zh-TW": "搜尋圖書館的年表，或直接打開原頁。在「For the Congress, 1800–1897」這一節找到 1897 年 11 月 1 日的條目。",
        },
        query: searchExamples.timeline,
        check: {
          en: "On the official timeline, the 1897 entry describes the opening of a new building.",
          "zh-TW": "圖書館的官方年表把 1897 年列為新館舍向公眾開放的年份。",
        },
        references: ["locHistory"],
      },
      {
        title: { en: "Match each date to its event", "zh-TW": "把日期和事件對起來" },
        action: {
          en: "Read the timeline entry for April 1800 alongside the Library’s history page, which explains that the Act of Congress established the Library.",
          "zh-TW": "將年表 1800 年 4 月的條目和館史並排看。館史解釋了當時國會通過的法案如何成立圖書館。",
        },
        check: {
          en: "The Library was established on 24 April 1800. The new building opened to the public on 1 November 1897.",
          "zh-TW": "圖書館成立於 1800 年 4 月 24 日。新館舍向公眾開放的日期是 1897 年 11 月 1 日。",
        },
        references: ["locFounding", "locHistory", "degarmoSources"],
      },
    ],
  },
  {
    id: "website-history",
    title: { en: "Compare older versions of a web page", "zh-TW": "查網頁的舊版本" },
    summary: {
      en: "A web archive preserves captures of a page at different times. Compare them to see what the archive shows on particular dates. The example uses two captures of NASA’s home page.",
      "zh-TW": "網頁存檔保存頁面在不同時間的版本，可以對照各次存檔看到了什麼。這裡用 NASA 首頁的兩個存檔示範。",
    },
    references: ["hassanArchive", "wayback"],
    links: [{ label: { en: "Open the Wayback Machine", "zh-TW": "開啟 Wayback Machine" }, href: "https://web.archive.org/" }],
    steps: [
      {
        title: { en: "Look up the original URL", "zh-TW": "用原始網址找存檔" },
        action: {
          en: "Enter the full URL in the Wayback Machine. For the example, use http://www.nasa.gov:80/ and open the captures from 9 November 1999 and 7 January 2001.",
          "zh-TW": "把完整網址貼進 Wayback Machine。這裡可用 http://www.nasa.gov:80/，開啟 1999 年 11 月 9 日和 2001 年 1 月 7 日的存檔。",
        },
        check: {
          en: "Both links show captures of the same original URL. Look at the date in the archive bar. If a link redirects, check which address and date opened.",
          "zh-TW": "這兩個連結存的是同一個原始網址。看存檔工具上方的日期。遇到轉址時，核對實際開啟的網址和日期。",
        },
        references: ["wayback", "nasaArchive1999", "nasaArchive2001"],
      },
      {
        title: { en: "Compare the same part of the page", "zh-TW": "比對同一段文字" },
        action: {
          en: "Compare the featured stories on the two home-page captures. For your own search, compare the same section and follow up in the publisher’s dated notices or revision history.",
          "zh-TW": "比較兩個首頁存檔的主打新聞。查自己的題目時，比對同一區塊，需要進一步確認再看發布者有日期的公告或修訂紀錄。",
        },
        check: {
          en: "The 1999 capture features a story about aviation safety and delays. The 2001 capture features “Here Come the Robots”. Attribute each observation to its capture date. For an exact change date, look for a dated revision record.",
          "zh-TW": "1999 年的存檔主打航空安全與延誤，2001 年的存檔主打「Here Come the Robots」。各自標上存檔日期。要查確切變更日，再找有日期的修訂紀錄。",
        },
        references: ["nasaArchive1999", "nasaArchive2001", "wayback"],
      },
    ],
  },
  {
    id: "find-media-source",
    title: { en: "Trace an image or video to its source", "zh-TW": "找圖片或影片的來源" },
    summary: {
      en: "Reverse image search uses a picture to find matching or similar images. For video, use a distinctive frame or words visible on screen. Then read the source page or catalogue for context.",
      "zh-TW": "反向圖片搜尋是拿一張圖去找網路上相同或相近的畫面。查影片時，可用有辨識度的一格或畫面文字。找到後，再到來源頁或館藏目錄核對背景。",
    },
    references: ["degarmoImages", "degarmoVideo"],
    links: [
      { label: { en: "Open the Apollo 11 example image", "zh-TW": "開啟 Apollo 11 示範照片" }, href: "https://images-assets.nasa.gov/image/as11-40-5874/as11-40-5874~medium.jpg" },
      { label: { en: "Open Google Images", "zh-TW": "開啟 Google 圖片搜尋" }, href: "https://images.google.com/" },
    ],
    steps: [
      {
        title: { en: "Search with the image", "zh-TW": "用圖片找相同或相近畫面" },
        action: {
          en: "On desktop Google Images, select Search by image and upload the image or paste its address. Open a matching page and look for its publisher or catalogue.",
          "zh-TW": "在電腦的 Google 圖片選「以圖搜尋」，上傳圖片或貼上圖片網址。打開匹配結果，找發布者或館藏目錄。",
        },
        check: {
          en: "In the Apollo 11 example, match the picture and image ID AS11-40-5874 in NASA’s catalogue. Search order can change, so use the ID and description to compare copies.",
          "zh-TW": "用 Apollo 11 照片時，在 NASA 目錄核對畫面及圖片編號 AS11-40-5874。用編號和圖說認圖，遇到結果排序不同也能對照。",
        },
        references: ["googleLens", "nasaPhoto", "degarmoImages"],
      },
      {
        title: { en: "Search a frame or visible words from a video", "zh-TW": "用影片的一格畫面或文字查找" },
        action: {
          en: "Pause on a distinctive public scene, note its position in the clip and search a frame or the visible words. If you use optical character recognition (OCR), compare the extracted words with the frame first.",
          "zh-TW": "在有辨識線索的公開場景暫停，記下片中時間碼，用畫面或可見文字搜尋。用光學文字辨識（OCR）擷取字詞時，先對照畫面確認。",
        },
        check: {
          en: "Open the Artemis I video from NASA’s catalogue and compare the title, launch pad and date with NASA’s launch announcement. Both describe the launch from pad 39B on 16 November 2022.",
          "zh-TW": "從 NASA 目錄開啟 Artemis I 影片，再與發射公告核對任務名稱、發射台與日期。兩份紀錄都記載 2022 年 11 月 16 日從 39B 發射台升空。",
        },
        references: ["degarmoVideo", "googleLens", "nasaVideo", "nasaLaunch"],
      },
      {
        title: { en: "Read date fields separately", "zh-TW": "分開讀圖說與日期欄位" },
        action: {
          en: "Read the date in the caption and the name of each catalogue field. Keep the capture or event date separate from the posting or catalogue date.",
          "zh-TW": "讀圖說的日期和欄位名稱，分開看拍攝或事件日期、網頁發布日期以及目錄欄位。",
        },
        check: {
          en: "For AS11-40-5874, the description says 20 July 1969 and the API’s date_created field reads 21 July 1969 at 00:00 UTC. Keep both as labelled in the record.",
          "zh-TW": "AS11-40-5874 的圖說寫 1969 年 7 月 20 日，資料的 date_created 欄則是 1969 年 7 月 21 日 00:00 UTC。引用時分別寫明它們來自哪一個欄位。",
        },
        references: ["nasaPhotoFields", "degarmoTimestamps"],
      },
    ],
  },
  {
    id: "public-map",
    title: { en: "Identify a public landmark on a map", "zh-TW": "用地圖核對公開地標" },
    summary: {
      en: "Use a visible name, street or entrance to identify a public building. An official visitor map and a dated map image can help you compare the same place.",
      "zh-TW": "從招牌、街名或入口找出可能的公開館舍。用機構的訪客地圖和有日期的地圖影像比對。",
    },
    references: ["hassanMaps", "locDirections"],
    steps: [
      {
        title: { en: "Match the building name and street", "zh-TW": "比對館舍名稱和街道" },
        action: {
          en: "Search the public name you can read. Check the organisation’s directions page and compare a second feature, such as the street or entrance.",
          "zh-TW": "先查畫面讀得到的公開地名，再對照機構的交通資訊。加比一項特徵，例如街道或入口位置。",
        },
        check: {
          en: "The Library of Congress lists the Thomas Jefferson Building at 10 First Street SE. Use the campus map to distinguish it from the Library’s other buildings.",
          "zh-TW": "美國國會圖書館將 Thomas Jefferson Building 列在 10 First Street SE。打開園區地圖，可區分它與同一機構的其他館舍。",
        },
        references: ["locDirections", "hassanMaps"],
      },
      {
        title: { en: "Check when the imagery was taken", "zh-TW": "核對地圖影像的時間" },
        action: {
          en: "If you use Street View, compare the view with the photo. Check for older imagery when the service offers it.",
          "zh-TW": "用街景與原圖比對時，查看影像日期。如果該地點有較早的街景，可切換到相近的年份。",
        },
        check: {
          en: "Compare a view from the relevant period. For current visitor access, check the venue’s directions or notices.",
          "zh-TW": "盡量用相關時期的影像比對。要確認現在開放的入口，再看館方最新的交通說明或公告。",
        },
        references: ["streetView", "locDirections"],
      },
    ],
  },
  {
    id: "file-metadata",
    title: { en: "Read PDF properties and document dates", "zh-TW": "讀懂 PDF 屬性和文件日期" },
    summary: {
      en: "Metadata is information stored about a file, such as its title or creation time. Read the cover or text to find the reporting period or event dates that the document describes.",
      "zh-TW": "中繼資料是檔案附帶的資訊，例如標題或建立時間。文件說的是哪段報告期間或哪一天的事件，要看封面或正文。",
    },
    references: ["botwrightFiles", "degarmoTimestamps", "adobeProperties"],
    steps: [
      {
        title: { en: "Open the PDF’s properties", "zh-TW": "查看原 PDF 的文件屬性" },
        action: {
          en: "Open the publisher’s FY2021 PDF. In Adobe Acrobat, look in Document Properties for the title and date fields when available.",
          "zh-TW": "開啟發布者提供的 2021 財政年度年報 PDF。在 Adobe Acrobat 的「文件內容」找已填寫的標題和日期欄位。",
        },
        check: {
          en: "In the PDF linked here, the file properties give 29 September 2022 as the creation date and 24 October 2022 as the modification date.",
          "zh-TW": "目前連結的這份 PDF，檔案屬性所列建立日期為 2022 年 9 月 29 日，修改日期為 2022 年 10 月 24 日。",
        },
        references: ["adobeProperties", "locReport"],
      },
      {
        title: { en: "Check the period on the cover", "zh-TW": "回到封面確認報告期間" },
        action: {
          en: "Compare the date fields in the file properties with the reporting period on the cover.",
          "zh-TW": "把檔案屬性的日期和封面上的報告期間並排看。",
        },
        check: {
          en: "The cover says the fiscal year ended on 30 September 2021. Use that date to describe the reporting period and label the 2022 dates as file properties.",
          "zh-TW": "封面所寫的財政年度截止日是 2021 年 9 月 30 日。說明報告期間時用封面的日期，引用 2022 年的日期時標明是檔案屬性。",
        },
        references: ["locReport", "degarmoTimestamps"],
      },
    ],
  },
  {
    id: "expert-quote",
    title: { en: "Find the source of an expert quote", "zh-TW": "追查專家引述的原文" },
    summary: {
      en: "Check who is quoted, what they were quoted as saying and what evidence supports the underlying claim. The example uses NASA’s Artemis I launch announcement.",
      "zh-TW": "分開核對是誰被引用、原文怎麼寫，以及所談的事實有什麼資料支持。這裡用 NASA 的 Artemis I 發射公告示範。",
    },
    references: ["degarmoExperts", "degarmoSources", "nasaLaunch"],
    steps: [
      {
        title: { en: "Find the original publication", "zh-TW": "找到引述的發布原頁" },
        action: {
          en: "Search a distinctive phrase with the speaker or organisation, then open the original interview, transcript or announcement.",
          "zh-TW": "用引句中有辨識度的片段搭配發言人或機構搜尋，打開發布者的訪談、逐字稿或公告。",
        },
        check: {
          en: "NASA’s announcement dated 16 November 2022 attributes a quotation to Bill Nelson and identifies him as NASA Administrator at the time.",
          "zh-TW": "NASA 的 2022 年 11 月 16 日公告把一段引述標給 Bill Nelson，並在當時的公告中列出他的 NASA 局長職稱。",
        },
        references: ["nasaLaunch", "degarmoExperts"],
      },
      {
        title: { en: "Read the evidence for the event", "zh-TW": "查看事件的原始紀錄" },
        action: {
          en: "Read the quotation in context. When you are checking a specific event or finding, look for a record or study that addresses that fact.",
          "zh-TW": "讀引述前後的文字。要查一件具體事件或研究發現，再去找直接記載那件事的原始紀錄或研究。",
        },
        check: {
          en: "For the launch location, read the location in the release and compare it with the catalogue description for the launch video. Both are NASA records.",
          "zh-TW": "要查發射地點，用公告列出的地點對照影片的館藏說明。這兩筆資料都由 NASA 發布。",
        },
        references: ["nasaLaunch", "nasaVideo", "degarmoSources"],
      },
    ],
  },
  {
    id: "company-records",
    title: { en: "Find company and industry records", "zh-TW": "查公司登記、申報與產業資料" },
    summary: {
      en: "A company’s registry entry, its filings and industry statistics answer different questions. Choose the source for the record or measurement you need.",
      "zh-TW": "公司登記、公司申報文件、產業統計各有用途。先分清楚要查哪筆紀錄或哪個數字。",
    },
    references: ["hassanRecords", "degarmoCompanies", "companiesHouse"],
    steps: [
      {
        title: { en: "Confirm the registered entity", "zh-TW": "先確認登記的公司主體" },
        action: {
          en: "Enter the legal name or registration number in the appropriate register. In the UK example, use 01079888 in Companies House.",
          "zh-TW": "在公司登記地的登記庫輸入法定名稱或編號。英國示例是在 Companies House 查 01079888。",
        },
        check: {
          en: "The entry lists THE BRITISH MUSEUM COMPANY LIMITED. Match the exact name and number, then read the Company status field on that entry.",
          "zh-TW": "登記頁列出 THE BRITISH MUSEUM COMPANY LIMITED。先對上完整名稱與編號，再看這筆紀錄的 Company status 欄。",
        },
        references: ["companiesHouse", "museumCompany"],
      },
      {
        title: { en: "Find the filing for the relevant period", "zh-TW": "找對期間的申報文件" },
        action: {
          en: "Open the company’s filing history and choose the accounts for the period you need.",
          "zh-TW": "打開同一家公司的申報紀錄，找涵蓋所需期間的帳目文件。",
        },
        check: {
          en: "The row dated 22 July 2024 links to group accounts for the year ended 31 March 2024. The PDF cover also has a stamp dated 17 July 2024. Label each date by where you found it and use the cover’s year-end date for the accounts period.",
          "zh-TW": "申報清單日期為 2024 年 7 月 22 日的那一列，連到截至 2024 年 3 月 31 日的集團帳目。PDF 封面另有 2024 年 7 月 17 日的日期戳。引用時標明日期出處，用封面寫的年度截止日表示帳目期間。",
        },
        references: ["museumFilings", "museum2024Accounts"],
      },
      {
        title: { en: "Choose a comparable industry measure", "zh-TW": "比較產業時先對齊統計口徑" },
        action: {
          en: "For a count of businesses by industry or area, start with the relevant edition of the UK Office for National Statistics business dataset.",
          "zh-TW": "想查分行業或地區的企業家數，可從英國國家統計局的企業資料選對年度版本。",
        },
        check: {
          en: "Match the year, industry and geography. Check whether the table counts enterprises or individual sites (local units). The UK dataset covers businesses registered for VAT and/or PAYE.",
          "zh-TW": "先對齊年度、行業與地區，再看表格數的是企業，還是單一營業據點（local units）。這份英國統計涵蓋有登記 VAT、PAYE 或兩者的企業。",
        },
        references: ["onsBusinesses", "onsBusinessMethods", "degarmoCompanies"],
      },
    ],
  },
];
