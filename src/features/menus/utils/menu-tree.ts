import type { FlatMenuItem, MenuTreeNode } from "@/features/menus/types";

/**
 * Convert flat menu items (linked via `parent`) into a sequence-sorted tree.
 * Orphans whose parent is absent are promoted to root so no menu is lost.
 */
export function buildMenuTree(items: readonly FlatMenuItem[]): MenuTreeNode[] {
  const nodeMap = new Map<string, MenuTreeNode>();
  for (const item of items) {
    nodeMap.set(item._id, { ...item, children: [] });
  }

  const roots: MenuTreeNode[] = [];
  for (const item of items) {
    const node = nodeMap.get(item._id);
    if (!node) continue;
    const parentNode = item.parent && item.parent !== item._id ? nodeMap.get(item.parent) : undefined;
    if (parentNode) {
      parentNode.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const visited = new Set<string>();
  const sortBranch = (nodes: MenuTreeNode[]): MenuTreeNode[] => {
    nodes.sort((a, b) => a.sequence - b.sequence || a.label.localeCompare(b.label));
    for (const node of nodes) {
      if (visited.has(node._id)) {
        node.children = [];
        continue;
      }
      visited.add(node._id);
      if (node.children.length > 0) {
        sortBranch(node.children);
      }
    }
    return nodes;
  };

  return sortBranch(roots);
}

export function flattenMenus(nodes: readonly MenuTreeNode[]): MenuTreeNode[] {
  return nodes.flatMap((node) => [node, ...flattenMenus(node.children ?? [])]);
}

/** Keep nodes that match the search term or have a matching descendant. */
export function filterMenuTreeBySearch(
  nodes: readonly MenuTreeNode[],
  rawTerm: string,
): MenuTreeNode[] {
  const term = rawTerm.trim().toLowerCase();
  if (!term) return [...nodes];

  return nodes.flatMap((node) => {
    const selfMatches =
      node.label.toLowerCase().includes(term) ||
      (node.url ?? "").toLowerCase().includes(term) ||
      (node.action ?? "").toLowerCase().includes(term);

    const matchingChildren = filterMenuTreeBySearch(node.children ?? [], term);
    if (!selfMatches && !matchingChildren.length) return [];

    return [
      {
        ...node,
        children: selfMatches && !matchingChildren.length ? node.children : matchingChildren,
      },
    ];
  });
}

export type MenuUserTypeFilter = "all" | "employee" | "customer" | "none";

/** Keep nodes matching the selected userType or containing matching descendants. */
export function filterMenuTreeByUserType(
  nodes: readonly MenuTreeNode[],
  userType: MenuUserTypeFilter,
): MenuTreeNode[] {
  if (userType === "all") return [...nodes];

  return nodes.flatMap((node) => {
    const selfMatches =
      userType === "none" ? node.userType == null : node.userType === userType;
    const matchingChildren = filterMenuTreeByUserType(node.children ?? [], userType);
    if (!selfMatches && !matchingChildren.length) return [];

    return [
      {
        ...node,
        children: matchingChildren,
      },
    ];
  });
}

export function collectSubtreeIds(node: MenuTreeNode): string[] {
  return [node._id, ...(node.children ?? []).flatMap(collectSubtreeIds)];
}

export function collectAncestorIds(
  targetId: string,
  nodes: readonly MenuTreeNode[],
  trail: string[] = [],
): string[] {
  for (const node of nodes) {
    if (node._id === targetId) return trail;
    const found = collectAncestorIds(targetId, node.children ?? [], [...trail, node._id]);
    if (found.length) return found;
  }
  return [];
}
