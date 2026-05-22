import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useData } from '../components/DataContext';
import { DANGER, shared } from '../components/sharedStyles';
import { useTheme } from '../components/ThemeContext';

export default function SettingsScreen() {
  const { colors, theme, toggleTheme } = useTheme();
  const { dailyGoal, pricePerCig, clearLog, log, updateSettings } = useData();

  const [editingGoal, setEditingGoal] = useState(false);
  const [editingPrice, setEditingPrice] = useState(false);
  const [goalInput, setGoalInput] = useState(String(dailyGoal));
  const [priceInput, setPriceInput] = useState((pricePerCig * 20).toFixed(2));

  const handleReset = () => {
    Alert.alert(
      'Clear all data',
      'This will permanently delete your entire smoke log. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearLog },
      ]
    );
  };

  const saveGoal = () => {
    const val = parseInt(goalInput);
    if (!isNaN(val) && val > 0 && val <= 100) updateSettings({ dailyGoal: val });
    else setGoalInput(String(dailyGoal));
    setEditingGoal(false);
  };

  const savePrice = () => {
    const val = parseFloat(priceInput);
    if (!isNaN(val) && val > 0) updateSettings({ packPrice: val });
    else setPriceInput((pricePerCig * 20).toFixed(2));
    setEditingPrice(false);
  };

  const sh = shared(colors);
  const s = localStyles(colors);

  // Reusable settings row
  const Row = ({
    icon, label, value, right, onPress, danger,
  }: {
    icon: string; label: string; value?: string;
    right?: React.ReactNode; onPress?: () => void; danger?: boolean;
  }) => (
    <TouchableOpacity style={sh.row} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <View style={sh.rowLeft}>
        <View style={[sh.iconWrap, danger && sh.iconWrapDanger]}>
          <Ionicons name={icon as any} size={16} color={danger ? DANGER : colors.accentDim} />
        </View>
        <Text style={[sh.bodyText, danger && { color: DANGER }]}>{label}</Text>
      </View>
      {value !== undefined && <Text style={sh.mutedText}>{value}</Text>}
      {right}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={sh.safe}>
      <ScrollView contentContainerStyle={sh.scroll} showsVerticalScrollIndicator={false}>
        <Text style={sh.screenTitle}>Settings</Text>

        {/* Appearance */}
        <Text style={sh.sectionLabel}>Appearance</Text>
        <View style={sh.card}>
          <Row
            icon="moon-outline"
            label="Dark mode"
            right={
              <Switch
                value={theme === 'dark'}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.accent + '88' }}
                thumbColor={theme === 'dark' ? colors.accent : colors.textMuted}
              />
            }
          />
        </View>

        {/* Tracking */}
        <Text style={sh.sectionLabel}>Tracking</Text>
        <View style={sh.card}>
          {/* Daily goal — editable */}
          <View style={sh.row}>
            <View style={sh.rowLeft}>
              <View style={sh.iconWrap}>
                <Ionicons name="flag-outline" size={16} color={colors.accentDim} />
              </View>
              <Text style={sh.bodyText}>Daily goal</Text>
            </View>
            {editingGoal ? (
              <View style={sh.inputRow}>
                <TextInput
                  style={sh.input}
                  value={goalInput}
                  onChangeText={setGoalInput}
                  keyboardType="number-pad"
                  autoFocus
                  onBlur={saveGoal}
                  onSubmitEditing={saveGoal}
                  selectTextOnFocus
                  placeholderTextColor={colors.textFaint}
                />
                <Text style={sh.inputUnit}>cigs</Text>
                <TouchableOpacity onPress={saveGoal} style={sh.saveBtn}>
                  <Text style={sh.saveBtnText}>Save</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => { setGoalInput(String(dailyGoal)); setEditingGoal(true); }}
                style={sh.editableValue}
              >
                <Text style={sh.mutedText}>{dailyGoal} cigs</Text>
                <Ionicons name="pencil-outline" size={12} color={colors.textFaint} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            )}
          </View>

          <View style={sh.divider} />

          {/* Pack price — editable */}
          <View style={sh.row}>
            <View style={sh.rowLeft}>
              <View style={sh.iconWrap}>
                <Ionicons name="cash-outline" size={16} color={colors.accentDim} />
              </View>
              <Text style={sh.bodyText}>Pack price (20 cigs)</Text>
            </View>
            {editingPrice ? (
              <View style={sh.inputRow}>
                <Text style={sh.inputUnit}>€</Text>
                <TextInput
                  style={sh.input}
                  value={priceInput}
                  onChangeText={setPriceInput}
                  keyboardType="decimal-pad"
                  autoFocus
                  onBlur={savePrice}
                  onSubmitEditing={savePrice}
                  selectTextOnFocus
                  placeholderTextColor={colors.textFaint}
                />
                <TouchableOpacity onPress={savePrice} style={sh.saveBtn}>
                  <Text style={sh.saveBtnText}>Save</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => { setPriceInput((pricePerCig * 20).toFixed(2)); setEditingPrice(true); }}
                style={sh.editableValue}
              >
                <Text style={sh.mutedText}>€{(pricePerCig * 20).toFixed(2)}</Text>
                <Ionicons name="pencil-outline" size={12} color={colors.textFaint} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            )}
          </View>

          <View style={sh.divider} />
          <Row icon="pricetag-outline" label="Per cigarette" value={`€${pricePerCig.toFixed(2)}`} />
        </View>

        {/* Your data */}
        <Text style={sh.sectionLabel}>Your data</Text>
        <View style={sh.card}>
          <Row icon="list-outline" label="Total logged" value={`${log.length}`} />
          <View style={sh.divider} />
          <Row
            icon="calendar-outline"
            label="Tracking since"
            value={
              log.length > 0
                ? new Date(Math.min(...log.map((e) => e.timestamp))).toLocaleDateString([], {
                    month: 'short', day: 'numeric', year: 'numeric',
                  })
                : '—'
            }
          />
        </View>

        {/* Danger zone */}
        <Text style={sh.sectionLabel}>Danger zone</Text>
        <View style={sh.card}>
          <Row icon="trash-outline" label="Clear all data" onPress={handleReset} danger />
        </View>

        <Text style={sh.footer}>Ammen Ben Abbes · project made with Expo Go</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// No local styles needed — everything comes from sharedStyles
const localStyles = (c: ReturnType<typeof useTheme>['colors']) => StyleSheet.create({});
