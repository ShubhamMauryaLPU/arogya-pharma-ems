"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { menuContainsPath } from "../private-navigation";
import type { MenuTreeNode } from "../types";
import { MenuIcon } from "./menu-icon";
import styles from "./sidebar-menu-tree.module.css";

function SubmenuItem({ menu, pathname, fallbackIcon, onNavigate }: {
  menu: MenuTreeNode;
  pathname: string;
  fallbackIcon?: string;
  onNavigate: () => void;
}) {
  const link = menu.url ? (
    <Link href={menu.url} className={styles.subLink} data-active={menuContainsPath(menu, pathname) || undefined} aria-current={pathname === menu.url ? "page" : undefined} onClick={onNavigate}>
      <MenuIcon name={menu.icon ?? fallbackIcon} />
      <span>{menu.children.length ? "Overview" : menu.label}</span>
    </Link>
  ) : null;

  return (
    <li className={styles.subItem}>
      {menu.children.length ? (
        <>
          <h3 className={styles.subGroupTitle}>{menu.label}</h3>
          <ul className={styles.subGroupList}>
            {link && <li>{link}</li>}
            {menu.children.map(child => <SubmenuItem key={child._id} menu={child} pathname={pathname} fallbackIcon={menu.icon ?? fallbackIcon} onNavigate={onNavigate} />)}
          </ul>
        </>
      ) : link}
    </li>
  );
}

export function SidebarMenuTree({ menus, pathname, onNavigate }: {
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
  const opened = menus.find(menu => menu._id === openId);

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);

  const closePanel = useCallback((restoreFocus = false) => {
    clearCloseTimer();
    hoverOpened.current = false;
    setOpenId(null);
    if (restoreFocus) trigger.current?.focus();
  }, [clearCloseTimer]);

  function openPanel(menu: MenuTreeNode, button: HTMLButtonElement, focus = false, hover = false) {
    clearCloseTimer();
    if (hover && openId === menu._id) return;
    hoverOpened.current = hover;
    trigger.current = button;
    focusPanel.current = focus;
    setOpenId(menu._id);
    if (openId === menu._id && focus) panel.current?.querySelector<HTMLAnchorElement>("a[href]")?.focus();
  }

  function scheduleClose() {
    if (!hoverOpened.current) return;
    if (!window.matchMedia("(min-width: 1024px) and (hover: hover)").matches) return;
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
      const sidebar = trigger.current.closest("[data-workspace-sidebar]")?.getBoundingClientRect();
      const bounds = panel.current.getBoundingClientRect();
      const left = Math.max(12, Math.min((sidebar?.right ?? anchor.right) + 8, window.innerWidth - bounds.width - 12));
      const top = Math.max(12, Math.min(anchor.top - 8, window.innerHeight - bounds.height - 12));
      setPosition(previous => previous.left === left && previous.top === top ? previous : { left, top });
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
      if (event.target instanceof Node && !root.current?.contains(event.target)) closePanel();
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
    <ul ref={root} className={styles.menuList} onBlur={event => {
      if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) closePanel();
    }}>
      {menus.map(menu => {
        const expanded = opened?._id === menu._id;
        const selected = opened ? expanded : menuContainsPath(menu, pathname);
        const submenuId = `${id}-${menu._id}`;
        return (
          <li key={menu._id} className={styles.rootItem} onPointerLeave={scheduleClose}>
            {menu.children.length ? (
              <button
                type="button"
                className={styles.rootLink}
                data-active={selected || undefined}
                aria-expanded={expanded}
                aria-controls={expanded ? submenuId : undefined}
                ref={node => { if (expanded && node) trigger.current = node; }}
                onPointerEnter={event => {
                  if (event.pointerType === "mouse" && window.matchMedia("(min-width: 1024px) and (hover: hover)").matches) openPanel(menu, event.currentTarget, false, true);
                }}
                onClick={event => {
                  if (expanded && !hoverOpened.current) closePanel();
                  else openPanel(menu, event.currentTarget, event.detail === 0);
                }}
                onKeyDown={event => {
                  if (event.key !== "ArrowRight") return;
                  event.preventDefault();
                  openPanel(menu, event.currentTarget, true);
                }}
              >
                <MenuIcon name={menu.icon} />
                <span>{menu.label}</span>
                <svg className={styles.chevron} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
              </button>
            ) : menu.url ? (
              <Link href={menu.url} className={styles.rootLink} data-active={selected || undefined} aria-current={pathname === menu.url ? "page" : undefined} onClick={navigate} onPointerEnter={() => closePanel()}>
                <MenuIcon name={menu.icon} />
                <span>{menu.label}</span>
              </Link>
            ) : null}

            {expanded && (
              <section
                ref={panel}
                id={submenuId}
                className={styles.flyout}
                aria-label={`${menu.label} submenu`}
                style={{ "--flyout-left": `${position.left}px`, "--flyout-top": `${position.top}px` } as CSSProperties}
                onPointerEnter={clearCloseTimer}
                onPointerLeave={scheduleClose}
                onKeyDown={event => {
                  if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    closePanel(true);
                  }
                }}
              >
                <div className={styles.flyoutBody}>
                  <ul className={styles.subGroupList}>
                    {menu.url && <li><Link href={menu.url} className={styles.subLink} onClick={navigate}><MenuIcon name={menu.icon} /><span>Overview</span></Link></li>}
                    {menu.children.map(child => <SubmenuItem key={child._id} menu={child} pathname={pathname} fallbackIcon={menu.icon} onNavigate={navigate} />)}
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
