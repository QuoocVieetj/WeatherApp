import CurrentCard from '@/components/weather/CurrentCard';
import DailyList from '@/components/weather/DailyList';
import HourlyList from '@/components/weather/HourlyList';
import { WeatherBundle } from '@/components/weather/types';
import { VIETNAM_PROVINCES } from '@/constants/vn-provinces';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { fetchWeatherByCity, fetchWeatherByCoords } from '@/services/weather';
import { getHistory, pushHistory, removeHistory } from '@/utils/storage';
import * as Location from 'expo-location';
import React, { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const [query, setQuery] = useState('Hồ Chí Minh');
  const [data, setData] = useState<WeatherBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const colors = useMemo(() => ({
    bg: colorScheme === 'dark' ? '#0b1220' : '#f3f4f6',
    text: colorScheme === 'dark' ? '#e5e7eb' : '#111827',
    dim: colorScheme === 'dark' ? '#9ca3af' : '#6b7280',
    card: '#fff',
  }), [colorScheme]);
  const vnSuggest = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return [] as string[];
    return VIETNAM_PROVINCES.filter((p) => p.toLowerCase().includes(q)).slice(0, 8);
  }, [searchInput]);

  async function load() {
    setLoading(true);
    setError(null);
    const res = await fetchWeatherByCity(query);
    if (!res) setError('Không tìm thấy dữ liệu thời tiết. Kiểm tra kết nối mạng hoặc thử tên khác.');
    setData(res);
    setLoading(false);
  }

  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        setError(null);
        // Thử lấy vị trí hiện tại, nếu thất bại sẽ fallback HCM
        const enabled = await Location.hasServicesEnabledAsync();
        const perm = await Location.requestForegroundPermissionsAsync();
        if (enabled && perm.status === 'granted') {
          const last = await Location.getLastKnownPositionAsync();
          let pos = last;
          try {
            pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest, maximumAge: 10_000, timeout: 10_000 });
          } catch {}
          if (pos) {
            const res = await fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
            if (res) {
              setData(res);
              setQuery(res.city);
              setSearchInput('');
              setLoading(false);
              return;
            }
          }
        }
      } catch {}
      // Fallback: TP. Hồ Chí Minh
      setQuery('Hồ Chí Minh');
      setSearchInput('');
      const res = await fetchWeatherByCity('Hồ Chí Minh, Vietnam');
      if (!res) setError('Không thể tải dữ liệu cho TP. Hồ Chí Minh.');
      setData(res);
      setLoading(false);
    }
    init();
    getHistory().then(setHistory);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    searchQuery = searchQuery.trim();
    // Nếu khớp tỉnh VN, ưu tiên tìm với ", Vietnam" để chính xác hơn
    const matched = VIETNAM_PROVINCES.find((p) => p.toLowerCase() === searchQuery.toLowerCase());
    if (matched) {
      setQuery(matched);
      setSearchInput('');
      setLoading(true);
      setError(null);
      const res = await fetchWeatherByCity(`${matched}, Vietnam`);
      if (!res) setError('Không tìm thấy dữ liệu thời tiết.');
      setData(res);
      setLoading(false);
    } else {
      setQuery(searchQuery);
      setSearchInput('');
      await load();
    }
    const next = await pushHistory(searchQuery);
    setHistory(next);
  };

  const onSubmitSearch = () => {
    handleSearch(searchInput || query);
  };

  const useMyLocation = async () => {
    try {
      setLoading(true);
      setError(null);
      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        setError('Hãy bật Dịch vụ định vị (Location Services) trên thiết bị.');
        setLoading(false);
        return;
      }
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        setError('Ứng dụng chưa có quyền vị trí. Hãy cấp quyền trong Cài đặt.');
        setLoading(false);
        return;
      }
      // Dùng last known (nếu có) để đỡ lệch khi GPS đang khóa vệ tinh
      const last = await Location.getLastKnownPositionAsync();
      let pos = last;
      // Sau đó cố gắng lấy vị trí chính xác cao trong giới hạn thời gian
      try {
        pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Highest,
          maximumAge: 10_000,
          timeout: 12_000,
        });
      } catch {}
      if (!pos) {
        setError('Không lấy được vị trí GPS. Hãy thử lại ngoài trời/ bật GPS.');
        setLoading(false);
        return;
      }
      const res = await fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
      if (!res) setError('Không lấy được thời tiết từ vị trí');
      setData(res);
      if (res) setQuery(res.city);
      setSearchInput('');
      setLoading(false);
    } catch (e) {
      setError('Lỗi lấy vị trí (có thể do mô phỏng không có GPS/đang bị chặn)');
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top + 8 }]} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <TextInput
        testID="search-input"
        accessibilityLabel="search-input"
        value={searchInput}
        onChangeText={setSearchInput}
        onFocus={() => setSearchInput('')}
        onSubmitEditing={onSubmitSearch}
        placeholder="Tìm kiếm"
        placeholderTextColor="#6b7280"
        returnKeyType="search"
        style={styles.search}
      />
      <View style={styles.actionsRow}>
        <TouchableOpacity testID="search-button" accessibilityLabel="search-button" onPress={onSubmitSearch} style={styles.actionBtn}><Text style={styles.actionText}>Tìm kiếm</Text></TouchableOpacity>
        <TouchableOpacity testID="location-button" accessibilityLabel="location-button" onPress={useMyLocation} style={styles.actionBtn}><Text style={styles.actionText}>Vị trí của tôi</Text></TouchableOpacity>
      </View>
      {!!vnSuggest.length && (
        <View testID="suggestions-container" style={styles.suggestWrap}>
          {vnSuggest.map((name) => (
            <TouchableOpacity testID="suggestion-chip" accessibilityLabel={`suggestion-chip-${name}`} key={name} onPress={() => handleSearch(name)} style={styles.suggestChip}>
              <Text style={styles.suggestText}>{name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {!!history.length && (
        <View testID="history-container" style={styles.historyRow}>
          {history.map((h) => (
            <View key={h} testID="history-chip" accessibilityLabel={`history-chip-${h}`} style={styles.historyChip}>
              <TouchableOpacity onPress={() => handleSearch(h)}>
                <Text style={styles.historyText}>{h}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="history-delete"
                accessibilityLabel={`history-delete-${h}`}
                style={styles.historyDeleteBtn}
                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                onPress={async () => { const next = await removeHistory(h); setHistory(next); }}
              >
                <Text style={styles.historyDelete}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
      {loading && <Text testID="loading-indicator" accessibilityLabel="loading-indicator" style={styles.dim}>Đang tải...</Text>}
      {error && !loading && <Text testID="error-message" accessibilityLabel="error-message" style={styles.error}>{error}</Text>}
      {data && !loading && (
        <View>
          <CurrentCard city={data.city} current={data.current} />
          <Text style={styles.sectionTitle}>Trong ngày</Text>
          <HourlyList items={data.hourly} />
          <Text style={styles.sectionTitle}>7 ngày tới</Text>
          <DailyList items={data.daily} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  search: { backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: '#111827', fontWeight: '600', shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 6 }, shadowRadius: 8, elevation: 2, marginBottom: 14 },
  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  actionBtn: { backgroundColor: '#0ea5e9', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12 },
  actionText: { color: '#fff', fontWeight: '700' },
  historyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  historyChip: { position: 'relative', backgroundColor: '#e0f2fe', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 16 },
  historyText: { color: '#0369a1' },
  historyDeleteBtn: { position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: 9, backgroundColor: '#0284c7', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  historyDelete: { color: '#fff', fontWeight: '900', fontSize: 12, lineHeight: 12 },
  suggestWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  suggestChip: { backgroundColor: '#eef2ff', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12 },
  suggestText: { color: '#3730a3' },
  sectionTitle: { marginTop: 16, marginBottom: 10, fontSize: 16, fontWeight: '700', color: '#111827' },
  dim: { color: '#6b7280', marginTop: 12 },
  error: { color: '#ef4444', marginTop: 12 },
});
