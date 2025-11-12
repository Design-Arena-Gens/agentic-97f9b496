"use client";

import type { Scenario } from './types';

const STORAGE_KEY = 'ignition_scenarios_v1';

let memoryStore: Scenario[] | null = null;

export function loadScenarios(): Scenario[] {
  try {
    if (typeof window === 'undefined') {
      return memoryStore ?? [];
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Scenario[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScenarios(scenarios: Scenario[]): void {
  try {
    if (typeof window === 'undefined') {
      memoryStore = scenarios;
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
  } catch {
    // ignore
  }
}
