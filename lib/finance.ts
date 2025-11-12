import type { Scenario, ProjectionResult } from './types';

function inRange(age: number, start: number, end: number): boolean {
  return age >= start && age <= end;
}

export function projectScenario(s: Scenario): ProjectionResult {
  const yearsCount = s.endAge - s.startAge + 1;
  const years = Array.from({ length: yearsCount }, (_, i) => i);
  const ages = years.map((i) => s.startAge + i);

  const assetSeries: Record<string, number[]> = {};
  const balancesNow: Record<string, number> = {};
  for (const a of s.assets) {
    assetSeries[a.id] = new Array(yearsCount).fill(0);
    balancesNow[a.id] = a.balance;
  }
  const cashSeries = new Array(yearsCount).fill(0);
  let cashBalance = 0;

  for (let idx = 0; idx < yearsCount; idx++) {
    const age = ages[idx];

    // Cash flows for this year
    const totalIncome = s.incomes
      .filter((f) => inRange(age, f.startAge, f.endAge))
      .reduce((acc, f) => acc + f.amountPerYear, 0);
    const totalExpense = s.expenses
      .filter((f) => inRange(age, f.startAge, f.endAge))
      .reduce((acc, f) => acc + Math.abs(f.amountPerYear), 0);

    const netCash = totalIncome - totalExpense;
    cashBalance += netCash;

    // Evolve assets independently (deterministic compounding)
    for (const a of s.assets) {
      const contrib = a.annualContribution ?? 0;
      const newBalance = (balancesNow[a.id] + contrib) * (1 + a.annualReturnRate);
      balancesNow[a.id] = newBalance;
      assetSeries[a.id][idx] = newBalance;
    }

    cashSeries[idx] = cashBalance; // 0% growth cash bucket
  }

  const netWorth = years.map((_, i) => {
    const assetsTotal = s.assets.reduce((sum, a) => sum + assetSeries[a.id][i], 0);
    return assetsTotal + cashSeries[i];
  });

  return { years, ages, assetSeries, cashSeries, netWorth };
}
