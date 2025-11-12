"use client";

import { useEffect, useMemo, useState } from 'react';
import ScenarioList from '../components/ScenarioList';
import ScenarioEditor from '../components/ScenarioEditor';
import ProjectionChart from '../components/ProjectionChart';
import type { Scenario } from '../lib/types';
import { loadScenarios, saveScenarios } from '../lib/storage';
import { projectScenario } from '../lib/finance';

function seedScenario(): Scenario {
  return {
    id: crypto.randomUUID(),
    name: 'Base Case',
    startAge: 30,
    endAge: 70,
    assets: [
      { id: crypto.randomUUID(), name: '401k', balance: 40000, annualReturnRate: 0.06, annualContribution: 19500 },
      { id: crypto.randomUUID(), name: 'Brokerage', balance: 10000, annualReturnRate: 0.05, annualContribution: 6000 },
    ],
    incomes: [
      { id: crypto.randomUUID(), name: 'Salary', amountPerYear: 120000, startAge: 30, endAge: 60 },
    ],
    expenses: [
      { id: crypto.randomUUID(), name: 'Living', amountPerYear: -70000, startAge: 30, endAge: 70 },
    ],
  };
}

export default function Page() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Load once
  useEffect(() => {
    const loaded = loadScenarios();
    if (loaded.length === 0) {
      const s = seedScenario();
      setScenarios([s]);
      setSelectedId(s.id);
    } else {
      setScenarios(loaded);
      setSelectedId(loaded[0]?.id ?? null);
    }
  }, []);

  // Persist
  useEffect(() => {
    if (scenarios) saveScenarios(scenarios);
  }, [scenarios]);

  const selected = useMemo(() => scenarios.find((s) => s.id === selectedId) ?? null, [scenarios, selectedId]);

  const onCreate = () => {
    const base = seedScenario();
    base.name = `Scenario ${scenarios.length + 1}`;
    setScenarios((prev) => [...prev, base]);
    setSelectedId(base.id);
  };

  const onDelete = (id: string) => {
    const next = scenarios.filter((s) => s.id !== id);
    setScenarios(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? null);
  };

  const onRename = (id: string, name: string) => {
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
  };

  const onUpdate = (scenario: Scenario) => {
    setScenarios((prev) => prev.map((s) => (s.id === scenario.id ? scenario : s)));
  };

  const projection = selected ? projectScenario(selected) : null;
  const assetNamesById = useMemo(() => {
    const map: Record<string, string> = {};
    if (selected) selected.assets.forEach((a) => (map[a.id] = a.name));
    return map;
  }, [selected]);

  return (
    <div className="grid" style={{ gridTemplateColumns: '1fr' }}>
      <ScenarioList
        scenarios={scenarios}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onCreate={onCreate}
        onDelete={onDelete}
        onRename={onRename}
      />

      <ScenarioEditor scenario={selected} onUpdate={onUpdate} />

      <div className="grid" style={{ gridTemplateColumns: '1fr' }}>
        <ProjectionChart result={projection} assetNamesById={assetNamesById} />
        {projection && (
          <div className="card">
            <div className="section-title">Summary</div>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              <SummaryItem label="Start age" value={selected!.startAge} />
              <SummaryItem label="End age" value={selected!.endAge} />
              <SummaryItem label="Horizon (years)" value={selected!.endAge - selected!.startAge} />
              <SummaryItem label="Start net worth" valueAsCurrency={selected!.assets.reduce((a, b) => a + b.balance, 0)} />
              <SummaryItem label="End net worth" valueAsCurrency={projection.netWorth.at(-1) ?? 0} />
              <SummaryItem label="Assets tracked" value={selected!.assets.length} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryItem({ label, value, valueAsCurrency }: { label: string; value?: number | string; valueAsCurrency?: number }) {
  const display = typeof valueAsCurrency === 'number' ? currency(valueAsCurrency) : value;
  return (
    <div>
      <div className="small">{label}</div>
      <div style={{ fontWeight: 700 }}>{display}</div>
    </div>
  );
}

function currency(n: number) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}
