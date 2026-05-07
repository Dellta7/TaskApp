import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import { fetchSchedule } from '../store/scheduleSlice';
import WorkingSlotCard from '../components/WorkingSlotCard';
import { API_BASE_URL } from '../api/client';
import { colors } from '../theme/colors';
import { formatDateKey } from '../utils/dateFormat';

const DEFAULT_USER_ID = 2; // assignee: seed data có đủ họp/việc riêng/công việc

export default function ScheduleScreen() {
  const dispatch = useDispatch();
  const { items, loading, error, lastQuery, meta } = useSelector((s) => s.schedule);

  const today = useMemo(() => new Date(), []);
  const from = useMemo(() => formatDateKey(today), [today]);
  const to = from;

  const query = useMemo(
    () => ({ userId: DEFAULT_USER_ID, from, to }),
    [from, to]
  );

  useEffect(() => {
    dispatch(fetchSchedule(query));
  }, [dispatch, query]);

  const onRetry = () => {
    dispatch(fetchSchedule(lastQuery || query));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Lịch làm việc</Text>
            <Text style={styles.subtitle}>
              Slot thời gian • {from}
              {meta?.count != null ? ` • ${meta.count} slot` : ''}
            </Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={onRetry} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Đang tải…' : 'Tải lại'}</Text>
          </TouchableOpacity>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Không tải được dữ liệu</Text>
            <Text style={styles.errorText} numberOfLines={3}>
              {String(error)}
            </Text>
            <Text style={styles.errorHint}>
              Backend chưa chạy? Mở terminal: cd backend → npm start (hoặc npm run dev).
              {'\n'}API: {API_BASE_URL}
            </Text>
          </View>
        ) : null}

        {loading && items.length === 0 ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator />
            <Text style={styles.loadingText}>Đang lấy lịch…</Text>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(it, index) => String(it.workingTime?.id ?? index)}
            renderItem={({ item }) => <WorkingSlotCard item={item} />}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              error
                ? null
                : (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>Chưa có slot thời gian</Text>
                <Text style={styles.emptyText}>Thử seed dữ liệu và chạy backend.</Text>
              </View>
                )
            }
            refreshing={loading}
            onRefresh={onRetry}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    color: colors.mutedText,
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonText: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 13,
  },
  listContent: {
    paddingBottom: 16,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    color: colors.mutedText,
  },
  emptyBox: {
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  emptyTitle: {
    fontWeight: '800',
    color: colors.text,
  },
  emptyText: {
    marginTop: 6,
    color: colors.mutedText,
  },
  errorBox: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginBottom: 12,
    gap: 6,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  errorText: {
    fontSize: 12,
    color: colors.mutedText,
  },
  errorHint: {
    fontSize: 12,
    color: colors.mutedText,
  },
});
