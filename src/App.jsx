import { lazy, Suspense, useEffect, useRef, useState } from "react";
import GradientText from "./components/GradientText";
import Iridescence from "./components/Iridescence";
import Masonry from "./components/Masonry";

const Lanyard = lazy(() => import("./components/Lanyard"));

const contacts = {
  phone: "135-0971-0935",
  phoneHref: "tel:13509710935",
  email: "joge5052@hotmail.com",
  wechat: "joge5052-77",
};

const IDENTITY_AUTO_ROTATE_MS = 5000;
const IRIDESCENCE_COLOR = [0.5, 0.6, 0.8];
const DEFERRED_IMAGE_PLACEHOLDER =
  "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

const lyricSections = [
  {
    start: 6,
    end: 19,
    lines: [
      "轻轻推开慧源的大门",
      "慢慢点亮职业星辰",
      "看看人生的舞台",
      "慧源连接你梦想的每一程",
    ],
  },
  {
    start: 19,
    end: 33,
    lines: ["合规筑牢根基", "守护每份信任", "让所有稳妥的保障", "如春风暖入心"],
  },
  {
    start: 34,
    end: 48,
    lines: [
      "抬头望见成长的路径",
      "数智赋能创新远景",
      "用心响应新时代",
      "人才的流动与高质量的发展",
    ],
  },
  {
    start: 48,
    end: 62,
    lines: [
      "用好工赢未来",
      "点燃用工热忱",
      "使专业服务化成光",
      "照亮前方的笃定",
    ],
  },
  {
    start: 64,
    end: 90,
    lines: [
      "“慧”聚你的热情",
      "伸出你双手",
      "慧源拥抱着你的梦",
      "慧源拥有你真心的面孔",
      "让我们的耕耘",
      "汇聚成蓬勃的力量",
      "为未来献出虔诚的匠心",
    ],
  },
];

const lyricWeight = (text) =>
  Math.max(5, [...text.replace(/[，。！？、“”‘’\s]/g, "")].length + 2);

const audioLyrics = lyricSections.flatMap((section) => {
  const weights = section.lines.map(lyricWeight);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let cursor = section.start;

  return section.lines.map((text, index) => {
    const time = Number(cursor.toFixed(2));
    cursor += ((section.end - section.start) * weights[index]) / totalWeight;
    return {
      time,
      end: Number(Math.min(cursor, section.end).toFixed(2)),
      text,
    };
  });
});

const navItems = [
  ["角色", "home"],
  ["项目经历", "experience"],
  ["作品-AIGC内容生成", "capabilities"],
  ["作品-新媒体运营", "projects"],
];

const experienceGroups = [
  {
    id: "consumer",
    type: "商业零售",
    route: "To C",
    summary:
      "熟悉太原消费市场，积累本地政商合作资源，学习用系统性思维解决问题",
    gallery: [
      {
        name: "北美新天地",
        src: "./assets/experience/north-america-new-world.webp",
      },
      {
        name: "中正天街",
        src: "./assets/experience/zhongzheng-street.webp",
      },
      {
        name: "百花谷",
        src: "./assets/experience/baihuagu.webp",
      },
    ],
  },
  {
    id: "manufacturing",
    type: "制造业",
    route: "TO B",
    summary:
      "在智能物流装备行业重构品牌体系，主导CE-MAT2023国际展会，统筹供应链上下游企业协同生产质控和标准化建设",
    gallery: {
      photo: {
        src: "./assets/experience/hannover-expo.webp",
        alt: "汉诺威国际物流展展台照片",
      },
      qr: {
        src: "./assets/experience/hannover-expo-qr.png",
        label: "扫码回顾展会现场",
      },
    },
  },
  {
    id: "service",
    type: "服务业",
    route: "TO B",
    summary:
      "主攻内容运营与合规管理，推动人力资源服务产品从公域触达到线索转化",
    gallery: [
      {
        name: "退休代办",
        src: "./assets/experience/retirement-service.webp",
      },
      {
        name: "直播带岗",
        src: "./assets/experience/live-recruiting.webp",
      },
      {
        name: "用工管理",
        src: "./assets/experience/workforce-management.webp",
      },
      {
        name: "企业记录片",
        src: "./assets/experience/enterprise-documentary.webp",
      },
    ],
  },
];

const projects = [
  {
    id: "account-showcase",
    index: "02",
    title: "账号展示",
    showcase: "accounts",
    gallery: [
      {
        src: "./assets/projects/account-01.webp",
        alt: "慧源人力资源集团公众号账号展示",
      },
      {
        src: "./assets/projects/account-02.webp",
        alt: "慧源人力资源公众号账号展示",
      },
      {
        src: "./assets/projects/account-03.webp",
        alt: "慧源人力资源抖音账号展示",
      },
    ],
    className: "project--account project--showcase",
  },
  {
    id: "viral-content",
    index: "03",
    title: "爆款内容",
    showcase: "viral",
    gallery: [
      {
        image: "./assets/projects/viral-01.webp",
        aspect: 480 / 1044,
        alt: "汾阳酿酒工招聘爆款内容",
        metric: "15.1w",
        metricLabel: "播放",
      },
      {
        image: "./assets/projects/viral-02.webp",
        aspect: 480 / 1044,
        alt: "酿酒工招聘爆款内容",
        metric: "9.0w",
        metricLabel: "播放",
      },
      {
        image: "./assets/projects/viral-03.webp",
        aspect: 480 / 1044,
        alt: "山西职工医保爆款内容",
        metric: "2085",
        metricLabel: "分享",
      },
      {
        image: "./assets/projects/viral-04.webp",
        aspect: 480 / 1044,
        alt: "无犯罪记录证明网上申请爆款内容",
        metric: "639",
        metricLabel: "收藏",
      },
    ],
    className: "project--viral-top project--showcase",
  },
  {
    id: "visual-design",
    index: "01",
    title: "视觉设计",
    showcase: "masonry",
    gallery: [
      {
        id: "poster-01",
        img: "./assets/projects/posters/poster-01.webp",
        aspect: 1600 / 900,
        row: 1,
        order: 1,
        alt: "同学你好校企合作开放日海报",
      },
      {
        id: "poster-02",
        img: "./assets/projects/posters/poster-02.webp",
        aspect: 420 / 746,
        row: 2,
        order: 1,
        alt: "元宵猜灯谜海报",
      },
      {
        id: "poster-03",
        img: "./assets/projects/posters/poster-03.webp",
        aspect: 2,
        row: 2,
        order: 2,
        alt: "晋见未来慧启新生人才发展创新大赛海报",
      },
      {
        id: "poster-04",
        img: "./assets/projects/posters/poster-04.webp",
        aspect: 306 / 544,
        row: 1,
        order: 2,
        alt: "中秋节海报",
      },
      {
        id: "poster-05",
        img: "./assets/projects/posters/poster-05.webp",
        aspect: 350 / 762,
        row: 2,
        order: 3,
        alt: "五一劳动节海报",
      },
      {
        id: "poster-07",
        img: "./assets/projects/posters/poster-07.webp",
        aspect: 1600 / 832,
        row: 1,
        order: 3,
        alt: "人力资源服务大讲堂海报",
      },
      {
        id: "poster-08",
        img: "./assets/projects/posters/poster-08.webp",
        aspect: 314 / 592,
        row: 1,
        order: 4,
        alt: "携手慧源职场远征招聘海报",
      },
      {
        id: "poster-09",
        img: "./assets/projects/posters/poster-09.webp",
        aspect: 444 / 2612,
        spanRows: 2,
        maxHeight: 430,
        alt: "退休人员资格认证流程长图",
      },
      {
        id: "poster-10",
        img: "./assets/projects/posters/poster-10.webp",
        aspect: 176 / 282,
        row: 2,
        order: 4,
        alt: "女神节海报",
      },
    ],
    className: "project--full project--showcase",
  },
];

projects.sort((a, b) => Number(a.index) - Number(b.index));

const identities = [
  {
    id: "marketing",
    index: "01",
    label: "MARKETING",
    script: "Marketing",
    name: "市场营销",
    themes: ["品牌可见度", "价值认同", "用户增长"],
    profession: "Marketing | By profession",
    statement: "被看见，是一切的开始",
    english: "Be visible",
    description:
      "我理解的营销，不是争夺更多注意力，而是让品牌价值被准确地看见，并被真正认同。",
    image: {
      src: "./assets/identities/marketing-refined-790.webp",
      srcSet:
        "./assets/identities/marketing-refined-480.webp 480w, ./assets/identities/marketing-refined-790.webp 790w",
      preview: "./assets/identities/marketing-refined-480.webp",
      sizes:
        "(max-width: 900px) 92vw, (max-width: 1180px) 56vw, min(49vw, 840px)",
      thumb: "./assets/identities/marketing-refined-thumb.webp",
      width: 790,
      height: 1700,
      thumbHeight: 275,
    },
    accent: "#BE3455",
  },
  {
    id: "creator",
    index: "02",
    label: "CREATOR",
    script: "Creator",
    name: "内容创意",
    themes: ["需求洞察", "视觉表达", "AIGC 创作"],
    profession: "Creator | By nature",
    statement: "创意自有生命力",
    english: "Keep creating",
    description:
      "我理解的创意，不是等待灵光一现，而是让内容在持续生成、重组与表达中保持生命力。",
    image: {
      src: "./assets/identities/creator-refined-733.webp",
      srcSet:
        "./assets/identities/creator-refined-480.webp 480w, ./assets/identities/creator-refined-733.webp 733w",
      preview: "./assets/identities/creator-refined-480.webp",
      sizes:
        "(max-width: 900px) 101vw, (max-width: 1180px) 64vw, 55vw",
      thumb: "./assets/identities/creator-refined-thumb.webp",
      width: 733,
      height: 1600,
      thumbHeight: 279,
    },
    accent: "#E7C447",
  },
  {
    id: "builder",
    index: "03",
    label: "BUILDER",
    script: "Builder",
    name: "团队协同",
    themes: ["AI工作流设计", "数据驱动组织提效"],
    profession: "Builder | In collaboration",
    statement: "用数据反哺业务，关注用户增长",
    english: "Collaborative solidarity",
    description:
      "我理解的协同，是让数据、工具和人彼此连接，让创意更轻地进入业务，也让增长被持续验证。",
    image: {
      src: "./assets/identities/builder-refined-586.webp",
      srcSet:
        "./assets/identities/builder-refined-480.webp 480w, ./assets/identities/builder-refined-586.webp 586w",
      preview: "./assets/identities/builder-refined-480.webp",
      sizes:
        "(max-width: 900px) 95vw, (max-width: 1180px) 60vw, 52vw",
      thumb: "./assets/identities/builder-refined-thumb.webp",
      width: 586,
      height: 1600,
      thumbHeight: 349,
    },
    accent: "#0F8491",
  },
  {
    id: "explorer",
    index: "04",
    label: "EXPLORER",
    script: "Explorer",
    name: "项目管理",
    themes: ["商业判断", "模式迭代", "开放探索"],
    profession: "Explorer | By practice",
    statement: "永远关注开放和变化，有商业化能力",
    english: "Stay bright",
    description:
      "我理解的项目主理，是在开放和变化中保持判断，把新的可能一步步推进成可验证的商业结果。",
    image: {
      src: "./assets/identities/explorer-refined-960.webp",
      srcSet:
        "./assets/identities/explorer-refined-480.webp 480w, ./assets/identities/explorer-refined-960.webp 960w, ./assets/identities/explorer-refined-1180.webp 1180w",
      preview: "./assets/identities/explorer-refined-480.webp",
      sizes:
        "(max-width: 900px) 88vw, (max-width: 1180px) 53vw, 46vw",
      thumb: "./assets/identities/explorer-refined-thumb.webp",
      width: 960,
      height: 1383,
      thumbHeight: 184,
    },
    accent: "#C98F96",
  },
];

const capabilities = [
  {
    id: "aigc-video",
    index: "01",
    title: "AIGC视频生成",
    tags: ["文生视频", "图生视频", "实拍+AI混制"],
    cover: "./assets/aigc-video-generation-cover.jpg",
    video: "./assets/aigc-video-generation.mp4",
    className: "capability--video",
  },
  {
    id: "aigc-audio",
    title: "AIGC音频生成",
    tags: ["声音克隆", "原创司歌BGM制作", "AI配音"],
    audio: "./assets/aigc-audio-generation.mp3",
    className: "capability--medium capability--audio",
  },
  {
    id: "cross-team-workflow",
    title: "AIGC跨部门工作流协同",
    tags: ["文本整理", "智能任务分发", "数据复盘"],
    carouselInterval: 2000,
    carousel: [
      {
        src: "./assets/workflow/text-organization.webp",
        alt: "文本整理",
      },
      {
        src: "./assets/workflow/smart-task-distribution.webp",
        alt: "智能任务分发",
      },
      {
        src: "./assets/workflow/data-review.webp",
        alt: "数据复盘",
      },
    ],
    className: "capability--medium capability--carousel",
  },
  {
    id: "multimodal-applications",
    title: "AIGC多模态应用",
    tags: ["会议纪要", "任务提醒", "网站开发", "图文迭代", "虚拟现实", "GEO"],
    carousel: [
      {
        src: "./assets/workflow/multimodal-meeting-notes.webp",
        alt: "会议纪要",
      },
      {
        src: "./assets/workflow/multimodal-task-reminder.webp",
        alt: "任务提醒",
      },
      {
        src: "./assets/workflow/multimodal-website-dev.webp",
        alt: "网站开发",
      },
      {
        src: "./assets/workflow/multimodal-content-iteration.webp",
        alt: "图文迭代",
      },
      {
        src: "./assets/workflow/multimodal-vr.webp",
        alt: "虚拟现实",
      },
      {
        src: "./assets/workflow/multimodal-geo.webp",
        alt: "GEO",
      },
    ],
    className: "capability--third capability--carousel",
  },
  {
    id: "aigc-video-production",
    title: "AIGC视频混制",
    tags: [],
    cover: "./assets/workflow/aigc-video-production-poster.jpg",
    video: "./assets/workflow/aigc-video-production.mp4",
    className: "capability--third capability--film",
  },
  {
    id: "ai-tool-mastery",
    title: "AI工具掌握",
    tags: ["我的AI搭子"],
    tools: [
      { name: "Codex", logo: "./assets/tools/codex.webp" },
      { name: "WorkBuddy", logo: "./assets/tools/workbuddy.webp" },
      { name: "Canva", logo: "./assets/tools/canva.webp" },
      { name: "即梦", logo: "./assets/tools/jimeng.webp" },
      { name: "Suno", logo: "./assets/tools/suno.webp" },
      { name: "千问", logo: "./assets/tools/qwen.webp" },
    ],
    className: "capability--third capability--tools",
  },
];

function ArrowDown() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v17M5.5 13.5 12 20l6.5-6.5" />
    </svg>
  );
}

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19 19 5M8 5h11v11" />
    </svg>
  );
}

function StageArrow({ direction }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {direction === "previous" ? (
        <path d="M19 12H5M10 7l-5 5 5 5" />
      ) : (
        <path d="M5 12h14M14 7l5 5-5 5" />
      )}
    </svg>
  );
}

function hexToRgbChannels(hex) {
  const value = hex.replace("#", "");
  const normalized =
    value.length === 3
      ? value
          .split("")
          .map((character) => character + character)
          .join("")
      : value;
  return [0, 2, 4]
    .map((offset) => Number.parseInt(normalized.slice(offset, offset + 2), 16))
    .join(", ");
}

function MagicBentoButton({
  className,
  glowColor,
  active = false,
  onSelect,
  ariaLabel,
  ariaCurrent,
  children,
}) {
  const buttonRef = useRef(null);
  const particlesRef = useRef([]);
  const particleTimersRef = useRef([]);
  const glowRgb = hexToRgbChannels(glowColor);

  const clearParticles = () => {
    particleTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    particleTimersRef.current = [];
    particlesRef.current.forEach((particle) => {
      particle.getAnimations().forEach((animation) => animation.cancel());
      particle.remove();
    });
    particlesRef.current = [];
  };

  useEffect(() => clearParticles, []);

  const updateGlow = (event) => {
    const button = buttonRef.current;
    if (!button) return;

    const rect = button.getBoundingClientRect();
    const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width);
    const y = Math.min(Math.max(event.clientY - rect.top, 0), rect.height);
    button.style.setProperty("--glow-x", `${(x / rect.width) * 100}%`);
    button.style.setProperty("--glow-y", `${(y / rect.height) * 100}%`);
    button.style.setProperty("--glow-intensity", "1");
  };

  const spawnParticles = () => {
    const button = buttonRef.current;
    if (
      !button ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    clearParticles();
    const { width, height } = button.getBoundingClientRect();

    for (let index = 0; index < 12; index += 1) {
      const timer = window.setTimeout(() => {
        if (!button.matches(":hover")) return;

        const particle = document.createElement("span");
        particle.className = "magic-control-particle";
        particle.style.left = `${2 + Math.random() * Math.max(width - 4, 1)}px`;
        particle.style.top = `${2 + Math.random() * Math.max(height - 4, 1)}px`;
        button.appendChild(particle);
        particlesRef.current.push(particle);

        const driftX = (Math.random() - 0.5) * width * 0.82;
        const driftY = (Math.random() - 0.5) * height * 0.9;
        const rotation = Math.random() * 360;
        particle.animate(
          [
            {
              transform: "translate3d(0, 0, 0) scale(0) rotate(0deg)",
              opacity: 0,
            },
            {
              transform: "translate3d(0, 0, 0) scale(1) rotate(0deg)",
              opacity: 1,
              offset: 0.18,
            },
            {
              transform: `translate3d(${driftX}px, ${driftY}px, 0) scale(0.8) rotate(${rotation}deg)`,
              opacity: 0.3,
            },
          ],
          {
            duration: 1500 + Math.random() * 1700,
            direction: "alternate",
            iterations: Number.POSITIVE_INFINITY,
            easing: "ease-in-out",
            fill: "both",
          },
        );
      }, index * 70);
      particleTimersRef.current.push(timer);
    }
  };

  const handlePointerLeave = () => {
    clearParticles();
    buttonRef.current?.style.setProperty("--glow-intensity", "0");
  };

  const handleClick = (event) => {
    const button = buttonRef.current;
    if (
      button &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.5;
      const x = event.detail ? event.clientX - rect.left : rect.width / 2;
      const y = event.detail ? event.clientY - rect.top : rect.height / 2;
      const ripple = document.createElement("span");
      ripple.className = "magic-control-ripple";
      ripple.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${x - size / 2}px;
        top: ${y - size / 2}px;
        background: radial-gradient(circle, rgba(${glowRgb}, 0.92) 0%, rgba(${glowRgb}, 0.5) 34%, transparent 72%);
      `;
      button.appendChild(ripple);
      const animation = ripple.animate(
        [
          { transform: "scale(0)", opacity: 1 },
          { transform: "scale(1)", opacity: 0 },
        ],
        {
          duration: 720,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "forwards",
        },
      );
      animation.finished.catch(() => {}).finally(() => ripple.remove());
    }

    onSelect();
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`${className} ${active ? "is-active" : ""}`}
      style={{ "--thumb-glow-rgb": glowRgb }}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") {
          updateGlow(event);
          spawnParticles();
        }
      }}
      onPointerMove={(event) => {
        if (event.pointerType !== "touch") updateGlow(event);
      }}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
    >
      {children}
      <span className="magic-control-spotlight" aria-hidden="true" />
    </button>
  );
}

function MagicIdentityThumb({ identity, active, onSelect }) {
  return (
    <MagicBentoButton
      className="identity-thumb"
      glowColor={identity.accent}
      active={active}
      onSelect={onSelect}
      ariaLabel={`查看${identity.name}身份`}
      ariaCurrent={active ? "true" : undefined}
    >
      <img
        src={identity.image.thumb}
        width="128"
        height={identity.image.thumbHeight}
        loading="eager"
        decoding="async"
        fetchPriority="low"
        alt=""
        draggable="false"
      />
    </MagicBentoButton>
  );
}

function SectionHeading({ kicker, title, intro, compact = false }) {
  return (
    <div className={`section-heading ${compact ? "section-heading--compact" : ""}`}>
      <p className="section-kicker">{kicker}</p>
      {title ? <h2>{title}</h2> : null}
      {intro ? <p className="section-intro">{intro}</p> : null}
    </div>
  );
}

function useLoadNearViewport(ref, rootMargin) {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver !== "function") {
      setShouldLoad(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShouldLoad(true);
        observer.disconnect();
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return shouldLoad;
}

function readExperienceProfile() {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const compactViewport = window.matchMedia("(max-width: 900px)").matches;
  const connection =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection;
  const saveData = Boolean(connection?.saveData);
  const lowBandwidth = ["slow-2g", "2g", "3g"].includes(
    connection?.effectiveType,
  );
  const allowHeavyEffects =
    !reduceMotion &&
    !saveData &&
    !lowBandwidth &&
    !coarsePointer &&
    !compactViewport;

  return {
    reduceMotion,
    saveData,
    lowBandwidth,
    allowAmbientVideo: allowHeavyEffects,
    allowLanyard: allowHeavyEffects,
    allowWebGL: allowHeavyEffects,
  };
}

function useExperienceProfile() {
  const [profile, setProfile] = useState(readExperienceProfile);

  useEffect(() => {
    const mediaQueries = [
      window.matchMedia("(prefers-reduced-motion: reduce)"),
      window.matchMedia("(pointer: coarse)"),
      window.matchMedia("(max-width: 900px)"),
    ];
    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;
    const updateProfile = () => setProfile(readExperienceProfile());

    mediaQueries.forEach((query) =>
      query.addEventListener?.("change", updateProfile),
    );
    connection?.addEventListener?.("change", updateProfile);
    window.addEventListener("resize", updateProfile, { passive: true });

    return () => {
      mediaQueries.forEach((query) =>
        query.removeEventListener?.("change", updateProfile),
      );
      connection?.removeEventListener?.("change", updateProfile);
      window.removeEventListener("resize", updateProfile);
    };
  }, []);

  return profile;
}

function CapabilityCarousel({
  images,
  title,
  interval = 4200,
  shouldLoad = true,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % images.length);
    }, interval);

    return () => window.clearInterval(timer);
  }, [images.length, interval, isPaused]);

  return (
    <div
      className={`capability-carousel ${
        images.length > 3 ? "is-dense" : ""
      }`}
      role="group"
      aria-label={`${title}图片轮播`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      {images.map((image, index) => {
        const isActive = index === activeIndex;
        return (
          <figure
            className={`capability-carousel-slide ${
              isActive ? "is-active" : ""
            }`}
            aria-hidden={isActive ? undefined : "true"}
            key={image.src}
          >
            <img
              src={shouldLoad ? image.src : DEFERRED_IMAGE_PLACEHOLDER}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              draggable="false"
            />
          </figure>
        );
      })}
      <span className="capability-carousel-shade" aria-hidden="true" />
      <span className="capability-carousel-counter" aria-hidden="true">
        {String(activeIndex + 1).padStart(2, "0")} /{" "}
        {String(images.length).padStart(2, "0")}
      </span>
      <div
        className="capability-carousel-controls"
        role="group"
        aria-label="切换轮播图片"
      >
        {images.map((image, index) => (
          <button
            type="button"
            className={`capability-carousel-dot ${
              index === activeIndex ? "is-active" : ""
            }`}
            aria-label={`查看${image.alt}`}
            aria-pressed={index === activeIndex}
            onClick={() => setActiveIndex(index)}
            key={image.src}
          />
        ))}
      </div>
    </div>
  );
}

function CapabilityToolsVisual({ tools, title, shouldLoad = true }) {
  return (
    <>
      <div className="capability-tools-visual" aria-hidden="true">
        <div className="capability-tools-track">
          {[0, 1].map((groupIndex) => (
            <div className="capability-tools-group" key={groupIndex}>
              {tools.map((tool) => (
                <span
                  className="capability-tool-chip"
                  key={`${groupIndex}-${tool.name}`}
                >
                  <img
                    className="capability-tool-logo"
                    src={
                      shouldLoad ? tool.logo : DEFERRED_IMAGE_PLACEHOLDER
                    }
                    alt=""
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    draggable="false"
                  />
                  {tool.name}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <span className="capability-tools-shade" aria-hidden="true" />
      <span className="sr-only">
        {title}常用工具：{tools.map((tool) => tool.name).join("、")}。
      </span>
    </>
  );
}

function ProjectViralCarousel({ images }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % images.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [images.length, isPaused]);

  const move = (direction) => {
    setActiveIndex(
      (current) => (current + direction + images.length) % images.length,
    );
  };

  return (
    <div
      className="project-viral-carousel"
      role="region"
      aria-label="爆款内容图片轮播"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      {images.map((image, index) => (
        <span
          className={`project-viral-backdrop ${
            index === activeIndex ? "is-active" : ""
          }`}
          style={{ "--carousel-bg": `url(${image.src})` }}
          aria-hidden="true"
          key={image.src}
        />
      ))}
      <span className="project-viral-shade" aria-hidden="true" />

      <div className="project-viral-stage" aria-live="polite">
        {images.map((image, index) => {
          const isActive = index === activeIndex;
          const isLeft = index < activeIndex;
          return (
            <figure
              className={`project-viral-slide ${
                isActive ? "is-active" : isLeft ? "is-left" : "is-right"
              }`}
              aria-hidden={isActive ? undefined : "true"}
              key={image.src}
            >
              <img
                src={image.src}
                alt={image.alt}
                draggable="false"
              />
            </figure>
          );
        })}
      </div>

      <button
        type="button"
        className="project-viral-arrow project-viral-arrow--prev"
        onClick={() => move(-1)}
        aria-label="上一张爆款内容"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button
        type="button"
        className="project-viral-arrow project-viral-arrow--next"
        onClick={() => move(1)}
        aria-label="下一张爆款内容"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <div className="project-viral-meta">
        <span className="project-viral-counter" aria-hidden="true">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(images.length).padStart(2, "0")}
        </span>
        <div
          className="project-viral-dots"
          role="group"
          aria-label="切换爆款内容"
        >
          {images.map((image, index) => (
            <button
              type="button"
              className={`project-viral-dot ${
                index === activeIndex ? "is-active" : ""
              }`}
              aria-label={`查看${image.alt}`}
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
              key={image.src}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectShowcaseContent({ project, shouldLoad = true }) {
  return (
    <>
      <span className="project-showcase-glow" aria-hidden="true" />
      <header className="project-showcase-head">
        <span className="project-number">{project.index}</span>
        <h3>{project.title}</h3>
      </header>

      {project.showcase === "viral" ? (
        <div className="project-showcase-gallery project-showcase-gallery--viral">
          {project.gallery.map((image) => (
            <figure className="project-viral-tile" key={image.image}>
              <div className="project-viral-shot">
                <img
                  src={
                    shouldLoad
                      ? image.image
                      : DEFERRED_IMAGE_PLACEHOLDER
                  }
                  alt={image.alt}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  draggable="false"
                />
              </div>
              <figcaption className="project-viral-metric">
                <strong>{image.metric}</strong>
                <span>{image.metricLabel}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : project.showcase === "masonry" ? (
        <div className="project-showcase-gallery project-showcase-gallery--masonry">
          <Masonry
            items={project.gallery}
            ease="power3.out"
            duration={0.6}
            stagger={0.1}
            animateFrom="bottom"
            scaleOnHover
            hoverScale={0.95}
            blurToFocus
            colorShiftOnHover={false}
          />
        </div>
      ) : project.gallery.length ? (
        <div
          className={`project-showcase-gallery project-showcase-gallery--${project.showcase}`}
        >
          {project.gallery.map((image) => (
            <figure className="project-showcase-frame" key={image.src}>
              <img
                src={
                  shouldLoad ? image.src : DEFERRED_IMAGE_PLACEHOLDER
                }
                alt={image.alt}
                loading="lazy"
                decoding="async"
                fetchPriority="low"
                draggable="false"
              />
            </figure>
          ))}
        </div>
      ) : (
        <div
          className="project-poster-placeholder"
          role="img"
          aria-label="海报设计作品展示区"
        >
          <span className="project-poster-sheet project-poster-sheet--back" />
          <span className="project-poster-sheet project-poster-sheet--middle" />
          <div className="project-poster-sheet project-poster-sheet--front">
            <span>POSTER</span>
            <strong>DESIGN</strong>
            <i />
            <i />
            <i />
          </div>
        </div>
      )}
    </>
  );
}

function App() {
  const experienceProfile = useExperienceProfile();
  const [activeIdentity, setActiveIdentity] = useState(0);
  const [previousIdentity, setPreviousIdentity] = useState(null);
  const [stageDirection, setStageDirection] = useState("next");
  const [isStageChanging, setIsStageChanging] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorHot, setCursorHot] = useState(false);
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const [activeAudio, setActiveAudio] = useState(null);
  const [activeLyricIndex, setActiveLyricIndex] = useState(-1);
  const [shouldLoadProfileMedia, setShouldLoadProfileMedia] = useState(false);
  const [shouldLoadHeroVideo, setShouldLoadHeroVideo] = useState(false);
  const [isHeroVideoReady, setIsHeroVideoReady] = useState(false);
  const [hydratedIdentityIds, setHydratedIdentityIds] = useState(
    () => new Set([identities[0].id]),
  );
  const stageRef = useRef(null);
  const experienceSectionRef = useRef(null);
  const capabilitiesSectionRef = useRef(null);
  const projectsSectionRef = useRef(null);
  const lanyardHostRef = useRef(null);
  const heroVideoRef = useRef(null);
  const videoDialogRef = useRef(null);
  const videoPlayerRef = useRef(null);
  const audioDialogRef = useRef(null);
  const audioPlayerRef = useRef(null);
  const lyricsViewportRef = useRef(null);
  const activeLyricRef = useRef(null);
  const activeIdentityRef = useRef(0);
  const stageChangingRef = useRef(false);
  const queuedStageChangeRef = useRef(null);
  const transitionTimerRef = useRef(null);
  const dragStartRef = useRef(null);
  const shouldLoadExperience = useLoadNearViewport(
    experienceSectionRef,
    "0px 0px -15% 0px",
  );
  const shouldLoadCapabilities = useLoadNearViewport(
    capabilitiesSectionRef,
    "500px 0px",
  );
  const shouldLoadProjects = useLoadNearViewport(
    projectsSectionRef,
    "600px 0px",
  );
  const heroMotionEnabled =
    experienceProfile.allowAmbientVideo && shouldLoadHeroVideo;

  useEffect(() => {
    const activeId = identities[activeIdentity].id;
    setHydratedIdentityIds((current) => {
      if (current.has(activeId)) return current;
      const next = new Set(current);
      next.add(activeId);
      return next;
    });
  }, [activeIdentity]);

  useEffect(() => {
    if (!experienceProfile.allowAmbientVideo || shouldLoadHeroVideo) {
      return undefined;
    }

    let firstFrame = null;
    let secondFrame = null;
    let idleCallbackId = null;
    let timeoutId = null;
    let cancelled = false;
    const requestVideo = () => {
      if (cancelled) return;
      if ("requestIdleCallback" in window) {
        idleCallbackId = window.requestIdleCallback(
          () => {
            if (!cancelled) setShouldLoadHeroVideo(true);
          },
          { timeout: 1600 },
        );
      } else {
        timeoutId = window.setTimeout(() => {
          if (!cancelled) setShouldLoadHeroVideo(true);
        }, 500);
      }
    };

    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(requestVideo);
    });

    return () => {
      cancelled = true;
      if (firstFrame !== null) window.cancelAnimationFrame(firstFrame);
      if (secondFrame !== null) window.cancelAnimationFrame(secondFrame);
      if (idleCallbackId !== null) {
        window.cancelIdleCallback(idleCallbackId);
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [experienceProfile.allowAmbientVideo, shouldLoadHeroVideo]);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return undefined;
    if (!heroMotionEnabled) {
      video.pause();
      return undefined;
    }

    let isVisible = true;
    const syncPlayback = () => {
      if (!isVisible || document.hidden) {
        video.pause();
        return;
      }
      video.play().catch(() => {});
    };
    const handlePlaying = () => setIsHeroVideoReady(true);
    const handleError = () => {
      setIsHeroVideoReady(false);
      setShouldLoadHeroVideo(false);
    };
    const keepVideoLooping = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      if (video.currentTime >= video.duration - 0.18) {
        video.currentTime = 0;
      }
    };
    const handleVisibility = () => syncPlayback();
    const handleIntersection = ([entry]) => {
      isVisible = entry.isIntersecting;
      syncPlayback();
    };
    const observer =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(handleIntersection, { threshold: 0.01 })
        : null;

    video.addEventListener("playing", handlePlaying);
    video.addEventListener("error", handleError);
    video.addEventListener("timeupdate", keepVideoLooping);
    document.addEventListener("visibilitychange", handleVisibility);
    observer?.observe(stageRef.current);
    syncPlayback();

    const slowNetworkTimer = window.setTimeout(() => {
      const bufferedEnd =
        video.buffered.length > 0
          ? video.buffered.end(video.buffered.length - 1)
          : 0;
      if (
        video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA ||
        bufferedEnd < 1.2
      ) {
        video.pause();
        setIsHeroVideoReady(false);
        video.removeAttribute("src");
        video.load();
        setShouldLoadHeroVideo(false);
      }
    }, 9000);

    return () => {
      window.clearTimeout(slowNetworkTimer);
      observer?.disconnect();
      video.removeEventListener("playing", handlePlaying);
      video.removeEventListener("error", handleError);
      video.removeEventListener("timeupdate", keepVideoLooping);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [heroMotionEnabled]);

  useEffect(
    () => () => {
      window.clearTimeout(transitionTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    const dialog = videoDialogRef.current;
    if (!dialog) return;

    if (activeVideo) {
      if (!dialog.open) dialog.showModal();
      const player = videoPlayerRef.current;
      if (player) {
        player.currentTime = 0;
        player.play().catch(() => {});
      }
    } else if (dialog.open) {
      videoPlayerRef.current?.pause();
      dialog.close();
    }
  }, [activeVideo]);

  useEffect(() => {
    const dialog = audioDialogRef.current;
    if (!dialog) return;

    if (activeAudio) {
      if (!dialog.open) dialog.showModal();
      const player = audioPlayerRef.current;
      if (player) {
        player.currentTime = 0;
        setActiveLyricIndex(-1);
        player.play().catch(() => {});
      }
    } else if (dialog.open) {
      audioPlayerRef.current?.pause();
      dialog.close();
    }
  }, [activeAudio]);

  useEffect(() => {
    const player = audioPlayerRef.current;
    if (!player || !activeAudio) return undefined;

    const syncLyrics = () => {
      const currentTime = player.currentTime;
      let nextIndex = -1;
      for (let index = 0; index < audioLyrics.length; index += 1) {
        const cue = audioLyrics[index];
        if (cue.time > currentTime) break;
        if (currentTime < cue.end) {
          nextIndex = index;
          break;
        }
      }
      setActiveLyricIndex((current) =>
        current === nextIndex ? current : nextIndex,
      );
    };

    let animationFrame = null;
    const tick = () => {
      syncLyrics();
      animationFrame =
        !player.paused && !player.ended
          ? window.requestAnimationFrame(tick)
          : null;
    };
    const startSync = () => {
      syncLyrics();
      if (animationFrame === null && !player.paused && !player.ended) {
        animationFrame = window.requestAnimationFrame(tick);
      }
    };
    const stopSync = () => {
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
      syncLyrics();
    };

    player.addEventListener("timeupdate", syncLyrics);
    player.addEventListener("seeked", syncLyrics);
    player.addEventListener("play", startSync);
    player.addEventListener("pause", stopSync);
    player.addEventListener("ended", stopSync);
    syncLyrics();
    if (!player.paused && !player.ended) startSync();

    return () => {
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }
      player.removeEventListener("timeupdate", syncLyrics);
      player.removeEventListener("seeked", syncLyrics);
      player.removeEventListener("play", startSync);
      player.removeEventListener("pause", stopSync);
      player.removeEventListener("ended", stopSync);
    };
  }, [activeAudio]);

  useEffect(() => {
    if (!activeAudio || activeLyricIndex < 0) return;

    const viewport = lyricsViewportRef.current;
    if (!viewport) return;

    const line = activeLyricRef.current;
    if (!line) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const top =
      line.offsetTop - viewport.clientHeight / 2 + line.clientHeight / 2;
    viewport.scrollTo({
      top: Math.max(0, top),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [activeAudio, activeLyricIndex]);

  useEffect(() => {
    let frame = null;
    const applyHeaderState = () => {
      frame = null;
      const next = window.scrollY > 24;
      setIsHeaderScrolled((current) => (current === next ? current : next));
    };
    const handleScroll = () => {
      if (frame === null) frame = window.requestAnimationFrame(applyHeaderState);
    };

    applyHeaderState();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const host = lanyardHostRef.current;
    if (!host) return undefined;
    if (typeof IntersectionObserver !== "function") {
      setShouldLoadLanyard(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShouldLoadProfileMedia(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  const changeIdentityTo = (targetIndex, direction) => {
    if (targetIndex === activeIdentityRef.current) return;

    stageChangingRef.current = true;
    setPreviousIdentity(activeIdentityRef.current);
    setStageDirection(direction);
    setActiveIdentity(targetIndex);
    setIsStageChanging(true);
    activeIdentityRef.current = targetIndex;

    window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      stageChangingRef.current = false;
      setPreviousIdentity(null);
      setIsStageChanging(false);

      if (queuedStageChangeRef.current !== null) {
        const nextChange = queuedStageChangeRef.current;
        queuedStageChangeRef.current = null;
        changeIdentityTo(nextChange.targetIndex, nextChange.direction);
      }
    }, 780);
  };

  const requestIdentityChange = (step) => {
    const baseIndex =
      queuedStageChangeRef.current?.targetIndex ??
      activeIdentityRef.current;
    const targetIndex =
      (baseIndex + step + identities.length) % identities.length;
    const direction = step > 0 ? "next" : "previous";

    if (stageChangingRef.current) {
      queuedStageChangeRef.current = { targetIndex, direction };
      return;
    }

    changeIdentityTo(targetIndex, direction);
  };

  useEffect(() => {
    const rotationTimer = window.setTimeout(() => {
      requestIdentityChange(1);
    }, IDENTITY_AUTO_ROTATE_MS);

    return () => window.clearTimeout(rotationTimer);
  }, [activeIdentity]);

  const jumpToIdentity = (targetIndex) => {
    if (targetIndex === activeIdentityRef.current) return;
    const direction =
      targetIndex > activeIdentityRef.current ? "next" : "previous";

    if (stageChangingRef.current) {
      queuedStageChangeRef.current = { targetIndex, direction };
      return;
    }

    changeIdentityTo(targetIndex, direction);
  };

  const handleStagePointerMove = (event) => {
    if (!stageRef.current || event.pointerType === "touch") return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const normalizedX = x / rect.width - 0.5;
    const normalizedY = y / rect.height - 0.5;

    stageRef.current.style.setProperty("--cursor-x", `${x}px`);
    stageRef.current.style.setProperty("--cursor-y", `${y}px`);
    stageRef.current.style.setProperty(
      "--parallax-x",
      `${normalizedX * 7}px`,
    );
    stageRef.current.style.setProperty(
      "--parallax-y",
      `${normalizedY * 5}px`,
    );
    setCursorHot(Boolean(event.target.closest("button, a")));
  };

  const handleStagePointerDown = (event) => {
    if (event.target.closest("button, a")) return;
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleStagePointerUp = (event) => {
    if (!dragStartRef.current) return;
    const distanceX = event.clientX - dragStartRef.current.x;
    const distanceY = event.clientY - dragStartRef.current.y;
    dragStartRef.current = null;

    if (Math.abs(distanceX) > 64 && Math.abs(distanceX) > Math.abs(distanceY)) {
      requestIdentityChange(distanceX < 0 ? 1 : -1);
    }
  };

  const handleStageKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      requestIdentityChange(1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      requestIdentityChange(-1);
    }
  };

  return (
    <div className="site-shell">
      <header
        className={`site-header ${isHeaderScrolled ? "is-scrolled" : ""}`}
      >
        <a
          className="brand"
          href="#home"
          aria-label="JOGE，保持明朗，持续创造，赵星个人作品集首页"
        >
          <span className="brand-wordmark">
            JOGE<span>.</span>
          </span>
          <span className="brand-tagline">保持明朗，持续创造</span>
        </a>

        <nav className="top-nav" aria-label="主导航">
          {navItems.map(([label, id], index) => (
            <a
              href={`#${id}`}
              className={index === 0 ? "is-active" : ""}
              key={id}
            >
              {label}
            </a>
          ))}
        </nav>

        <a className="header-contact" href="#contact">
          联系我
          <ArrowUpRight />
        </a>
      </header>

      <main>
        <section
          className={`identity-hero ${
            isStageChanging ? `is-changing is-${stageDirection}` : ""
          }`}
          id="home"
          ref={stageRef}
          style={{ "--stage-color": identities[activeIdentity].accent }}
          tabIndex={0}
          aria-label="四种职业身份互动展示"
          onPointerMove={handleStagePointerMove}
          onPointerEnter={() => setCursorVisible(true)}
          onPointerLeave={() => {
            setCursorVisible(false);
            setCursorHot(false);
          }}
          onPointerDown={handleStagePointerDown}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={() => {
            dragStartRef.current = null;
          }}
          onKeyDown={handleStageKeyDown}
        >
          <img
            className="identity-ambient-poster"
            src="./assets/hero-poster.jpg"
            alt=""
            aria-hidden="true"
            draggable="false"
          />
          <video
            ref={heroVideoRef}
            className={`identity-ambient ${
              isHeroVideoReady ? "is-ready" : ""
            }`}
            src={heroMotionEnabled ? "./assets/hero-loop.webm" : undefined}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
          />
          <div className="identity-stage-base" aria-hidden="true" />
          <div className="identity-stage-light" aria-hidden="true" />
          <div className="identity-stage-grain" aria-hidden="true" />

          <div className="container identity-hero-inner">
            <div className="identity-word-wrap" aria-hidden="true">
              <p
                className={`identity-word is-${stageDirection}`}
                key={identities[activeIdentity].id}
              >
                {identities[activeIdentity].label}
              </p>
            </div>

            <div className="identity-figure-stack" aria-hidden="true">
              {identities.map((identity, index) => {
                const slot =
                  (index - activeIdentity + identities.length) %
                  identities.length;
                const useFullResolution =
                  slot === 0 || hydratedIdentityIds.has(identity.id);

                return (
                  <div
                    className={`identity-figure identity-figure--${identity.id} slot-${slot} ${
                      slot === 0 ? "is-active" : "is-background"
                    }`}
                    data-slot={slot}
                    key={identity.id}
                  >
                    <img
                      src={
                        useFullResolution
                          ? identity.image.src
                          : identity.image.preview
                      }
                      srcSet={
                        useFullResolution ? identity.image.srcSet : undefined
                      }
                      sizes={useFullResolution ? identity.image.sizes : undefined}
                      width={identity.image.width}
                      height={identity.image.height}
                      loading={slot === 0 ? "eager" : "lazy"}
                      decoding="async"
                      fetchPriority={slot === 0 ? "high" : "low"}
                      alt=""
                      draggable="false"
                    />
                  </div>
                );
              })}
            </div>

            <div className="identity-hero-left">
              <div className="identity-profile-head">
                <div className="identity-name-row">
                  <p className="identity-name">赵星</p>
                  <span className="identity-badge">Brand × Growth</span>
                </div>
                <p className="identity-fixed-intro">
                  <span className="identity-intro-greeting">
                    Hi,I’m Joge.
                  </span>
                  <span className="identity-intro-cn">
                    20年市场营销人  热爱创意 相信工作的意义在于和有趣的人一起做有价值的事
                  </span>
                </p>
              </div>

              <span className="identity-rule" aria-hidden="true" />

              <div className="identity-manifesto-area">
                {identities.map((identity, index) => {
                  let copyClass = "is-hidden";
                  if (index === activeIdentity) {
                    copyClass = isStageChanging
                      ? `is-entering is-${stageDirection}`
                      : "is-active";
                  } else if (
                    isStageChanging &&
                    index === previousIdentity
                  ) {
                    copyClass = `is-leaving is-${stageDirection}`;
                  }

                  return (
                    <div
                      className={`identity-manifesto identity-manifesto--${identity.id} ${copyClass}`}
                      aria-hidden={index !== activeIdentity}
                      key={identity.id}
                    >
                      <h2 className="identity-title">{identity.name}</h2>
                      <p className="identity-themes">
                        {identity.themes.map((theme, themeIndex) => (
                          <span key={theme}>
                            {theme}
                            {themeIndex < identity.themes.length - 1 ? (
                              <i>|</i>
                            ) : null}
                          </span>
                        ))}
                      </p>
                      <span
                        className="identity-rule identity-rule--soft"
                        aria-hidden="true"
                      />
                      <p className="identity-statement">
                        {identity.statement}
                      </p>
                      <p className="identity-english">{identity.english}</p>
                    </div>
                  );
                })}
              </div>

              <div className="identity-controls">
                <div
                  className="identity-thumbnails"
                  aria-label="切换职业身份"
                >
                  {identities.map((identity, index) => (
                    <MagicIdentityThumb
                      identity={identity}
                      active={index === activeIdentity}
                      onSelect={() => jumpToIdentity(index)}
                      key={identity.id}
                    />
                  ))}
                </div>

                <div className="identity-arrows">
                  <MagicBentoButton
                    className="identity-arrow"
                    glowColor={identities[activeIdentity].accent}
                    onSelect={() => requestIdentityChange(-1)}
                    ariaLabel="上一个身份"
                  >
                    <StageArrow direction="previous" />
                  </MagicBentoButton>
                  <MagicBentoButton
                    className="identity-arrow"
                    glowColor={identities[activeIdentity].accent}
                    onSelect={() => requestIdentityChange(1)}
                    ariaLabel="下一个身份"
                  >
                    <StageArrow direction="next" />
                  </MagicBentoButton>
                </div>
              </div>
            </div>

            <div className="identity-bottom-right">
              <a href="#projects">
                查看精选项目
                <ArrowDown />
              </a>
            </div>

            <p className="sr-only" aria-live="polite">
              当前身份：{identities[activeIdentity].name}。
              {identities[activeIdentity].statement}
            </p>
          </div>

          <span
            className={`identity-cursor ${
              cursorVisible ? "is-visible" : ""
            } ${cursorHot ? "is-hot" : ""}`}
            aria-hidden="true"
          />
        </section>

        <section
          className="experience section-pad"
          id="experience"
          ref={experienceSectionRef}
        >
          <div className="container">
            <SectionHeading kicker="项目经历" compact />

            <div className="experience-layout">
              <aside className="profile-panel">
                <div
                  ref={lanyardHostRef}
                  className="profile-photo-wrap profile-photo-wrap--lanyard"
                  role="img"
                  aria-label="赵星个人照片工牌，可拖拽、摆动和点击翻转"
                >
                  {shouldLoadProfileMedia &&
                  experienceProfile.allowLanyard ? (
                    <Suspense
                      fallback={
                        <img
                          className="profile-photo"
                          src="./assets/zhaoxing-portrait.jpg"
                          alt=""
                          loading="lazy"
                          decoding="async"
                          fetchPriority="low"
                        />
                      }
                    >
                      <Lanyard
                        frontImage="./assets/zhaoxing-portrait.jpg"
                        backImage="./assets/zhaoxing-portrait.jpg"
                        imageFit="cover"
                        cardColor="#211118"
                        orientation="portrait"
                        finish="glossy"
                        cornerRadius={0.22}
                        size={0.66}
                        anchor="center"
                        metal="silver"
                        gravity={1}
                        damping={0.55}
                        elasticity={0.58}
                        breeze={0}
                      />
                    </Suspense>
                  ) : (
                    <img
                      className="profile-photo"
                      src={
                        shouldLoadProfileMedia
                          ? "./assets/zhaoxing-portrait.jpg"
                          : DEFERRED_IMAGE_PLACEHOLDER
                      }
                      alt=""
                      loading="lazy"
                      decoding="async"
                      fetchPriority="low"
                    />
                  )}
                  <span className="profile-index profile-index-en">Joge</span>
                </div>
              </aside>

              <div className="experience-stream">
                {experienceGroups.map((group) => (
                  <article
                    className={`experience-group experience-group--${group.id}`}
                    key={group.id}
                  >
                    <div className="experience-heading">
                      <div className="experience-identity-row">
                        <span className="experience-type">{group.type}</span>
                        <span className="experience-route">{group.route}</span>
                      </div>
                      <p className="experience-summary">{group.summary}</p>
                    </div>

                    {group.id === "consumer" ? (
                      <div
                        className="experience-gallery experience-gallery--places"
                        aria-label="商业零售项目照片"
                      >
                        {group.gallery.map((image) => (
                          <figure key={image.name}>
                            <img
                              src={
                                shouldLoadExperience
                                  ? image.src
                                  : DEFERRED_IMAGE_PLACEHOLDER
                              }
                              alt={`${image.name}楼体照片`}
                              loading="lazy"
                              decoding="async"
                              fetchPriority="low"
                            />
                            <figcaption>{image.name}</figcaption>
                          </figure>
                        ))}
                      </div>
                    ) : null}

                    {group.id === "manufacturing" ? (
                      <div
                        className="experience-gallery experience-gallery--expo"
                        aria-label="汉诺威国际物流展项目展示"
                      >
                        <figure className="expo-photo">
                          <img
                            src={
                              shouldLoadExperience
                                ? group.gallery.photo.src
                                : DEFERRED_IMAGE_PLACEHOLDER
                            }
                            alt={group.gallery.photo.alt}
                            loading="lazy"
                            decoding="async"
                            fetchPriority="low"
                          />
                        </figure>
                        <figure className="expo-qr">
                          <img
                            src={
                              shouldLoadExperience
                                ? group.gallery.qr.src
                                : DEFERRED_IMAGE_PLACEHOLDER
                            }
                            alt="汉诺威展会回顾二维码"
                            loading="lazy"
                            decoding="async"
                            fetchPriority="low"
                          />
                          <figcaption>{group.gallery.qr.label}</figcaption>
                        </figure>
                      </div>
                    ) : null}

                    {group.id === "service" ? (
                      <div
                        className="experience-gallery experience-gallery--services"
                        aria-label="从0到1落地项目组图"
                      >
                        {group.gallery.map((image) => (
                          <figure key={image.name}>
                            <img
                              src={
                                shouldLoadExperience
                                  ? image.src
                                  : DEFERRED_IMAGE_PLACEHOLDER
                              }
                              alt={`${image.name}项目图片`}
                              loading="lazy"
                              decoding="async"
                              fetchPriority="low"
                            />
                            <figcaption>{image.name}</figcaption>
                          </figure>
                        ))}
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          className="capabilities section-pad"
          id="capabilities"
          ref={capabilitiesSectionRef}
        >
          <div className="container">
            <SectionHeading kicker="作品/AIGC内容生成" compact />

            <div className="capability-map">
              {capabilities.map((capability, index) => (
                <article
                  className={`capability ${capability.className}`}
                  key={capability.id}
                >
                  {capability.cover ? (
                    <>
                      <img
                        className="capability-cover"
                        src={
                          shouldLoadCapabilities
                            ? capability.cover
                            : DEFERRED_IMAGE_PLACEHOLDER
                        }
                        alt={`${capability.title}封面`}
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                      />
                      <span className="capability-shade" aria-hidden="true" />
                    </>
                  ) : null}
                  {capability.audio ? (
                    <>
                      <div
                        className={`capability-iridescence ${
                          shouldLoadCapabilities &&
                          experienceProfile.allowWebGL
                            ? ""
                            : "capability-iridescence--fallback"
                        }`}
                        aria-hidden="true"
                      >
                        {shouldLoadCapabilities &&
                        experienceProfile.allowWebGL ? (
                          <Iridescence
                            color={IRIDESCENCE_COLOR}
                            mouseReact
                            amplitude={0.1}
                            speed={1}
                          />
                        ) : null}
                      </div>
                      <span
                        className="capability-audio-shade"
                        aria-hidden="true"
                      />
                    </>
                  ) : null}
                  {capability.carousel ? (
                    <CapabilityCarousel
                      images={capability.carousel}
                      title={capability.title}
                      interval={capability.carouselInterval}
                      shouldLoad={shouldLoadCapabilities}
                    />
                  ) : null}
                  {capability.tools ? (
                    <CapabilityToolsVisual
                      tools={capability.tools}
                      title={capability.title}
                      shouldLoad={shouldLoadCapabilities}
                    />
                  ) : null}
                  <span className="capability-count">
                    {capability.index ?? String(index + 1).padStart(2, "0")}
                  </span>

                  {capability.video ||
                  capability.audio ||
                  capability.carousel ||
                  capability.tools ? (
                    <div className="capability-copy">
                      <h3>{capability.title}</h3>
                      <ul>
                        {capability.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <>
                      <div>
                        <h3>{capability.title}</h3>
                        <p>{capability.description}</p>
                      </div>
                      <ul>
                        {capability.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    </>
                  )}

                  {capability.video || capability.audio ? (
                    <button
                      type="button"
                      className="capability-play"
                      onClick={() => {
                        if (capability.video) setActiveVideo(capability);
                        else setActiveAudio(capability);
                      }}
                      aria-label={`播放${capability.title}`}
                    >
                      <span className="capability-play-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </button>
                  ) : null}
                </article>
              ))}
            </div>
          </div>

          <dialog
            ref={videoDialogRef}
            className="capability-video-dialog"
            aria-labelledby="capability-video-title"
            onClose={() => setActiveVideo(null)}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setActiveVideo(null);
              }
            }}
          >
            {activeVideo ? (
              <div className="capability-video-modal">
                <div className="capability-video-bar">
                  <p id="capability-video-title">{activeVideo.title}</p>
                  <button
                    type="button"
                    className="capability-video-close"
                    onClick={() => setActiveVideo(null)}
                    aria-label="关闭视频"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m6 6 12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <video
                  ref={videoPlayerRef}
                  controls
                  playsInline
                  preload="none"
                  poster={activeVideo.cover}
                  aria-label={`${activeVideo.title}视频`}
                >
                  <source src={activeVideo.video} type="video/mp4" />
                  您的浏览器不支持视频播放。
                </video>
              </div>
            ) : null}
          </dialog>

          <dialog
            ref={audioDialogRef}
            className="capability-video-dialog capability-audio-dialog"
            aria-labelledby="capability-audio-title"
            onClose={() => setActiveAudio(null)}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setActiveAudio(null);
              }
            }}
          >
            {activeAudio ? (
              <div className="capability-video-modal">
                <div className="capability-video-bar">
                  <p id="capability-audio-title">{activeAudio.title}</p>
                  <button
                    type="button"
                    className="capability-video-close"
                    onClick={() => setActiveAudio(null)}
                    aria-label="关闭音频"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m6 6 12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <div className="capability-audio-content">
                  <div className="capability-audio-mark" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M9 18V5l11-2v13M9 9l11-2M6.5 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM17.5 16.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" />
                    </svg>
                  </div>
                  <div className="capability-audio-player">
                    <ul className="capability-audio-tags">
                      {activeAudio.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                    <audio
                      ref={audioPlayerRef}
                      controls
                      preload="none"
                      aria-label={`${activeAudio.title}音频`}
                    >
                      <source
                        src={activeAudio.audio}
                        type="audio/mpeg"
                      />
                      您的浏览器不支持音频播放。
                    </audio>
                  </div>
                </div>
                <div className="capability-lyrics">
                  <div className="capability-lyrics-head">
                    <span>同步歌词</span>
                    <span>慧源会更好</span>
                  </div>
                  <div
                    className="capability-lyrics-viewport"
                    ref={lyricsViewportRef}
                    tabIndex={0}
                    aria-label="慧源会更好同步歌词"
                  >
                    <ol className="capability-lyrics-list">
                      {audioLyrics.map((cue, index) => {
                        const isActive = index === activeLyricIndex;
                        const isPast =
                          activeLyricIndex >= 0 && index < activeLyricIndex;
                        return (
                          <li
                            className={`capability-lyric ${
                              isActive
                                ? "is-active"
                                : isPast
                                  ? "is-past"
                                  : ""
                            }`}
                            ref={isActive ? activeLyricRef : null}
                            aria-current={isActive ? "true" : undefined}
                            key={`${cue.time}-${index}`}
                          >
                            <span className="capability-lyric-text">
                              {cue.text}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>
              </div>
            ) : null}
          </dialog>
        </section>

        <section
          className="projects section-pad"
          id="projects"
          ref={projectsSectionRef}
        >
          <div className="container">
            <SectionHeading kicker="作品/新媒体运营" compact />

            <div className="project-grid">
              {projects.map((project) => (
                <article
                  className={`project ${project.className}`}
                  key={project.id}
                >
                  {project.showcase ? (
                    <ProjectShowcaseContent
                      project={project}
                      shouldLoad={shouldLoadProjects}
                    />
                  ) : (
                    <>
                      <div className="project-media">
                        {project.media === "video" ? (
                          <video
                            data-motion
                            autoPlay
                            muted
                            loop
                            playsInline
                            poster={project.poster}
                            aria-label={`${project.title}项目动态视觉`}
                          >
                            <source src={project.src} type="video/webm" />
                          </video>
                        ) : (
                          <img
                            src={project.src}
                            alt={`${project.title}项目视觉`}
                          />
                        )}
                        <div className="project-shade" aria-hidden="true" />
                        <span className="project-number">{project.index}</span>
                      </div>

                      <div className="project-content">
                        <p className="project-type">{project.type}</p>
                        <h3>{project.title}</h3>
                        <p className="project-description">
                          {project.description}
                        </p>
                        <div className="project-metrics">
                          {project.metrics.map(([value, label]) => (
                            <div key={label}>
                              <strong>{value}</strong>
                              <span>{label}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="contact" id="contact">
          <div className="container contact-container">
            <div className="contact-minimal">
              <a className="contact-item" href={contacts.phoneHref}>
                <span className="contact-label">
                  <svg
                    className="contact-icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M6.4 10.7c1.5 2.8 3.9 5.2 6.7 6.7l2.2-2.2c.3-.3.8-.4 1.2-.3 1.2.4 2.5.6 3.8.6.7 0 1.2.5 1.2 1.2v3.6c0 .7-.5 1.2-1.2 1.2C10.7 21.5 2.5 13.3 2.5 3.7c0-.7.5-1.2 1.2-1.2h3.6c.7 0 1.2.5 1.2 1.2 0 1.3.2 2.6.6 3.8.1.4 0 .9-.3 1.2l-2.4 2z" />
                  </svg>
                  电话
                </span>
                <GradientText
                  className="contact-value"
                  colors={["#d9bb62", "#f3eee4", "#77c8ca", "#e7c447"]}
                  animationSpeed={8}
                  direction="horizontal"
                  yoyo
                >
                  {contacts.phone}
                </GradientText>
              </a>
              <a className="contact-item" href={`mailto:${contacts.email}`}>
                <span className="contact-label">
                  <svg
                    className="contact-icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>
                  邮箱
                </span>
                <GradientText
                  className="contact-value"
                  colors={["#d9bb62", "#f3eee4", "#77c8ca", "#e7c447"]}
                  animationSpeed={8}
                  direction="horizontal"
                  yoyo
                >
                  {contacts.email}
                </GradientText>
              </a>
              <div className="contact-item">
                <span className="contact-label">
                  <svg
                    className="contact-icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M9 4.5c-3.7 0-6.7 2.3-6.7 5.2 0 1.7 1 3.2 2.5 4.2l-.8 2.6 2.9-1.4c.7.2 1.4.3 2.1.3 3.7 0 6.7-2.4 6.7-5.4S12.7 4.5 9 4.5z" />
                    <path d="M15.4 8.5c3.6 0 6.5 2.3 6.5 5.1 0 1.6-.9 3-2.3 4l.7 2.4-2.7-1.3c-.7.2-1.4.2-2.2.2-3.6 0-6.5-2.3-6.5-5.1" />
                    <circle cx="6.8" cy="8.6" r=".8" />
                    <circle cx="11.2" cy="8.6" r=".8" />
                    <circle cx="13.5" cy="12.7" r=".65" />
                    <circle cx="17.4" cy="12.7" r=".65" />
                  </svg>
                  微信
                </span>
                <GradientText
                  className="contact-value"
                  colors={["#d9bb62", "#f3eee4", "#77c8ca", "#e7c447"]}
                  animationSpeed={8}
                  direction="horizontal"
                  yoyo
                >
                  {contacts.wechat}
                </GradientText>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
