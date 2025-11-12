"use client";

import type { Scenario } from '../lib/types';
import { useMemo } from 'react';

interface Props {
  scenarios: Scenario[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
}

export default function ScenarioList({ scenarios, selectedId, onSelect, onCreate, onDelete, onRename }: Props) {
  const sorted = useMemo(() => [...scenarios].sort((a, b) => a.name.localeCompare(b.name)), [scenarios]);

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontWeight: 700 }}>Scenarios</div>
        <button className="btn" onClick={onCreate}>New</button>
      </div>
      <div style={{ marginTop: 8 }}>
        {sorted.length === 0 && <div className="small">No scenarios yet. Create one to begin.</div>}
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {sorted.map((s) => (
            <li key={s.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px 0' }}>
              <input
                value={s.name}
                onChange={(e) => onRename(s.id, e.target.value)}
                style={{ flex: 1, padding: '4px 6px' }}
              />
              <button
                className="btn secondary"
                onClick={() => onSelect(s.id)}
                aria-pressed={selectedId === s.id}
              >
                {selectedId === s.id ? 'Selected' : 'Select'}
              </button>
              <button className="btn danger" onClick={() => onDelete(s.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
