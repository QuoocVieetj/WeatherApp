import { iconForWeather } from '@/services/weather';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { HourlyForecastItem } from './types';

type Props = { items: HourlyForecastItem[] };

export default function HourlyList({ items }: Props) {
  return (
    <View testID="hourly-section" accessibilityLabel="hourly-section" style={styles.container}>
      <FlatList
        data={items.slice(0, 12)}
        keyExtractor={(it, idx) => it.time + idx}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item, index }) => {
          const date = new Date(item.time);
          const label = index === 0 ? 'Bây giờ' : date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
          return (
            <View testID="hourly-item" accessibilityLabel={`hourly-item-${index}`} style={styles.card}>
              <Text style={styles.time}>{label}</Text>
              <Ionicons name={iconForWeather(item.weatherCode) as any} size={22} color="#0ea5e9" />
              <Text style={styles.temp}>{Math.round(item.temperatureC)}°</Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 16 },
  card: { width: 72, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 10, paddingHorizontal: 8, marginRight: 10, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 6 }, shadowRadius: 8, elevation: 2 },
  time: { color: '#6b7280', marginBottom: 6 },
  temp: { fontWeight: '700' },
});


