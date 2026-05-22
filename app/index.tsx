import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { useData } from '../components/DataContext';
import { shared } from '../components/sharedStyles';
import { useTheme } from '../components/ThemeContext';

function formatDuration(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}


export default function HomeScreen() {
  const { colors, theme, toggleTheme } = useTheme();
  const { addSmoke, todayCount, lastSmokeTime, totalSaved, dailyGoal, streak } = useData();
  const [now, setNow] = useState(Date.now());
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.04, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const handleSmoke = () => {
    Vibration.vibrate(40);
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.92, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
    addSmoke();
  };

  const elapsed = lastSmokeTime !== null ? now - lastSmokeTime + 1000 : null;
  const overGoal = todayCount >= dailyGoal;

  const sh = shared(colors);
  const s = localStyles(colors);

  return (
    <SafeAreaView style={sh.safe}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.appName}>LastSmoke</Text>
        <TouchableOpacity onPress={toggleTheme} style={s.themeToggle} activeOpacity={0.7}>
          <Ionicons name={theme === 'dark' ? 'moon' : 'sunny'} size={16} color={colors.accentDim} />
        </TouchableOpacity>
      </View>

      {/* Streak badge */}
      {streak > 0 && (
        <View style={sh.badge}>
          <Text style={sh.badgeText}>{streak} day streak</Text>
        </View>
      )}

      {/* Timer */}
      <View style={s.timerSection}>
        <Text style={s.timerValue}>
          {elapsed !== null ? formatDuration(elapsed) : '––:––:––'}
        </Text>
        <Text style={s.timerLabel}>since last cigarette</Text>
      </View>

      {/* Smoke button */}
      <View style={s.buttonArea}>
        <View style={s.ring2} />
        <View style={s.ring1} />
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={[s.smokeBtn, overGoal && s.smokeBtnOver]}
              onPress={handleSmoke}
              activeOpacity={0.85}
            >
              <Text style={s.smokeEmoji}>🚬</Text>
              <Text style={s.smokeBtnLabel}>I smoked</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </View>

      {/* Stats row */}
      <View style={s.statsRow}>
        <View style={sh.statCard}>
          <Text style={sh.label}>Today</Text>
          <Text style={[sh.serifValue, overGoal && { color: '#c87a6a' }]}>{todayCount}</Text>
          <Text style={sh.faintText}>of {dailyGoal} goal</Text>
        </View>
        <View style={sh.statCard}>
          <Text style={sh.label}>Saved</Text>
          <Text style={sh.serifValue}>€{totalSaved.toFixed(2)}</Text>
          <Text style={sh.faintText}>all time</Text>
        </View>
        <View style={sh.statCard}>
          <Text style={sh.label}>Cost</Text>
          <Text style={sh.serifValue}>€{(todayCount * 0.55).toFixed(2)}</Text>
          <Text style={sh.faintText}>today</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const localStyles = (c: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingTop: 8,
      paddingBottom: 4,
    },
    appName: {
      fontFamily: 'DMSerifDisplay_400Regular',
      fontSize: 22,
      color: c.text,
      letterSpacing: -0.5,
    },
    themeToggle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: c.card,
      borderWidth: 0.5,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    timerSection: {
      alignItems: 'center',
      paddingTop: 28,
      paddingBottom: 20,
    },
    timerValue: {
      fontFamily: 'DMSerifDisplay_400Regular',
      fontSize: 58,
      color: c.text,
      letterSpacing: -2,
      lineHeight: 64,
    },
    timerLabel: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 11,
      letterSpacing: 2,
      textTransform: 'uppercase',
      color: c.textMuted,
      marginTop: 4,
    },
    motivationText: {
      fontFamily: 'DMSans_400Regular',
      fontStyle: 'italic',
      fontSize: 13,
      color: c.textFaint,
      marginTop: 8,
    },
    buttonArea: {
      alignItems: 'center',
      justifyContent: 'center',
      height: 200,
      marginBottom: 24,
    },
    ring1: {
      position: 'absolute',
      width: 148,
      height: 148,
      borderRadius: 74,
      borderWidth: 0.5,
      borderColor: c.border,
    },
    ring2: {
      position: 'absolute',
      width: 172,
      height: 172,
      borderRadius: 86,
      borderWidth: 0.5,
      borderColor: c.borderFaint,
    },
    smokeBtn: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: c.card,
      borderWidth: 0.5,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    smokeBtnOver: {
      borderColor: '#c87a6a44',
      backgroundColor: c.surface,
    },
    smokeEmoji: { fontSize: 28 },
    smokeBtnLabel: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 9,
      letterSpacing: 1.5,
      textTransform: 'uppercase',
      color: c.textMuted,
    },
    statsRow: {
      flexDirection: 'row',
      gap: 10,
      paddingHorizontal: 20,
    },
  });
