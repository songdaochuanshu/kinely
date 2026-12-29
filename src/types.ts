export type CategoryId = "hero" | "text" | "cards" | "buttons" | "data" | "scroll";

export interface PropMeta {
  name: string;
  type: string;
  default: string | number | boolean;
  description: string;
  control:
    | { kind: "range"; min: number; max: number; step: number }
    | { kind: "text" }
    | { kind: "toggle" }
    | { kind: "select"; options: string[] };
}

export interface ComponentMeta {
  slug: string;
  name: string;
  category: CategoryId;
  tags: string[];
  description: { en: string; zh: string };
  dependencies?: string[];
  props: PropMeta[];
  license: string;
  quality: {
    mobile: boolean;
    darkLight: boolean;
    reducedMotion: boolean;
    offscreenPause: boolean;
    keyboard: boolean;
  };
}

export const CATEGORIES: { id: CategoryId; en: string; zh: string }[] = [
  { id: "hero", en: "Hero backgrounds", zh: "Hero 背景" },
  { id: "text", en: "Text effects", zh: "文字动效" },
  { id: "cards", en: "Cards & gallery", zh: "卡片与画廊" },
  { id: "buttons", en: "Buttons & nav", zh: "按钮与导航" },
  { id: "data", en: "Data motion", zh: "数据动效" },
  { id: "scroll", en: "Scroll & transition", zh: "滚动与转场" },
];
