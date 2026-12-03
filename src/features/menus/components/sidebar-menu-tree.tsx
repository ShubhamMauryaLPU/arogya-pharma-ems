"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { menuContainsPath } from "../private-navigation";
import type { MenuTreeNode } from "../types";
import { MenuIcon } from "./menu-icon";

const rootLinkClass =
  "group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg border-0 bg-transparent px-3.5 py-[11px] text-left text-[13px] font-medium leading-[1.45] text-[#183c33] no-underline transition-[background-color,color,box-shadow] duration-150 motion-reduce:transition-none hover:bg-[#e8f3ed] aria-[expanded=true]:bg-[#e8f3ed] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#126c53] dark:text-[#e6f2e9] dark:hover:bg-[#223e31] dark:aria-[expanded=true]:bg-[#223e31] dark:focus-visible:outline-[#8ad3af] data-[active]:bg-[#126c53] data-[active]:text-white data-[active]:shadow-[0_5px_14px_#126c5320] data-[active]:hover:bg-[#126c53] data-[active]:aria-[expanded=true]:bg-[#126c53] dark:data-[active]:bg-[#8ad3af] dark:data-[active]:text-[#101d18] dark:data-[active]:hover:bg-[#8ad3af] dark:data-[active]:aria-[expanded=true]:bg-[#8ad3af] [&>svg:first-child]:size-[21px] [&>svg:first-child]:shrink-0 [&>svg:first-child]:text-[#126c53] dark:[&>svg:first-child]:text-[#8ad3af] data-[active]:[&>svg:first-child]:text-white dark:data-[active]:[&>svg:first-child]:text-[#101d18] [&>span]:min-w-0 [&>span]:flex-1";

const subLinkClass =
  "my-0.5 flex min-h-[42px] items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] leading-normal text-[#5f716b] no-underline transition-[color,background-color] duration-150 motion-reduce:transition-none hover:bg-[#e8f3ed] hover:text-[#126c53] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#126c53] dark:text-[#b2c5b8] dark:hover:bg-[#223e31] dark:hover:text-[#8ad3af] dark:focus-visible:outline-[#8ad3af] data-[active]:bg-[#e8f3ed] data-[active]:font-semibold data-[active]:text-[#126c53] dark:data-[active]:bg-[#223e31] dark:data-[active]:text-[#8ad3af] [&>svg]:size-[17px] [&>svg]:shrink-0 [&>svg]:text-[#5f716b] dark:[&>svg]:text-[#b2c5b8] data-[active]:[&>svg]:text-[#126c53] dark:data-[active]:[&>svg]:text-[#8ad3af]";

function SubmenuItem({
  menu,
  pathname,
  fallbackIcon,
  nested = false,
  onNavigate,
}: {
  menu: MenuTreeNode;
  pathname: string;
  fallbackIcon?: string;
  nested?: boolean;
  onNavigate: () => void;
}) {
  const link = menu.url ? (
    <Link
      href={menu.url}
      className={subLinkClass}
      data-active={menuContainsPath(menu, pathname) || undefined}
      aria-current={pathname === menu.url ? "page" : undefined}
      onClick={onNavigate}
    >
      <MenuIcon name={menu.icon ?? fallbackIcon} />
      <span>{menu.children.length ? "Overview" : menu.label}</span>
    </Link>
  ) : null;

  return (
    <li>
      {menu.children.length ? (
        <>
          <h3
            className={`m-0 pt-[18px] pr-1.5 pb-[7px] text-[13px] leading-[1.4] font-semibold text-[#183c33] dark:text-[#e6f2e9] ${nested ? "pl-3" : "pl-1.5"}`}
          >
            {menu.label}
          </h3>
          <ul className="m-0 list-none p-0">
            {link && <li>{link}</li>}
            {menu.children.map((child) => (
              <SubmenuItem
                key={child._id}
                menu={child}
                pathname={pathname}
                fallbackIcon={menu.icon ?? fallbackIcon}
                nested
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </>
      ) : (
        link
      )}
    </li>
  );
}

export function SidebarMenuTree({
  menus,
  pathname,
  onNavigate,
}: {
  menus: readonly MenuTreeNode[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const id = useId();
  const root = useRef<HTMLUListElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusPanel = useRef(false);
  const hoverOpened = useRef(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [position, setPosition] = useState({ left: 264, top: 80 });
  const opened = menus.find((menu) => menu._id === openId);

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);

  const closePanel = useCallback(
    (restoreFocus = false) => {
      clearCloseTimer();
      hoverOpened.current = false;
      setOpenId(null);
      if (restoreFocus) trigger.current?.focus();
    },
    [clearCloseTimer],
  );

  function openPanel(
    menu: MenuTreeNode,
    button: HTMLButtonElement,
    focus = false,
    hover = false,
  ) {
    clearCloseTimer();
    if (hover && openId === menu._id) return;
    hoverOpened.current = hover;
    trigger.current = button;
    focusPanel.current = focus;
    setOpenId(menu._id);
    if (openId === menu._id && focus)
      panel.current?.querySelector<HTMLAnchorElement>("a[href]")?.focus();
  }

  function scheduleClose() {
    if (!hoverOpened.current) return;
    if (!window.matchMedia("(min-width: 1024px) and (hover: hover)").matches)
      return;
    clearCloseTimer();
    closeTimer.current = setTimeout(() => closePanel(), 180);
  }

  function navigate() {
    closePanel();
    onNavigate?.();
  }

  useLayoutEffect(() => {
    if (!openId) return;
    function placePanel() {
      if (!trigger.current || !panel.current) return;
      const anchor = trigger.current.getBoundingClientRect();
      const sidebar = trigger.current
        .closest("[data-workspace-sidebar]")
        ?.getBoundingClientRect();
      const bounds = panel.current.getBoundingClientRect();
      const left = Math.max(
        12,
        Math.min(
          (sidebar?.right ?? anchor.right) + 8,
          window.innerWidth - bounds.width - 12,
        ),
      );
      const top = Math.max(
        12,
        Math.min(anchor.top - 8, window.innerHeight - bounds.height - 12),
      );
      setPosition((previous) =>
        previous.left === left && previous.top === top
          ? previous
          : { left, top },
      );
    }
    placePanel();
    if (focusPanel.current) {
      panel.current?.querySelector<HTMLAnchorElement>("a[href]")?.focus();
      focusPanel.current = false;
    }
    window.addEventListener("resize", placePanel);
    window.addEventListener("scroll", placePanel, true);
    return () => {
      window.removeEventListener("resize", placePanel);
      window.removeEventListener("scroll", placePanel, true);
    };
  }, [openId]);

  useEffect(() => {
    if (!openId) return;
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        closePanel();
    }
    function dismissEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      closePanel(true);
    }
    const desktop = window.matchMedia("(min-width: 1024px)");
    const dismissOnResize = () => closePanel();
    desktop.addEventListener("change", dismissOnResize);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissEscape);
    return () => {
      desktop.removeEventListener("change", dismissOnResize);
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissEscape);
    };
  }, [openId, closePanel]);

  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  return (
    <ul
      ref={root}
      className="m-0 grid list-none gap-[5px] p-0"
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          closePanel();
      }}
    >
      {menus.map((menu) => {
        const expanded = opened?._id === menu._id;
        const active = menuContainsPath(menu, pathname);
        const submenuId = `${id}-${menu._id}`;
        return (
          <li key={menu._id} className="min-w-0" onPointerLeave={scheduleClose}>
            {menu.children.length ? (
              <button
                type="button"
                className={rootLinkClass}
                data-active={active || undefined}
                aria-expanded={expanded}
                aria-controls={expanded ? submenuId : undefined}
                ref={(node) => {
                  if (expanded && node) trigger.current = node;
                }}
                onPointerEnter={(event) => {
                  if (
                    event.pointerType === "mouse" &&
                    window.matchMedia("(min-width: 1024px) and (hover: hover)")
                      .matches
                  )
                    openPanel(menu, event.currentTarget, false, true);
                }}
                onClick={(event) => {
                  if (expanded && !hoverOpened.current) closePanel();
                  else openPanel(menu, event.currentTarget, event.detail === 0);
                }}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowRight") return;
                  event.preventDefault();
                  openPanel(menu, event.currentTarget, true);
                }}
              >
                <MenuIcon name={menu.icon} />
                <span>{menu.label}</span>
                <svg
                  className="shrink-0 text-[#5f716b] transition-transform duration-150 dark:text-[#b2c5b8] max-lg:group-aria-[expanded=true]:rotate-90"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m9 5 7 7-7 7" />
                </svg>
              </button>
            ) : menu.url ? (
              <Link
                href={menu.url}
                className={rootLinkClass}
                data-active={active || undefined}
                aria-current={pathname === menu.url ? "page" : undefined}
                onClick={navigate}
                onPointerEnter={() => closePanel()}
              >
                <MenuIcon name={menu.icon} />
                <span>{menu.label}</span>
              </Link>
            ) : null}

            {expanded && (
              <section
                ref={panel}
                id={submenuId}
                className="static my-2 mx-1 mb-3 flex max-h-96 w-auto max-w-none flex-col rounded-lg border border-[#dfe8e1] bg-white px-[5px] py-[9px] text-[#183c33] shadow-none dark:border-[#31463a] dark:bg-[#101d18] dark:text-[#e6f2e9] lg:fixed lg:z-50 lg:top-[var(--flyout-top,80px)] lg:left-[var(--flyout-left,264px)] lg:m-0 lg:max-h-[calc(100dvh-24px)] lg:w-[304px] lg:max-w-[calc(100vw-24px)] lg:p-2 lg:shadow-[0_12px_40px_#183c3321]"
                aria-label={`${menu.label} submenu`}
                style={
                  {
                    "--flyout-left": `${position.left}px`,
                    "--flyout-top": `${position.top}px`,
                  } as CSSProperties
                }
                onPointerEnter={clearCloseTimer}
                onPointerLeave={scheduleClose}
                onKeyDown={(event) => {
                  if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    closePanel(true);
                  }
                }}
              >
                <div className="min-h-0 overflow-y-auto overscroll-contain px-1 py-0.5 [scrollbar-width:thin] [scrollbar-color:#5f716b_transparent] dark:[scrollbar-color:#b2c5b8_transparent]">
                  <ul className="m-0 list-none p-0">
                    {menu.url && (
                      <li>
                        <Link
                          href={menu.url}
                          className={subLinkClass}
                          onClick={navigate}
                        >
                          <MenuIcon name={menu.icon} />
                          <span>Overview</span>
                        </Link>
                      </li>
                    )}
                    {menu.children.map((child) => (
                      <SubmenuItem
                        key={child._id}
                        menu={child}
                        pathname={pathname}
                        fallbackIcon={menu.icon}
                        onNavigate={navigate}
                      />
                    ))}
                  </ul>
                </div>
              </section>
            )}
          </li>
        );
      })}
    </ul>
  );
}
