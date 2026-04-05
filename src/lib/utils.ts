import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function severityToLabel(severity: number): "Low" | "Guarded" | "Elevated" | "High" | "Critical" {
  if (severity <= 1) return "Low";
  if (severity === 2) return "Guarded";
  if (severity === 3) return "Elevated";
  if (severity === 4) return "High";
  return "Critical";
}

export function severityToColorClass(severity: number): string {
  if (severity <= 2) return "text-success";
  if (severity === 3) return "text-warning";
  if (severity === 4) return "text-orange-500";
  return "text-danger";
}

export function toCountryRegion(lat: number, lng: number): { country: string; region: string } {
  if (lat > 24 && lat < 50 && lng > -125 && lng < -66) return { country: "United States", region: "North America" };
  if (lat > 41 && lat < 84 && lng > -141 && lng < -52) return { country: "Canada", region: "North America" };
  if (lat > 35 && lat < 72 && lng > -10 && lng < 40) return { country: "Europe", region: "Europe" };
  if (lat > 5 && lat < 38 && lng > 26 && lng < 65) return { country: "Middle East", region: "Middle East" };
  if (lat > 6 && lat < 38 && lng > 68 && lng < 97) return { country: "India", region: "South Asia" };
  if (lat > 18 && lat < 54 && lng > 122 && lng < 146) return { country: "Japan", region: "East Asia" };
  if (lat > 18 && lat < 54 && lng > 73 && lng < 136) return { country: "East Asia", region: "East Asia" };
  if (lat > -10 && lat < 22 && lng > 95 && lng < 141) return { country: "Southeast Asia", region: "Southeast Asia" };
  if (lat > -44 && lat < -9 && lng > 112 && lng < 154) return { country: "Australia", region: "Oceania" };
  if (lat > -56 && lat < 13 && lng > -82 && lng < -34) return { country: "South America", region: "South America" };
  if (lat > -35 && lat < 37 && lng > -18 && lng < 52) return { country: "Africa", region: "Africa" };
  return { country: "International", region: "Global" };
}

export function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const output: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    output.push(item);
  }
  return output;
}
