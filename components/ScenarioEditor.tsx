"use client";

import type { Asset, CashFlowItem, Scenario } from '../lib/types';
import { useId } from 'react';

interface Props {
  scenario: Scenario | null;
  onUpdate: (scenario: Scenario) => void;
}

function numberInputProps(min?: number, step?: number) {
  return { type: 'number', min, step } as const;
}

export default function ScenarioEditor({ scenario, onUpdate }: Props) {
  const idPrefix = useId();
  if (!scenario) return <div className="card">Select a scenario to edit.</div>;

  const update = (partial: Partial<Scenario>) => onUpdate({ ...scenario, ...partial });

  const updateAsset = (idx: number, partial: Partial<Asset>) => {
    const next = [...scenario.assets];
    next[idx] = { ...next[idx], ...partial } as Asset;
    update({ assets: next });
  };
  const addAsset = () => {
    const next: Asset = {
      id: crypto.randomUUID(),
      name: `Asset ${scenario.assets.length + 1}`,
      balance: 0,
      annualReturnRate: 0.05,
      annualContribution: 0,
    };
    update({ assets: [...scenario.assets, next] });
  };
  const removeAsset = (idx: number) => {
    const next = scenario.assets.filter((_, i) => i !== idx);
    update({ assets: next });
  };

  const updateFlow = (key: 'incomes' | 'expenses', idx: number, partial: Partial<CashFlowItem>) => {
    const next = [...scenario[key]];
    next[idx] = { ...next[idx], ...partial } as CashFlowItem;
    update({ [key]: next } as Partial<Scenario>);
  };
  const addFlow = (key: 'incomes' | 'expenses') => {
    const next: CashFlowItem = {
      id: crypto.randomUUID(),
      name: key === 'incomes' ? 'Income' : 'Expense',
      amountPerYear: key === 'incomes' ? 50000 : -20000,
      startAge: scenario.startAge,
      endAge: scenario.startAge,
    };
    update({ [key]: [...scenario[key], next] } as Partial<Scenario>);
  };
  const removeFlow = (key: 'incomes' | 'expenses', idx: number) => {
    const next = scenario[key].filter((_, i) => i !== idx);
    update({ [key]: next } as Partial<Scenario>);
  };

  return (
    <div className="card">
      <div className="grid" style={{ gridTemplateColumns: '1fr' }}>
        <div>
          <div className="section-title">Scenario</div>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', alignItems: 'center' }}>
            <label htmlFor={`${idPrefix}-name`}>Name</label>
            <input id={`${idPrefix}-name`} value={scenario.name} onChange={(e) => update({ name: e.target.value })} style={{ gridColumn: 'span 2' }} />
            <label htmlFor={`${idPrefix}-start`}>Start age</label>
            <input id={`${idPrefix}-start`} {...numberInputProps(0, 1)} value={scenario.startAge} onChange={(e) => update({ startAge: Number(e.target.value) })} />
            <label htmlFor={`${idPrefix}-end`}>End age</label>
            <input id={`${idPrefix}-end`} {...numberInputProps(0, 1)} value={scenario.endAge} onChange={(e) => update({ endAge: Number(e.target.value) })} />
          </div>
        </div>

        <div>
          <div className="section-title">Assets</div>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '28%' }}>Name</th>
                <th style={{ width: '18%' }}>Balance</th>
                <th style={{ width: '18%' }}>Return %</th>
                <th style={{ width: '18%' }}>Contribution</th>
                <th style={{ width: '18%' }}></th>
              </tr>
            </thead>
            <tbody>
              {scenario.assets.map((a, i) => (
                <tr key={a.id}>
                  <td>
                    <input value={a.name} onChange={(e) => updateAsset(i, { name: e.target.value })} />
                  </td>
                  <td>
                    <input {...numberInputProps(0, 0.01)} value={a.balance} onChange={(e) => updateAsset(i, { balance: Number(e.target.value) })} />
                  </td>
                  <td>
                    <input {...numberInputProps(0, 0.01)} value={a.annualReturnRate * 100} onChange={(e) => updateAsset(i, { annualReturnRate: Number(e.target.value) / 100 })} />
                  </td>
                  <td>
                    <input {...numberInputProps(0, 0.01)} value={a.annualContribution ?? 0} onChange={(e) => updateAsset(i, { annualContribution: Number(e.target.value) })} />
                  </td>
                  <td>
                    <button className="btn danger" onClick={() => removeAsset(i)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: 8 }}>
            <button className="btn" onClick={addAsset}>Add asset</button>
          </div>
        </div>

        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <div className="section-title">Incomes</div>
            <FlowTable items={scenario.incomes} onAdd={() => addFlow('incomes')} onRemove={(i) => removeFlow('incomes', i)} onChange={(i, p) => updateFlow('incomes', i, p)} />
          </div>
          <div>
            <div className="section-title">Expenses</div>
            <FlowTable items={scenario.expenses} onAdd={() => addFlow('expenses')} onRemove={(i) => removeFlow('expenses', i)} onChange={(i, p) => updateFlow('expenses', i, p)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function FlowTable({ items, onAdd, onRemove, onChange }: {
  items: CashFlowItem[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onChange: (index: number, partial: Partial<CashFlowItem>) => void;
}) {
  return (
    <div>
      <table className="table">
        <thead>
          <tr>
            <th style={{ width: '30%' }}>Name</th>
            <th style={{ width: '20%' }}>Amount/yr</th>
            <th style={{ width: '15%' }}>Start age</th>
            <th style={{ width: '15%' }}>End age</th>
            <th style={{ width: '20%' }}></th>
          </tr>
        </thead>
        <tbody>
          {items.map((f, i) => (
            <tr key={f.id}>
              <td>
                <input value={f.name} onChange={(e) => onChange(i, { name: e.target.value })} />
              </td>
              <td>
                <input type="number" step={0.01} value={f.amountPerYear} onChange={(e) => onChange(i, { amountPerYear: Number(e.target.value) })} />
              </td>
              <td>
                <input type="number" step={1} value={f.startAge} onChange={(e) => onChange(i, { startAge: Number(e.target.value) })} />
              </td>
              <td>
                <input type="number" step={1} value={f.endAge} onChange={(e) => onChange(i, { endAge: Number(e.target.value) })} />
              </td>
              <td>
                <button className="btn danger" onClick={() => onRemove(i)}>Remove</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 8 }}>
        <button className="btn" onClick={onAdd}>Add</button>
      </div>
    </div>
  );
}
