import React, { useState } from 'react';
import { View } from 'react-native';
import PredictionCard from './PredictionCard';
import QuickFacts from './QuickFacts';
import DateEntry from './DateEntry';
import SavedPeriods from './SavedPeriods';
import { addDays } from '../dates';

export default function HomeScreen({ data, info, today, update }) {
  const { periods } = data;
  const periodLen = data.periodLen ?? 5;
  const latest = periods[0];

  const [draft, setDraft] = useState({
    start: latest ? latest.start : today,
    end: latest ? latest.end : addDays(today, periodLen - 1),
  });

  const save = (range) => {
    const s = range?.start ?? draft.start;
    const e = range?.end ?? draft.end;
    if (e < s) return false;
    const rest = periods.filter((p) => p.end < s || p.start > e);
    const next = [{ start: s, end: e }, ...rest].sort((a, b) => (a.start < b.start ? 1 : -1));
    update({ periods: next });
    return true;
  };

  const editPeriod = (oldPeriod, newStart, newEnd) => {
    if (newEnd < newStart) return;
    const withoutOld = periods.filter((p) => p.start !== oldPeriod.start);
    const nonOverlapping = withoutOld.filter((p) => p.end < newStart || p.start > newEnd);
    const next = [{ start: newStart, end: newEnd }, ...nonOverlapping].sort((a, b) => (a.start < b.start ? 1 : -1));
    update({ periods: next });
  };

  const remove = (p) => update({ periods: periods.filter((x) => x.start !== p.start) });

  return (
    <View style={{ gap: 26 }}>
      <View style={{ gap: 12 }}>
        <PredictionCard info={info} />
        <QuickFacts info={info} />
      </View>

      <DateEntry
        start={draft.start}
        end={draft.end}
        today={today}
        periodLen={periodLen}
        onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))}
        onSave={save}
      />

      <SavedPeriods
        periods={periods}
        today={today}
        onEdit={editPeriod}
        onDelete={remove}
      />
    </View>
  );
}
