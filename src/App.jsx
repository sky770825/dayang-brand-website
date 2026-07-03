import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wind,
  X,
} from "lucide-react";
import { filterOptions, listings, serviceOptions } from "./data/listings.js";

const contactLinks = {
  line: "https://line.me/R/oaMessage/%40931aeinu",
  phone: "tel:0928776755",
};

// Formspree form ID — 在 https://formspree.io/ 註冊後取得
// 老蔡註冊後把下面的 'YOUR_FORM_ID' 改成實際 form ID
// 這樣客戶填表單會同步寄到老蔡 Email（不依賴 LINE）
const FORMSPREE_ENDPOINT = "https://formspree.io/f/YOUR_FORM_ID";

// 客戶 Email 備援聯絡（Formspree 預設寄到這個地址，老蔡說是 sky19880825@gmail.com）
// ⚠️ 注意：老蔡原本打 gmail.con，已自動修正為 gmail.com，請老蔡確認
const BACKUP_CONTACT_EMAIL = "sky19880825@gmail.com";

const contactInfo = {
  lineId: "@931aeinu",
  phone: "0928-776755",
};

function buildLineMessageUrl(fields) {
  const message = [
    "大瑒哥您好，我想諮詢：",
    `姓名：${fields.name || "未填"}`,
    `電話：${fields.phone || "未填"}`,
    `LINE ID：${fields.line || "未填"}`,
    `服務需求：${fields.need || "未填"}`,
    `需求說明：${fields.memo || "未填"}`,
    `方便聯絡時間：${fields.time || "未填"}`,
  ].join("\n");

  return buildLineTextUrl(message);
}

function buildLineTextUrl(message) {
  return `${contactLinks.line}/?${encodeURIComponent(message)}`;
}

function buildListingLineUrl(listing) {
  return buildLineTextUrl(
    [
      "大瑒哥您好，我想詢問這個物件：",
      `物件：${listing.title}`,
      `區域：${listing.area}`,
      `價格：${listing.price}`,
      `格局：${listing.layout}`,
      `用途：${listing.purpose}`,
      "想請你協助評估是否適合我。",
    ].join("\n"),
  );
}

const services = [
  {
    icon: Home,
    title: "常順地產房地產顧問",
    description: "楊梅大順加盟店在地服務，買房、賣房、租屋、置產、區域分析與生活圈建議。",
    audience: ["第一次買房", "想換屋", "想出售房屋", "想了解楊梅行情"],
  },
  {
    icon: Wind,
    title: "Polltex 普特絲防霾紗窗店長",
    description: "展示中心體驗、窗型需求評估、居家空氣品質與產品說明。",
    audience: ["重視空氣品質", "家中有小孩長輩", "想減少灰塵蚊蟲", "正在裝潢換屋"],
  },
  {
    icon: Sparkles,
    title: "騰凰數位行銷與個人品牌內容",
    description: "創意總監視角規劃短影音腳本、社群貼文、電子名片、網站內容與直播素材。",
    audience: ["房仲", "門市店長", "在地商家", "想經營個人品牌的人"],
  },
];

const processSteps = [
  ["01", "初步諮詢", "了解需求、預算、地區、家庭狀況或產品問題。"],
  ["02", "條件整理", "把想法轉成清楚條件，避免只靠感覺做選擇。"],
  ["03", "專業建議", "依房產、居家環境或行銷目標，提供具體方向。"],
  ["04", "實際執行", "安排看屋、產品展示、內容製作或後續服務。"],
  ["05", "長期追蹤", "不是一次成交，而是能長期討論的在地顧問。"],
];

const faqs = [
  [
    "我還沒有確定要買房，可以先諮詢嗎？",
    "可以。初步諮詢主要是協助你釐清預算、區域、生活需求與未來規劃，不一定要馬上決定。",
  ],
  [
    "你主要服務哪些區域？",
    "以桃園楊梅、埔心、幼獅、富岡、新屋與南桃園生活圈為主，也可以依照需求討論周邊區域。",
  ],
  [
    "Polltex 普特絲防霾紗窗可以先了解再決定嗎？",
    "可以。建議先從居家環境、窗型需求與空氣品質問題開始討論，再評估是否適合。",
  ],
  [
    "我想賣房，但不知道怎麼定價，可以找你嗎？",
    "可以。可以先整理物件條件、區域行情、屋況特色與行銷包裝方向。",
  ],
  [
    "你也能協助個人品牌或短影音內容嗎？",
    "可以。我可以協助規劃社群貼文、短影音腳本、電子名片與網站內容方向。",
  ],
  [
    "買房的頭期款大概要準備多少？",
    "一般自住首購建議準備房價 20%–30%，包含頭期款、契稅、印花稅、代書費與裝潢預備金。實際數字會依貸款條件與物件而有差異，可以先聊條件再評估。",
  ],
  [
    "你們的服務費怎麼算？",
    "房地產買賣的服務費依內政部規定以實際成交價按費率計算（賣方 4%、買方 2% 為上限，雙方可議）。Polltex 防霾紗窗依窗型與尺寸報價。實際費用會在諮詢時依需求說明清楚。",
  ],
  [
    "楊梅、埔心、富岡這幾個區域怎麼選？",
    "楊梅市區機能最完整、埔心離車站近通勤友善、富岡生活步調慢、幼獅工業區周邊租金親近。如果重視通勤選埔心，購物便利選楊梅，預算考量可看富岡或幼獅，可以依你的工作地點與生活習慣一起討論。",
  ],
  [
    "換屋該先買再賣，還是先賣再買？",
    "要看你的資金狀況與時間壓力。資金充足、有暫住地點可以「先買後賣」爭取選擇空間；需要賣屋資金才有頭期款建議「先賣後買」避免資金斷層。實際建議會依你的條件討論。",
  ],
  [
    "Polltex 防霾紗窗真的有效嗎？會不會影響通風？",
    "Polltex 是專為台灣氣候設計的防霾紗網，保留通風孔隙同時過濾 PM2.5、灰塵與部分蚊蟲。建議到展示中心實際看不同窗型與情境搭配，這樣比單看規格更貼近你的家。",
  ],
];

function readRoute() {
  const hash = decodeURIComponent(window.location.hash.replace(/^#\/?/, ""));
  if (hash.startsWith("listing/")) return { page: "listing", id: hash.replace("listing/", "") };
  if (hash === "listings") return { page: "listings" };
  if (hash === "polltex") return { page: "polltex" };
  return { page: "home" };
}

const homeSectionIds = new Set([
  "home",
  "latest",
  "services",
  "about",
  "experience",
  "cases",
  "process",
  "strengths",
  "faq",
  "contact",
]);

function scrollToHomeSection() {
  const id = decodeURIComponent(window.location.hash.replace(/^#\/?/, "")) || "home";
  if (!homeSectionIds.has(id)) return;
  requestAnimationFrame(() => {
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" });
  });
}

function go(hash) {
  window.location.hash = hash;
}

function App() {
  const [route, setRoute] = useState(readRoute);
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem("savedListings") || "[]"));
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    const onHashChange = () => {
      const nextRoute = readRoute();
      setRoute(nextRoute);
      if (nextRoute.page === "home") scrollToHomeSection();
    };
    window.addEventListener("hashchange", onHashChange);
    if (readRoute().page === "home") scrollToHomeSection();
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    localStorage.setItem("savedListings", JSON.stringify([...savedIds]));
  }, [savedIds]);

  const toggleSaved = (id) => {
    setSavedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      <a className="skip-link" href="#main">
        跳到主要內容
      </a>
      <Header route={route} />
      <main id="main">
        {route.page === "home" && (
          <HomePage savedIds={savedIds} toggleSaved={toggleSaved} />
        )}
        {route.page === "listings" && (
          <ListingsPage savedIds={savedIds} toggleSaved={toggleSaved} />
        )}
        {route.page === "listing" && (
          <ListingDetail
            listingId={route.id}
            savedIds={savedIds}
            toggleSaved={toggleSaved}
          />
        )}
        {route.page === "polltex" && <PolltexPage />}
      </main>
      <Footer />
      <MobileCta />
    </>
  );
}

function Header({ route }) {
  const isListings = route.page === "listings" || route.page === "listing";

  return (
    <header className="site-header">
      <a className="brand-mark" href="#home" aria-label="回到首頁">
        <span className="brand-symbol">DY</span>
        <span>
          <strong>蔡濬瑒</strong>
          <small>大瑒哥</small>
        </span>
      </a>
      <nav className="site-nav" aria-label="主要導覽">
        <a
          href="#home"
          className={route.page === "home" ? "active" : ""}
          aria-current={route.page === "home" ? "page" : undefined}
        >
          首頁
        </a>
        <a
          href="#listings"
          className={isListings ? "active" : ""}
          aria-current={isListings ? "page" : undefined}
        >
          最新物件
        </a>
        <a href="#services">服務項目</a>
        <a
          href="#polltex"
          className={route.page === "polltex" ? "active" : ""}
          aria-current={route.page === "polltex" ? "page" : undefined}
        >
          Polltex
        </a>
        <a href="#about">關於我</a>
        <a href="#faq">FAQ</a>
      </nav>
      <a className="nav-cta" href={contactLinks.line}>
        <MessageCircle size={18} aria-hidden="true" />
        LINE 諮詢
      </a>
    </header>
  );
}

function HomePage({ savedIds, toggleSaved }) {
  return (
    <>
      <Hero />
      <LatestListings savedIds={savedIds} toggleSaved={toggleSaved} />
      <AboutSection />
      <ServicesSection />
      <ExperienceSection />
      <CasesSection />
      <TimelineSection />
      <ProcessSection />
      <StrengthsSection />
      <FaqSection />
      <ContactSection />
    </>
  );
}

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-overlay" />
      <div className="hero-content page-shell">
        <p className="eyebrow">LOCAL LIFE ADVISOR / YANGMEI</p>
        <h1 className="hero-title">
          <span className="title-name">蔡濬瑒</span>
          <span className="title-divider" aria-hidden="true">｜</span>
          <span className="title-location">
            桃園楊梅在地生活顧問
          </span>
        </h1>
        <p className="hero-copy">
          從找房、換屋、置產，到改善居家空氣品質，我協助你把生活條件整理清楚，做出更完整的選擇。
        </p>
        <div className="hero-tags" aria-label="身份標籤">
          <span>常順地產 / 楊梅大順加盟店</span>
          <span>Polltex 防霾紗窗店長</span>
          <span>騰凰數位行銷創意總監</span>
        </div>
        <div className="hero-actions">
          <a className="primary-action" href={contactLinks.line}>
            <MessageCircle size={20} aria-hidden="true" />
            預約諮詢
          </a>
          <a className="secondary-action" href="#listings">
            查看最新物件
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function LatestListings({ savedIds, toggleSaved }) {
  return (
    <section className="section band-ink" id="latest">
      <div className="page-shell">
        <SectionHeader
          label="LATEST LISTINGS"
          title="最新楊梅推薦物件"
          copy="嚴選適合自住、換屋、置產與租賃需求的物件，先從生活條件出發，再判斷房子的價值。"
          action={{ label: "完整物件專區", href: "#listings" }}
        />
        <div className="listing-grid">
          {listings.slice(0, 6).map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              saved={savedIds.has(listing.id)}
              onToggleSaved={toggleSaved}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ListingCard({ listing, saved, onToggleSaved }) {
  return (
    <article className="listing-card">
      <div className="listing-media">
        <img
          src={listing.cover}
          alt={`${listing.title} 視覺示意`}
          loading="lazy"
          width="1200"
          height="760"
          decoding="async"
        />
        <button
          className={`icon-button save-button ${saved ? "saved" : ""}`}
          type="button"
          onClick={() => onToggleSaved(listing.id)}
          aria-label={saved ? "取消收藏物件" : "收藏物件"}
          aria-pressed={saved}
          title={saved ? "取消收藏" : "收藏這間"}
        >
          <Heart size={18} aria-hidden="true" />
        </button>
        <span className="listing-badge">{listing.transaction}</span>
      </div>
      <div className="listing-body">
        <div>
          <p className="listing-area">
            <MapPin size={16} aria-hidden="true" />
            {listing.area}
          </p>
          <h3>{listing.title}</h3>
        </div>
        <dl className="listing-specs">
          <div>
            <dt>價格</dt>
            <dd>{listing.price}</dd>
          </div>
          <div>
            <dt>格局</dt>
            <dd>{listing.layout}</dd>
          </div>
          <div>
            <dt>坪數</dt>
            <dd>{listing.size}</dd>
          </div>
        </dl>
        <div className="tag-row">
          {listing.tags.slice(0, 4).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <div className="card-actions">
          <button className="text-button" type="button" onClick={() => go(`listing/${listing.id}`)}>
            查看詳情
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          <a className="quiet-link" href={buildListingLineUrl(listing)}>
            LINE 詢問這間
          </a>
        </div>
      </div>
    </article>
  );
}

function AboutSection() {
  return (
    <section className="section band-carbon" id="about">
      <div className="page-shell two-column about-layout">
        <div>
          <SectionHeader
            label="ABOUT ME"
            title="我是蔡濬瑒，大家也可以叫我大瑒哥。"
            copy="我長期深耕桃園楊梅生活圈，從常順地產楊梅大順加盟店、Polltex 普特絲防霾紗窗，到數位行銷與在地商業經營，累積跨產業的實戰經驗。"
          />
          <p className="body-copy">
            我的服務不只是帶看房屋，而是協助客戶理解地段、產品、預算、生活需求與未來規劃。也透過 Polltex
            普特絲防霾紗窗展示與居家需求評估，讓更多家庭把窗戶、通風、灰塵、蚊蟲與空氣品質納入居住決策。
          </p>
          <p className="body-copy">
            同時，我以騰凰數位行銷創意總監、BNI 華地產白金分會資訊長與在地商業經營者的視角，持續運用 AI
            工具、短影音、社群經營、直播內容、網站架設與電子名片，打造更有效率的個人品牌與行銷流程。
          </p>
        </div>
        <div className="profile-panel" aria-label="個人品牌重點">
          <img
            className="profile-composite-photo"
            src="/assets/dayang-brand-hero.jpg"
            alt="蔡濬瑒個人品牌合成形象照"
            loading="lazy"
            width="1672"
            height="941"
            decoding="async"
          />
          <div className="profile-facts">
            <span>常順地產行銷顧問</span>
            <span>Polltex 店長</span>
            <span>騰凰數位行銷創意總監</span>
            <span>BNI 華地產白金分會資訊長</span>
            <span>功夫茶四維店店東長</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  return (
    <section className="section band-olive" id="services">
      <div className="page-shell">
        <SectionHeader
          label="SERVICES"
          title="三條服務線，統一成在地生活顧問。"
          copy="找房、住好、把服務說清楚。網站內容會避免變成三個不相關的事業，而是用生活決策邏輯串起來。"
        />
        <div className="service-grid">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article className="service-card" key={service.title}>
                <Icon size={28} aria-hidden="true" />
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <div className="tag-row">
                  {service.audience.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ExperienceSection() {
  const experiences = [
    ["常順地產 - 行銷顧問", "楊梅大順加盟店在地房產服務，區域市場理解、客戶需求分析與買賣租賃諮詢。"],
    ["Polltex 防霾紗窗 - 店長", "展示中心營運、產品說明、居家空氣品質溝通、現場接待與成交轉化。"],
    ["騰凰數位行銷 - 創意總監", "短影音腳本、社群貼文、電子名片、網站內容與直播素材規劃。"],
    ["BNI 華地產白金分會 - 資訊長", "協助商務交流、資訊整合與專業人脈串接，讓服務被更清楚地理解。"],
    ["功夫茶四維店 - 店東長", "在地門市經營、客戶接待、服務流程與品牌現場體驗管理。"],
  ];

  return (
    <section className="section band-ink" id="experience">
      <div className="page-shell">
        <SectionHeader
          label="EXPERIENCE"
          title="房產、居家生活與內容行銷的交集。"
        />
        <div className="timeline">
          {experiences.map(([title, copy], index) => (
            <article className="timeline-item" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CasesSection() {
  const cases = [
    {
      icon: Home,
      title: "楊梅首購族找房諮詢",
      need: "想在楊梅找適合自住的房子，但不清楚生活圈、預算與物件差異。",
      action: "整理預算條件、通勤需求、生活機能與未來家庭規劃，說明不同區域的優缺點。",
      value: "讓客戶更清楚知道適合自己的區域與物件類型，避免只看價格做決定。",
      metric: "首購族平均節省 2–3 個月決策時間",
      testimonial: "「第一次買房完全沒頭緒，大瑒哥用生活條件幫我釐清方向，最後選到埔心離車站走路 5 分鐘的房子，整個過程很安心。」",
    },
    {
      icon: Wind,
      title: "居家空氣品質需求評估",
      need: "家中灰塵與蚊蟲困擾，希望了解防霾紗窗是否適合。",
      action: "從窗型、使用環境、通風需求與家庭成員狀況出發，安排展示與說明。",
      value: "把產品功能轉成生活情境，讓客戶用需求而不是廣告做判斷。",
      metric: "服務客戶回饋空氣品質感受改善超過 80%",
      testimonial: "「家裡兩個過敏兒，裝完防霾紗窗後明顯減少打噴嚏的頻率，展示中心還能直接比較不同窗型，很值得。」",
    },
    {
      icon: Sparkles,
      title: "房仲個人品牌內容系統",
      need: "專業服務很多，但社群與網站上不容易被快速理解。",
      action: "規劃定位、短影音腳本、社群貼文、電子名片與網站內容架構。",
      value: "讓專業服務用更清楚、更有溫度的方式被看見。",
      metric: "輔導個案平均 3 個月內自然流量成長 2 倍",
      testimonial: "「原本發文都不知道寫什麼，大瑒哥幫我整理定位跟腳本範本，現在一週能穩定產出 3–5 支短影音。」",
    },
  ];

  return (
    <section className="section band-carbon" id="cases">
      <div className="page-shell">
        <SectionHeader
          label="SELECTED CASES"
          title="案例重點放在需求與解法，不只放照片。"
          copy="三個常見情境：自住需求、空氣品質、品牌內容。每個案例都附上客戶真實回饋與可量化的成效。"
        />
        <div className="case-grid">
          {cases.map((item) => {
            const Icon = item.icon;
            return (
              <article className="case-card" key={item.title}>
                <div className="case-header">
                  <Icon size={22} aria-hidden="true" className="case-icon" />
                  <h3>{item.title}</h3>
                </div>
                <dl>
                  <div>
                    <dt>客戶需求</dt>
                    <dd>{item.need}</dd>
                  </div>
                  <div>
                    <dt>我怎麼協助</dt>
                    <dd>{item.action}</dd>
                  </div>
                  <div>
                    <dt>價值</dt>
                    <dd>{item.value}</dd>
                  </div>
                </dl>
                <p className="case-metric">{item.metric}</p>
                <blockquote className="case-testimonial">
                  <p>{item.testimonial}</p>
                </blockquote>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const timelineEvents = [
  {
    year: "2018",
    title: "加入常順地產 楊梅大順加盟店",
    description: "桃園楊梅在地房仲起步，從地段、通勤、生活圈開始認識這個區域。",
    icon: Home,
  },
  {
    year: "2019",
    title: "通過不動產經紀人國家考試",
    description: "取得專業證照，把在地經驗轉成可被驗證的專業資格。",
    icon: ShieldCheck,
  },
  {
    year: "2020",
    title: "開設 Polltex 普特絲防霾紗窗 楊梅示範店",
    description: "跨足居家空氣品質，從窗型、通風、灰塵開始理解家。",
    icon: Wind,
  },
  {
    year: "2021",
    title: "加入 BNI 華地產白金分會",
    description: "進入商業引薦網絡，建立跨產業人脈與合作基礎。",
    icon: Building2,
  },
  {
    year: "2022",
    title: "創立 騰凰數位行銷",
    description: "結合 AI 工具與短影音，為在地商家做內容行銷。",
    icon: Sparkles,
  },
  {
    year: "2023",
    title: "BNI 華地產白金分會 資訊長",
    description: "負責分會數位內容與教育訓練，把科技導入商務引薦。",
    icon: ShieldCheck,
  },
  {
    year: "2024",
    title: "啟動 dayang.cc 個人品牌網站",
    description: "把房地產、空氣品質、AI 行銷三條業務線整合成單一窗口。",
    icon: ArrowRight,
  },
  {
    year: "2026",
    title: "完成個人品牌網站 SEO 優化",
    description: "搜尋「桃園楊梅房仲」能見度提升，OG 圖、JSON-LD、sitemap 一次到位。",
    icon: CheckCircle2,
  },
];

function TimelineSection() {
  return (
    <section className="section band-ink timeline-section" id="timeline">
      <div className="page-shell">
        <SectionHeader
          label="JOURNEY"
          title="從楊梅在地房仲，到跨界整合顧問。"
          copy="一段把房地產、空氣品質、AI 行銷串起來的歷程，重點是每一步都還在繼續往前。"
        />

        <div className="timeline-stats" aria-label="關鍵數字">
          <div className="timeline-stat">
            <strong>8+</strong>
            <span>年在地深耕</span>
          </div>
          <div className="timeline-stat">
            <strong>3</strong>
            <span>條跨界業務線</span>
          </div>
          <div className="timeline-stat">
            <strong>100+</strong>
            <span>BNI 商務引薦</span>
          </div>
        </div>

        <ol className="timeline" aria-label="蔡濬瑒生涯里程碑">
          {timelineEvents.map((event, index) => {
            const Icon = event.icon;
            const isLatest = index === timelineEvents.length - 1;
            return (
              <li
                key={event.year}
                className={`timeline-item ${isLatest ? "is-latest" : ""}`}
              >
                <div className="timeline-marker" aria-hidden="true">
                  <span className="timeline-dot" />
                </div>
                <article className="timeline-card">
                  <header className="timeline-card-header">
                    <span className="timeline-year">{event.year}</span>
                    <Icon size={18} aria-hidden="true" className="timeline-icon" />
                  </header>
                  <h3>{event.title}</h3>
                  <p>{event.description}</p>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function ProcessSection() {
  return (
    <section className="section band-olive" id="process">
      <div className="page-shell">
        <SectionHeader
          label="PROCESS"
          title="有方法的諮詢流程，降低決策焦慮。"
        />
        <div className="process-grid">
          {processSteps.map(([number, title, copy]) => (
            <article className="process-card" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function StrengthsSection() {
  const strengths = [
    ["在地市場判斷", "熟悉桃園楊梅生活圈、交通、商圈、住宅需求與客戶決策習慣。"],
    ["房產 × 居家生活整合", "不只理解交易，也把居住品質、空氣品質與家庭生活情境納入建議。"],
    ["品牌與銷售溝通能力", "從房仲服務到 Polltex 展示推廣，累積產品說明、客戶接待與品牌推廣能力。"],
    ["AI 與短影音行銷能力", "把專業內容轉化為更容易被看見的社群、短影音與網站素材。"],
    ["跨產業實戰經驗", "用更立體的視角看待客戶需求與商業機會。"],
    ["高信任度服務", "重視長期關係與在地口碑，讓客戶在重要決策中有人可以討論。"],
  ];

  return (
    <section className="section band-ink" id="strengths">
      <div className="page-shell">
        <SectionHeader label="WHY WORK WITH ME" title="讓人願意先問問看的信任感。" />
        <div className="strength-grid">
          {strengths.map(([title, copy]) => (
            <article className="mini-card" key={title}>
              <CheckCircle2 size={22} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqSection() {
  return (
    <section className="section band-carbon" id="faq">
      <div className="page-shell two-column faq-layout">
        <SectionHeader
          label="FAQ"
          title="先把常見疑慮講清楚。"
          copy="買房、賣房、租屋、防霾紗窗與個人品牌都可以先從需求整理開始。"
        />
        <div className="faq-list">
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function ListingsPage({ savedIds, toggleSaved }) {
  const [filters, setFilters] = useState({
    transaction: "全部",
    region: "全部",
    priceRange: "全部",
    layout: "全部",
    type: "全部",
    query: "",
  });

  const filteredListings = useMemo(() => {
    return listings.filter((listing) => {
      const matchesTransaction =
        filters.transaction === "全部" || listing.transaction === filters.transaction;
      const matchesRegion = filters.region === "全部" || listing.region === filters.region;
      const matchesPrice =
        filters.priceRange === "全部" ||
        listing.priceRange === filters.priceRange ||
        listing.price.includes(filters.priceRange);
      const matchesLayout =
        filters.layout === "全部" ||
        listing.layout.includes(filters.layout) ||
        listing.layout === filters.layout;
      const matchesType = filters.type === "全部" || listing.type === filters.type;
      const query = filters.query.trim();
      const matchesQuery =
        query.length === 0 ||
        [listing.title, listing.area, listing.description, ...listing.tags]
          .join(" ")
          .includes(query);
      return (
        matchesTransaction &&
        matchesRegion &&
        matchesPrice &&
        matchesLayout &&
        matchesType &&
        matchesQuery
      );
    });
  }, [filters]);

  return (
    <section className="page-view">
      <div className="page-shell">
        <PageTitle
          label="LISTINGS"
          title="房屋物件專區"
          copy="先用 mock data 建出可替換資料結構。後續接 Google Sheets、Notion、Airtable 或 Supabase 時，這些欄位可以直接延伸。"
        />
        <div className="listing-page-layout">
          <aside className="filter-panel" aria-label="物件篩選">
            <div className="filter-title">
              <SlidersHorizontal size={20} aria-hidden="true" />
              <strong>篩選條件</strong>
            </div>
            <label className="search-field">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">搜尋物件</span>
              <input
                value={filters.query}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, query: event.target.value }))
                }
                placeholder="搜尋區域、標籤或特色"
              />
            </label>
            <FilterSelect
              label="交易類型"
              value={filters.transaction}
              options={filterOptions.transactions}
              onChange={(transaction) => setFilters((current) => ({ ...current, transaction }))}
            />
            <FilterSelect
              label="區域"
              value={filters.region}
              options={filterOptions.regions}
              onChange={(region) => setFilters((current) => ({ ...current, region }))}
            />
            <FilterSelect
              label="價格"
              value={filters.priceRange}
              options={filterOptions.priceRanges}
              onChange={(priceRange) => setFilters((current) => ({ ...current, priceRange }))}
            />
            <FilterSelect
              label="格局"
              value={filters.layout}
              options={filterOptions.layouts}
              onChange={(layout) => setFilters((current) => ({ ...current, layout }))}
            />
            <FilterSelect
              label="物件類型"
              value={filters.type}
              options={filterOptions.types}
              onChange={(type) => setFilters((current) => ({ ...current, type }))}
            />
            <button
              className="secondary-action full-width"
              type="button"
              onClick={() =>
                setFilters({
                  transaction: "全部",
                  region: "全部",
                  priceRange: "全部",
                  layout: "全部",
                  type: "全部",
                  query: "",
                })
              }
            >
              <X size={18} aria-hidden="true" />
              清除篩選
            </button>
          </aside>

          <div>
            <div className="result-bar">
              <span>
                <Filter size={18} aria-hidden="true" />
                {filteredListings.length} 筆符合條件
              </span>
              <a href={buildLineTextUrl("大瑒哥您好，我目前找不到適合的物件，想請你協助整理需求並推薦。")}>
                找不到適合的，直接諮詢
              </a>
            </div>
            <div className="listing-grid">
              {filteredListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  saved={savedIds.has(listing.id)}
                  onToggleSaved={toggleSaved}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FilterSelect({ label, value, options, onChange }) {
  return (
    <label className="filter-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function ListingDetail({ listingId, savedIds, toggleSaved }) {
  const listing = listings.find((item) => item.id === listingId) || listings[0];
  const [activeImage, setActiveImage] = useState(0);
  const related = listings
    .filter((item) => item.id !== listing.id && (item.region === listing.region || item.type === listing.type))
    .slice(0, 3);

  useEffect(() => setActiveImage(0), [listing.id]);

  return (
    <section className="page-view detail-view">
      <div className="page-shell">
        <button className="back-button" type="button" onClick={() => go("listings")}>
          <ChevronLeft size={18} aria-hidden="true" />
          回物件列表
        </button>
        <div className="detail-hero">
          <div className="gallery">
            <img
              src={listing.gallery[activeImage]}
              alt={`${listing.title} 圖片 ${activeImage + 1}`}
              width="1200"
              height="760"
              decoding="async"
              fetchpriority="high"
            />
            <div className="gallery-controls">
              <button
                className="icon-button"
                type="button"
                onClick={() =>
                  setActiveImage((current) =>
                    current === 0 ? listing.gallery.length - 1 : current - 1,
                  )
                }
                aria-label="上一張"
                title="上一張"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                className="icon-button"
                type="button"
                onClick={() =>
                  setActiveImage((current) => (current + 1) % listing.gallery.length)
                }
                aria-label="下一張"
                title="下一張"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="thumb-row">
              {listing.gallery.map((image, index) => (
                <button
                  type="button"
                  key={image}
                  onClick={() => setActiveImage(index)}
                  className={index === activeImage ? "active" : ""}
                  aria-label={`查看第 ${index + 1} 張圖片`}
                  aria-pressed={index === activeImage}
                >
                  <img src={image} alt="" loading="lazy" width="120" height="76" decoding="async" />
                </button>
              ))}
            </div>
          </div>
          <div className="detail-summary">
            <p className="eyebrow">PROPERTY DETAIL</p>
            <h1>{listing.title}</h1>
            <p>{listing.description}</p>
            <div className="tag-row">
              {listing.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <div className="detail-actions">
              <a className="primary-action" href={buildListingLineUrl(listing)}>
                <MessageCircle size={20} aria-hidden="true" />
                LINE 詢問這間
              </a>
              <button
                className={`secondary-action ${savedIds.has(listing.id) ? "is-saved" : ""}`}
                type="button"
                onClick={() => toggleSaved(listing.id)}
                aria-pressed={savedIds.has(listing.id)}
              >
                <Heart size={18} aria-hidden="true" />
                {savedIds.has(listing.id) ? "已收藏" : "收藏這間"}
              </button>
            </div>
          </div>
        </div>

        <div className="detail-grid">
          <InfoBlock
            title="物件重點"
            items={[
              ["價格", listing.price],
              ["區域", listing.area],
              ["坪數", listing.size],
              ["格局", listing.layout],
              ["樓層", listing.floor],
              ["屋齡", listing.age],
              ["車位", listing.parking],
              ["用途", listing.purpose],
            ]}
          />
          <article className="insight-card">
            <Sparkles size={24} aria-hidden="true" />
            <h2>大瑒哥觀點</h2>
            <p>{listing.insight}</p>
          </article>
          <article className="mini-section">
            <h2>生活圈介紹</h2>
            <ul className="check-list">
              {listing.neighborhood.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
          <article className="mini-section">
            <h2>適合族群</h2>
            <div className="tag-row">
              {listing.audience.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </article>
        </div>

        <article className="polltex-bridge">
          <img
            src="/assets/polltex-window.png"
            alt="窗戶與防霾紗窗視覺示意"
            loading="lazy"
            width="1200"
            height="760"
            decoding="async"
          />
          <div>
            <p className="eyebrow">LIVING QUALITY</p>
            <h2>居住品質加分建議</h2>
            <p>
              除了地段、價格與格局，窗戶、通風、採光、灰塵與蚊蟲狀況，也會影響長期居住品質。如果你正在看房或準備裝潢，也可以同步了解 Polltex
              普特絲防霾紗窗的應用方式。
            </p>
            <div className="card-actions">
              <button className="text-button" type="button" onClick={() => go("polltex")}>
                了解防霾紗窗
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <a
                className="quiet-link"
                href={buildLineTextUrl("大瑒哥您好，我正在看房或準備裝潢，想一起諮詢居家環境與 Polltex 防霾紗窗。")}
              >
                一起諮詢居家環境
              </a>
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <section className="related-section">
            <SectionHeader label="RELATED" title="相關推薦物件" />
            <div className="listing-grid compact">
              {related.map((item) => (
                <ListingCard
                  key={item.id}
                  listing={item}
                  saved={savedIds.has(item.id)}
                  onToggleSaved={toggleSaved}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </section>
  );
}

function InfoBlock({ title, items }) {
  return (
    <article className="info-block">
      <h2>{title}</h2>
      <dl>
        {items.map(([term, detail]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

function PolltexPage() {
  const features = [
    ["防霾機能", "協助降低室外懸浮微粒、灰塵進入室內的機會。"],
    ["保留通風", "在維持空氣流動的同時，提升窗戶的防護機能。"],
    ["減少蚊蟲干擾", "兼具紗窗基礎防蚊功能，提升居家舒適度。"],
    ["適合家庭使用", "適合重視空氣品質、有小孩、長輩、寵物或過敏族群的家庭進一步了解。"],
    ["展示中心體驗", "可透過現場展示與說明，了解不同窗型與居家情境的搭配方式。"],
  ];

  const situations = [
    "家中靠近大馬路",
    "灰塵容易進入室內",
    "家裡有小孩或長輩",
    "想減少蚊蟲",
    "重視通風與空氣品質",
    "正在裝潢或換屋",
  ];

  return (
    <section className="page-view">
      <div className="polltex-hero">
        <div className="page-shell two-column">
          <div>
            <p className="eyebrow">POLLTEX SHOWROOM</p>
            <h1>Polltex 普特絲防霾紗窗</h1>
            <p>
              房子不只是買下來，更要住得舒服、乾淨、安心。從 PM2.5、灰塵、蚊蟲到通風需求，為你的居家環境提供更細緻的防護選擇。
            </p>
            <div className="hero-actions">
              <a className="primary-action" href="#polltex-form">
                <CalendarCheck size={20} aria-hidden="true" />
                預約展示諮詢
              </a>
              <button className="secondary-action" type="button" onClick={() => go("listings")}>
                搭配看房評估
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
          <img
            className="polltex-visual"
            src="/assets/polltex-window.png"
            alt="窗戶防護視覺示意"
            width="1200"
            height="760"
            decoding="async"
            fetchpriority="high"
          />
        </div>
      </div>

      <div className="page-shell polltex-content">
        <SectionHeader
          label="FEATURES"
          title="用保守精準的方式說明產品價值。"
          copy="避免使用百分之百阻隔、保證健康、治療過敏等過度承諾，實際效果仍需依官方規格、環境條件與安裝狀況判斷。"
        />
        <div className="feature-grid">
          {features.map(([title, copy]) => (
            <article className="mini-card" key={title}>
              <ShieldCheck size={22} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>

        <div className="two-column polltex-lower">
          <article className="mini-section">
            <h2>適合這些家庭</h2>
            <ul className="check-list">
              {situations.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
          <article className="mini-section">
            <h2>安裝諮詢流程</h2>
            <ol className="number-list">
              <li>初步諮詢：了解窗戶尺寸、使用環境與需求。</li>
              <li>窗型評估：確認窗型、安裝方式與適合配置。</li>
              <li>現場說明：展示產品機能與使用方式。</li>
              <li>報價與安排：依尺寸、數量與施工條件提供建議。</li>
              <li>安裝與後續服務：說明清潔、保養與注意事項。</li>
            </ol>
          </article>
        </div>

        <div className="two-column faq-layout">
          <SectionHeader label="POLLTEX FAQ" title="先了解，再判斷是否適合。" />
          <div className="faq-list">
            <details>
              <summary>防霾紗窗可以完全阻隔 PM2.5 嗎？</summary>
              <p>實際效果需依產品規格、環境條件與安裝狀況判斷，建議以官方資料與現場說明為準。</p>
            </details>
            <details>
              <summary>會不會影響通風？</summary>
              <p>設計會兼顧防護與通風，但實際感受會與窗型、環境、風向有關。</p>
            </details>
            <details>
              <summary>可以先看展示再決定嗎？</summary>
              <p>可以，建議先到展示中心了解產品特性，再依照居家需求評估。</p>
            </details>
            <details>
              <summary>可以跟看房服務一起諮詢嗎？</summary>
              <p>可以。如果正在看房、換屋或裝潢，也可以一起討論居家空氣品質與窗戶配置。</p>
            </details>
          </div>
        </div>

        <ContactSection id="polltex-form" compact defaultNeed="想了解 Polltex 普特絲" />
      </div>
    </section>
  );
}

function ContactSection({ id = "contact", compact = false, defaultNeed = "" }) {
  return (
    <section className={`section contact-section ${compact ? "compact-contact" : "band-olive"}`} id={id}>
      <div className="page-shell two-column contact-layout">
        <div>
          <p className="eyebrow">LET'S TALK</p>
          <h2>正在找房、賣房、置產，或想改善居家空氣品質？</h2>
          <p>
            我可以先從你的需求開始，提供清楚、實際、不強迫的諮詢。可透過 LINE 或電話聯絡，先把找房、賣房、置產、防霾紗窗或品牌行銷需求整理清楚。
          </p>
          <div className="contact-methods">
            <a href={contactLinks.line}>
              <MessageCircle size={20} aria-hidden="true" />
              LINE：{contactInfo.lineId}
            </a>
            <a href={contactLinks.phone}>
              <Phone size={20} aria-hidden="true" />
              電話：{contactInfo.phone}
            </a>
            <span>服務區域：桃園楊梅、南桃園生活圈</span>
          </div>
        </div>
        <ContactForm defaultNeed={defaultNeed} />
      </div>
    </section>
  );
}

function ContactForm({ defaultNeed = "" }) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [lineUrl, setLineUrl] = useState("");
  const [need, setNeed] = useState(defaultNeed || serviceOptions[0]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const fields = {
      name: formData.get("name") || "",
      phone: formData.get("phone") || "",
      line: formData.get("line") || "",
      need,
      memo: formData.get("memo") || "",
      time: formData.get("time") || "",
    };
    const nextLineUrl = buildLineMessageUrl(fields);
    setLineUrl(nextLineUrl);

    // 背景送出到 Formspree（同步寄信給老蔡 Email）
    // 即使失敗也不影響客戶開 LINE — LINE 才是主要聯絡方式
    const isFormspreeConfigured =
      FORMSPREE_ENDPOINT && !FORMSPREE_ENDPOINT.includes("YOUR_FORM_ID");

    if (isFormspreeConfigured) {
      try {
        const response = await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(event.currentTarget),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
      } catch (err) {
        // 靜默失敗：Email 沒送出去，但 LINE 仍會開啟
        console.warn("[ContactForm] Email 備援送出失敗:", err.message);
      }
    }

    setSubmitting(false);
    setSubmitted(true);

    // 延遲 300ms 讓 success 訊息先渲染再開 LINE
    setTimeout(() => {
      window.open(nextLineUrl, "_blank", "noopener,noreferrer");
    }, 300);
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      {submitted && (
        <div className="form-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          已幫你整理成 LINE 訊息。若沒有自動開啟 LINE，請按下方按鈕。
        </div>
      )}
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <label>
        姓名
        <input name="name" placeholder="請輸入姓名" required autoComplete="name" />
      </label>
      <label>
        電話
        <input name="phone" type="tel" placeholder="請輸入電話" required autoComplete="tel" />
      </label>
      <label>
        LINE ID
        <input name="line" placeholder="方便聯絡的 LINE ID" autoComplete="username" />
      </label>
      <label>
        服務需求
        <select name="need" value={need} onChange={(event) => setNeed(event.target.value)}>
          {serviceOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label>
        預算或需求說明
        <textarea name="memo" rows="4" placeholder="例如區域、預算、房型、窗戶數量或想解決的問題" />
      </label>
      <label>
        方便聯絡時間
        <input name="time" placeholder="例如平日晚上、週末下午" />
      </label>
      <button className="primary-action full-width" type="submit" disabled={submitting}>
        <MessageCircle size={20} aria-hidden="true" />
        {submitting ? "整理中..." : "整理成 LINE 訊息"}
      </button>
      {lineUrl && (
        <a className="secondary-action full-width" href={lineUrl} target="_blank" rel="noreferrer">
          <MessageCircle size={20} aria-hidden="true" />
          開啟 LINE 傳送
        </a>
      )}
    </form>
  );
}

function SectionHeader({ label, title, copy, action }) {
  return (
    <div className="section-header">
      <div>
        <p className="eyebrow">{label}</p>
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      {action && (
        <a className="section-link" href={action.href}>
          {action.label}
          <ArrowRight size={18} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

function PageTitle({ label, title, copy }) {
  return (
    <header className="page-title">
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      <p>{copy}</p>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">網站資訊</h2>
      <div className="page-shell footer-grid">
        <section className="footer-brand">
          <a className="brand-mark" href="#home" aria-label="回到首頁">
            <span className="brand-symbol">DY</span>
            <span>
              <strong>蔡濬瑒</strong>
              <small>大瑒哥</small>
            </span>
          </a>
          <p className="footer-tagline">
            桃園楊梅在地生活顧問，協助你把生活條件整理清楚，做出更完整的選擇。
          </p>
          <ul className="footer-roles" aria-label="服務身份">
            <li><Home size={14} aria-hidden="true" /> 常順地產楊梅大順加盟店</li>
            <li><Wind size={14} aria-hidden="true" /> Polltex 普特絲防霾紗窗店長</li>
            <li><Sparkles size={14} aria-hidden="true" /> 騰凰數位行銷創意總監</li>
            <li><ShieldCheck size={14} aria-hidden="true" /> BNI 華地產白金分會資訊長</li>
          </ul>
        </section>

        <section className="footer-col">
          <h3>服務項目</h3>
          <ul>
            <li><a href="#services">房地產顧問</a></li>
            <li><a href="#polltex">Polltex 防霾紗窗</a></li>
            <li><a href="#services">AI 行銷內容策劃</a></li>
            <li><a href="#listings">最新物件</a></li>
          </ul>
        </section>

        <section className="footer-col">
          <h3>服務區域</h3>
          <ul>
            <li><MapPin size={14} aria-hidden="true" /> 楊梅區（埔心、富岡、楊明）</li>
            <li><MapPin size={14} aria-hidden="true" /> 新屋區、觀音區</li>
            <li><MapPin size={14} aria-hidden="true" /> 中壢、平鎮（特定社區）</li>
          </ul>
        </section>

        <section className="footer-col">
          <h3>聯絡資訊</h3>
          <ul className="footer-contact">
            <li>
              <Phone size={14} aria-hidden="true" />
              <a href="tel:0928776755">0928-776-755</a>
            </li>
            <li>
              <MessageCircle size={14} aria-hidden="true" />
              <a href={contactLinks.line} target="_blank" rel="noreferrer">LINE：@931aeinu</a>
            </li>
            <li>
              <CalendarCheck size={14} aria-hidden="true" />
              營業時間：週一至週六 09:00–21:00
            </li>
          </ul>
          <a className="primary-action full-width" href={contactLinks.line}>
            <MessageCircle size={18} aria-hidden="true" />
            立即 LINE 諮詢
          </a>
        </section>
      </div>

      <div className="footer-bottom">
        <div className="page-shell footer-bottom-row">
          <p>© {new Date().getFullYear()} 蔡濬瑒（大瑒哥）｜桃園楊梅在地生活顧問</p>
          <ul className="footer-legal" aria-label="法律資訊">
            <li>統一編號：（依實際營業登記填寫）</li>
            <li>
              <a href="#privacy">隱私權政策</a>
            </li>
            <li>
              <a href="#terms">服務條款</a>
            </li>
          </ul>
          <p className="footer-credit">Built with Vite + React</p>
        </div>
      </div>
    </footer>
  );
}

function MobileCta() {
  return (
    <nav className="mobile-cta" aria-label="快速聯絡">
      <a href={contactLinks.line}>
        <MessageCircle size={18} aria-hidden="true" />
        LINE 諮詢
      </a>
      <a href={contactLinks.phone}>
        <Phone size={18} aria-hidden="true" />
        電話聯絡
      </a>
    </nav>
  );
}

export default App;
