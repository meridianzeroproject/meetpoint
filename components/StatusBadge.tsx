import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/colors';
import { MeetupStatus } from '@/types';

interface StatusBadgeProps {
  status: MeetupStatus;
  size?: 'small' | 'medium';
}

const STATUS_CONFIG: Record<MeetupStatus, { label: string; bg: string; text: string }> = {
  planning: { label: 'Planning', bg: Colors.warningLight, text: Colors.warning },
  voting: { label: 'Voting', bg: Colors.infoLight, text: Colors.info },
  confirmed: { label: 'Confirmed', bg: Colors.successLight, text: Colors.success },
};

export default React.memo(function StatusBadge({ status, size = 'small' }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const isSmall = size === 'small';

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }, isSmall && styles.badgeSmall]}>
      <View style={[styles.dot, { backgroundColor: config.text }]} />
      <Text style={[styles.label, { color: config.text }, isSmall && styles.labelSmall]}>
        {config.label}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },
  badgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  labelSmall: {
    fontSize: 11,
  },
});
