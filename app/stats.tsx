import { useMemo } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SmokeEntry, useData } from '../components/DataContext';
import { DANGER, shared, SUCCESS } from '../components/sharedStyles';
import { useTheme } from '../components/ThemeContext';

function getStartOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDayLabel(dayKey: number) {
  const today = getStartOfDay(new Date());
  if (dayKey === today) return 'Today';
  if (dayKey === today - 86400000) return 'Yesterday';
  return new Date(dayKey).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

interface DayData {
  dayKey: number;
  label: string;
  count: number;
  entries: SmokeEntry[];
  cost: number;
  saved: number;
}

export default function StatsScreen() {
  const { colors } = useTheme();
  const { log, dailyGoal, pricePerCig } = useData();

  const days: DayData[] = useMemo(() => {
    const map: Record<number, SmokeEntry[]> = {};
    log.forEach((e) => {
      const key = getStartOfDay(new Date(e.timestamp));
      if (!map[key]) map[key] = [];
      map[key].push(e);
    });
    return Object.keys(map)
      .map(Number)
      .sort((a, b) => b - a)
      .map((dayKey) => {
        const entries = map[dayKey].sort((a, b) => b.timestamp - a.timestamp);
        const count = entries.length;
        return {
          dayKey,
          label: formatDayLabel(dayKey),
          count,
          entries,
          cost: parseFloat((count * pricePerCig).toFixed(2)),
          saved: parseFloat((Math.max(0, dailyGoal - count) * pricePerCig).toFixed(2)),
        };
      });
  }, [log, dailyGoal, pricePerCig]);

  const last7 = useMemo(() => {
    const today = getStartOfDay(new Date());
    return Array.from({ length: 7 }, (_, i) => {
      const dayKey = today - i * 86400000;
      const found = days.find((d) => d.dayKey === dayKey);
      return {
        dayKey,
        label: new Date(dayKey).toLocaleDateString([], { weekday: 'short' }).slice(0, 2),
        count: found?.count ?? 0,
      };
    }).reverse();
  }, [days]);

  const maxCount = Math.max(...last7.map((d) => d.count), dailyGoal);
  const totalCigs = log.length;
  const totalCost = parseFloat((totalCigs * pricePerCig).toFixed(2));
  const avgPerDay = days.length > 0 ? parseFloat((totalCigs / days.length).toFixed(1)) : 0;

  const sh = shared(colors);
  const s = localStyles(colors);

  return (
    <SafeAreaView style={sh.safe}>
      <ScrollView contentContainerStyle={sh.scroll} showsVerticalScrollIndicator={false}>
        <Text style={sh.screenTitle}>Stats</Text>

        {/* Summary cards */}
        <View style={s.row3}>
          <View style={sh.statCard}>
            <Text style={sh.label}>Total spent</Text>
            <Text style={sh.serifValue}>€{totalCost}</Text>
          </View>
          <View style={sh.statCard}>
            <Text style={sh.label}>Avg / day</Text>
            <Text style={sh.serifValue}>{avgPerDay}</Text>
          </View>
          <View style={sh.statCard}>
            <Text style={sh.label}>Days tracked</Text>
            <Text style={sh.serifValue}>{days.length}</Text>
          </View>
        </View>

        {/* 7-day bar chart */}
        <Text style={sh.sectionLabel}>Last 7 days</Text>
        <View style={s.chartWrap}>
          <View style={s.barsRow}>
            {last7.map((d) => {
              const barH = maxCount > 0 ? Math.max(4, (d.count / maxCount) * 120) : 4;
              const over = d.count > dailyGoal;
              return (
                <View key={d.dayKey} style={s.barCol}>
                  <Text style={s.barCount}>{d.count > 0 ? d.count : ''}</Text>
                  <View style={s.barTrack}>
                    <View style={[s.bar, { height: barH }, over ? s.barOver : s.barOk]} />
                  </View>
                  <Text style={s.barLabel}>{d.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Per-day log */}
        {days.length === 0 ? (
          <View style={sh.emptyState}>
            <Text style={sh.emptyText}>no data yet</Text>
            <Text style={sh.emptySubtext}>start logging from the home screen</Text>
          </View>
        ) : (
          days.map((day) => (
            <View key={day.dayKey} style={s.dayCard}>
              <View style={s.dayHeader}>
                <Text style={sh.serifLarge}>{day.label}</Text>
                <View style={s.dayMeta}>
                  <Text style={sh.mutedText}>{day.count} smoked</Text>
                  <Text style={[sh.mutedText, { color: colors.accent }]}>€{day.cost}</Text>
                  {day.saved > 0 && (
                    <Text style={[sh.faintText, { color: SUCCESS }]}>€{day.saved} saved</Text>
                  )}
                </View>
              </View>

              <View style={sh.progressTrack}>
                <View
                  style={[
                    sh.progressFill,
                    {
                      width: `${Math.min(100, (day.count / dailyGoal) * 100)}%`,
                      backgroundColor: day.count > dailyGoal ? DANGER : colors.accent,
                    },
                  ]}
                />
              </View>

              <View style={s.timesList}>
                {day.entries.slice(0, 5).map((e, i) => (
                  <View key={e.id} style={s.timeRow}>
                    <Text style={s.timeIndex}>{day.count - i}</Text>
                    <Text style={sh.mutedText}>{formatTime(e.timestamp)}</Text>
                  </View>
                ))}
                {day.entries.length > 5 && (
                  <Text style={[sh.faintText, { paddingLeft: 26, marginTop: 2 }]}>
                    +{day.entries.length - 5} more
                  </Text>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const localStyles = (c: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    row3: { flexDirection: 'row', gap: 10, marginBottom: 24 },
    chartWrap: {
      backgroundColor: c.surface,
      borderWidth: 0.5,
      borderColor: c.border,
      borderRadius: 16,
      padding: 16,
      paddingBottom: 8,
      marginBottom: 24,
    },
    barsRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      height: 160,
    },
    barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
    barCount: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 10,
      color: c.textMuted,
      marginBottom: 3,
    },
    barTrack: { width: 20, height: 120, justifyContent: 'flex-end' },
    bar: { width: 20, borderRadius: 4 },
    barOk: { backgroundColor: c.accent },
    barOver: { backgroundColor: DANGER },
    barLabel: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 10,
      color: c.textFaint,
      marginTop: 6,
      textTransform: 'uppercase',
    },
    dayCard: {
      backgroundColor: c.surface,
      borderWidth: 0.5,
      borderColor: c.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    dayHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 10,
    },
    dayMeta: { alignItems: 'flex-end', gap: 2 },
    timesList: { gap: 6 },
    timeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    timeIndex: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 10,
      color: c.textFaint,
      width: 16,
      textAlign: 'right',
    },
  });
