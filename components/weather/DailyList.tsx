import { describeWeather, iconForWeather } from '@/services/weather';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DailyForecastItem } from './types';

type Props = { items: DailyForecastItem[] };

export default function DailyList({ items }: Props) {
  return (
    <View testID="daily-section" accessibilityLabel="daily-section" style={styles.container}>
      {items.slice(0, 7).map((d, index) => {
        const date = new Date(d.date);
        const day = date.toLocaleDateString('vi-VN', { weekday: 'short' });
        return (
          <View key={d.date} testID="daily-item" accessibilityLabel={`daily-item-${index}`} style={styles.row}>
            <Text style={styles.day}>{day}</Text>
            <Ionicons name={iconForWeather(d.weatherCode) as any} size={20} color="#0ea5e9" />
            <Text style={styles.temp}>{Math.round(d.maxC)}°C</Text>
            <Text style={styles.desc}>{describeWeather(d.weatherCode)}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', borderRadius: 18, padding: 10 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 12, marginVertical: 6, gap: 12 },
  day: { width: 40, color: '#374151', fontWeight: '600' },
  temp: { width: 56, fontWeight: '700' },
  desc: { color: '#6b7280' },
});


