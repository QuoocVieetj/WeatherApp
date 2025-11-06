import { describeWeather, iconForWeather } from '@/services/weather';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CurrentWeather } from './types';

type Props = { city: string; current: CurrentWeather };

export default function CurrentCard({ city, current }: Props) {
  const icon = iconForWeather(current.weatherCode);
  const displayCity = city === 'Vị trí hiện tại' ? 'TP. Hồ Chí Minh' : city;
  return (
    <LinearGradient testID="current-weather-card" accessibilityLabel="current-weather-card" colors={["#3b82f6", "#0ea5e9"]} style={styles.container} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <Text testID="city-name" accessibilityLabel="city-name" style={styles.city}>{displayCity}</Text>
      <Text style={styles.subtitle}>{new Date().toLocaleDateString('vi-VN', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
      <View style={styles.row}>
        <Ionicons name={icon as any} size={72} color="#fff" />
        <Text testID="temperature" accessibilityLabel="temperature" style={styles.temp}>{Math.round(current.temperatureC)}°</Text>
      </View>
      <Text testID="weather-condition" accessibilityLabel="weather-condition" style={styles.condition}>{describeWeather(current.weatherCode)}</Text>
      <View style={styles.statsRow}>
        <View style={styles.stat}><Text style={styles.statLabel}>Độ ẩm</Text><Text testID="humidity" accessibilityLabel="humidity" style={styles.statValue}>{current.humidityPct ?? 0}%</Text></View>
        <View style={styles.stat}><Text style={styles.statLabel}>Gió</Text><Text testID="wind-speed" accessibilityLabel="wind-speed" style={styles.statValue}>{current.windKmh ?? 0} km/h</Text></View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 24, padding: 20 },
  city: { color: '#fff', fontSize: 22, fontWeight: '700' },
  subtitle: { color: '#dbeafe', marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 16 },
  temp: { color: '#fff', fontSize: 64, fontWeight: '800' },
  condition: { color: '#e5e7eb', marginTop: 6, fontSize: 16 },
  statsRow: { marginTop: 16, flexDirection: 'row', justifyContent: 'space-between' },
  stat: { backgroundColor: 'rgba(255,255,255,0.15)', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14 },
  statLabel: { color: '#e0f2fe', fontSize: 12 },
  statValue: { color: '#fff', fontSize: 16, fontWeight: '700' },
});


