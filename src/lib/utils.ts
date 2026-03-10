import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Furniture } from "@/types/game";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const assetMap = import.meta.glob("../assets/**/*", {
  eager: true,
  import: "default",
}) as Record<string, string>;

function resolveStaticAsset(path?: string): string {
  if (!path) return "";

  // External or already-resolved URLs
  if (/^(https?:)?\/\//.test(path)) {
    return path;
  }

  let modulePath: string | null = null;

  if (path.startsWith("/src/")) {
    modulePath = path.replace("/src/", "../");
  } else if (path.startsWith("src/")) {
    modulePath = path.replace("src/", "../");
  } else if (path.startsWith("/assets/")) {
    modulePath = `../${path.slice(1)}`;
  } else if (path.startsWith("assets/")) {
    modulePath = `../${path}`;
  } else if (path.startsWith("../")) {
    modulePath = path;
  } else {
    modulePath = `../assets/${path}`;
  }

  if (modulePath) {
    const normalizedModulePath = modulePath.replace(/\/{2,}/g, "/");
    const resolved = assetMap[normalizedModulePath];
    if (resolved) {
      return resolved;
    }
    return new URL(normalizedModulePath, import.meta.url).href;
  }

  return path;
}

export function getMenuImage(item: Furniture): string {
  return resolveStaticAsset(item.menuImage ?? item.image);
}

export function getAssetImage(item: Furniture): string {
  return resolveStaticAsset(item.assetImage ?? item.image);
}
