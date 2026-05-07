import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export default function Badge({ label, variant = 'default', style }) {
  const variantStyle = stylesByVariant[variant] || stylesByVariant.default;

  return (
    <View style={[styles.badge, variantStyle.container, style]}>
      <Text style={[styles.text, variantStyle.text]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const stylesByVariant = {
  default: {
    container: { backgroundColor: colors.surface },
    text: { color: colors.text },
  },
  statusTodo: {
    container: { backgroundColor: colors.statusTodoBg },
    text: { color: colors.statusTodoText },
  },
  statusInProgress: {
    container: { backgroundColor: colors.statusInProgressBg },
    text: { color: colors.statusInProgressText },
  },
  statusDone: {
    container: { backgroundColor: colors.statusDoneBg },
    text: { color: colors.statusDoneText },
  },
  typePersonal: {
    container: { backgroundColor: colors.typePersonalBg },
    text: { color: colors.typePersonalText },
  },
  typeTask: {
    container: { backgroundColor: colors.typeTaskBg },
    text: { color: colors.typeTaskText },
  },
  typeMeeting: {
    container: { backgroundColor: colors.typeMeetingBg },
    text: { color: colors.typeMeetingText },
  },
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
