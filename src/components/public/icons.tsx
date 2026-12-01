import type { ReactNode, SVGProps } from "react";

export type IconName = "cross" | "pill" | "truck" | "shield" | "heart" | "chat" | "check" | "leaf" | "menu";
const paths: Record<IconName, ReactNode> = {
  cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z" />,
  pill: <path d="m9 15 6-6M5 19a5.7 5.7 0 0 1 0-8l6-6a5.7 5.7 0 0 1 8 8l-6 6a5.7 5.7 0 0 1-8 0Z" />,
  truck: <><path d="M3 6h11v12H8M3 6v12h1M14 10h4l3 4v4h-2M14 18h1" /><circle cx="6" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  shield: <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z" /><path d="m8 12 3 3 5-6" /></>,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />,
  chat: <><path d="M21 11a9 9 0 0 1-9 9 10 10 0 0 1-4-1l-5 2 1-5a9 9 0 1 1 17-5Z" /><path d="M8 9h8M8 13h5" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  leaf: <><path d="M20 3C8 2 2 8 5 15s16 6 15-12Z" /><path d="M4 21 15 10" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
};
export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
