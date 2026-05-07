import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import Badge from './Badge';
import { colors } from '../theme/colors';
import { formatDisplayDate, formatTimeHM } from '../utils/dateFormat';

function mapStatus(status) {
  switch (status) {
    case 'done':
      return { label: 'Hoàn thành', variant: 'statusDone', icon: 'check-circle' };
    case 'in_progress':
      return { label: 'Đang thực hiện', variant: 'statusInProgress', icon: 'progress-clock' };
    case 'todo':
    default:
      return { label: 'Chưa thực hiện', variant: 'statusTodo', icon: 'circle-outline' };
  }
}

function mapType(type) {
  switch (type) {
    case 'meeting':
      return { label: 'Họp', variant: 'typeMeeting', icon: 'calendar' };
    case 'personal':
      return { label: 'Việc riêng', variant: 'typePersonal', icon: 'account' };
    case 'task':
    default:
      return { label: 'Công việc', variant: 'typeTask', icon: 'briefcase' };
  }
}

function mapPriority(priority) {
  switch (priority) {
    case 'high':
      return { label: 'Ưu tiên: Cao' };
    case 'low':
      return { label: 'Ưu tiên: Thấp' };
    case 'medium':
    default:
      return { label: 'Ưu tiên: Vừa' };
  }
}

export default function WorkingSlotCard({ item }) {
  const { workingTime, task, user, manager, assignee } = item;

  const start = workingTime?.startTime;
  const end = workingTime?.endTime;

  const statusInfo = useMemo(() => mapStatus(task?.status), [task?.status]);
  const typeInfo = useMemo(() => mapType(task?.type), [task?.type]);
  const priorityInfo = useMemo(() => mapPriority(task?.priority), [task?.priority]);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.timeBlock}>
          <Text style={styles.timeText}>
            {formatTimeHM(start)} - {formatTimeHM(end)}
          </Text>
          <Text style={styles.dateText}>{formatDisplayDate(start)}</Text>
        </View>

        <View style={styles.badges}>
          <View style={styles.badgeRow}>
            <MaterialCommunityIcons name={typeInfo.icon} size={16} color={colors.mutedText} />
            <Badge label={typeInfo.label} variant={typeInfo.variant} style={styles.badge} />
          </View>

          {task?.status ? (
            <View style={styles.badgeRow}>
              <MaterialCommunityIcons name={statusInfo.icon} size={16} color={colors.mutedText} />
              <Badge label={statusInfo.label} variant={statusInfo.variant} style={styles.badge} />
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {task?.title || '(Không có công việc)'}
        </Text>

        {task?.priority ? (
          <Text style={styles.metaText}>{priorityInfo.label}</Text>
        ) : null}

        <View style={styles.peopleRow}>
          <Text style={styles.metaText} numberOfLines={1}>
            User: <Text style={styles.metaStrong}>{user?.name || '-'}</Text>
          </Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.metaText} numberOfLines={1}>
            Manager: <Text style={styles.metaStrong}>{manager?.name || '-'}</Text>
          </Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.metaText} numberOfLines={1}>
            Assignee: <Text style={styles.metaStrong}>{assignee?.name || '-'}</Text>
          </Text>
        </View>

        {workingTime?.note ? (
          <Text style={styles.note} numberOfLines={2}>
            {workingTime.note}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  timeBlock: {
    flexShrink: 1,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  dateText: {
    marginTop: 2,
    fontSize: 12,
    color: colors.mutedText,
  },
  badges: {
    alignItems: 'flex-end',
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    maxWidth: 160,
  },
  body: {
    marginTop: 10,
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  metaText: {
    fontSize: 12,
    color: colors.mutedText,
  },
  metaStrong: {
    color: colors.text,
    fontWeight: '700',
  },
  peopleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  dot: {
    color: colors.border,
  },
  note: {
    fontSize: 12,
    color: colors.text,
  },
});
