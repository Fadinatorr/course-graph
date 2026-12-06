import { emptyPlan } from "./plan";
import type { Catalog, Plan } from "./types";

/**
 * Plans are encoded into the URL hash so a shared link contains the whole
 * plan and the site can stay completely static.
 */
export function encodePlan(plan: Plan): string {
  const compact = plan.terms.map((term) => term.courses);
  const bytes = new TextEncoder().encode(JSON.stringify(compact));

  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function decodePlan(
  encoded: string,
  catalog: Catalog,
  maxTerms = 12,
): Plan | null {
  try {
    const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      Math.ceil(normalized.length / 4) * 4,
      "=",
    );
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));

    if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > maxTerms) {
      return null;
    }

    const known = new Set(catalog.courses.map((course) => course.code));
    const plan = emptyPlan(catalog, catalog.defaultStartYear, parsed.length);

    for (let index = 0; index < parsed.length; index += 1) {
      const codes: unknown = parsed[index];
      if (!Array.isArray(codes)) return null;

      const seen = new Set<string>();
      for (const code of codes) {
        if (typeof code !== "string" || !known.has(code) || seen.has(code)) {
          return null;
        }
        seen.add(code);
        plan.terms[index].courses.push(code);
      }
    }

    return plan;
  } catch {
    return null;
  }
}

export function planFromLocationHash(
  hash: string,
  catalog: Catalog,
): Plan | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const encoded = params.get("plan");
  return encoded ? decodePlan(encoded, catalog) : null;
}
