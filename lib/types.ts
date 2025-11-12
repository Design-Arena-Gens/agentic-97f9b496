export interface Asset {
  id: string;
  name: string;
  balance: number; // current balance
  annualReturnRate: number; // e.g., 0.05 for 5%
  annualContribution?: number; // nominal yearly contribution
}

export interface CashFlowItem {
  id: string;
  name: string;
  amountPerYear: number; // positive for income, negative for expense
  startAge: number; // inclusive
  endAge: number; // inclusive
}

export interface Scenario {
  id: string;
  name: string;
  startAge: number;
  endAge: number;
  assets: Asset[];
  incomes: CashFlowItem[];
  expenses: CashFlowItem[];
}

export interface ProjectionResult {
  years: number[]; // offsets from startAge, e.g., 0..N
  ages: number[]; // actual ages per year
  assetSeries: Record<string, number[]>; // per-asset balances per year
  cashSeries: number[]; // cash balance from net flows (0% growth)
  netWorth: number[]; // total per year
}
