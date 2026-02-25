import React, { useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { ChevronRight, Users } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { Meetup } from '@/types';
import StatusBadge from './StatusBadge';

interface MeetupCardProps {
  meetup: Meetup;
  onPress: () => void;
}

export default React.memo(function MeetupCard({ meetup, onPress }: MeetupCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 100,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  }, [onPress]);

  const maxTravel = Math.max(...meetup.participants.map(p => p.travelTime));
  const dateStr = new Date(meetup.createdAt).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
      <Pressable
        style={styles.card}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        testID={`meetup-card-${meetup.id}`}
      >
        <View style={styles.accentStrip} />
        <View style={styles.content}>
          <View style={styles.topRow}>
            <View style={styles.emojiCircle}>
              <Text style={styles.emoji}>{meetup.emoji}</Text>
            </View>
            <View style={styles.titleArea}>
              <Text style={styles.name} numberOfLines={1}>{meetup.name}</Text>
              <Text style={styles.date}>{dateStr}</Text>
            </View>
            <StatusBadge status={meetup.status} />
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.participantsRow}>
              {meetup.participants.slice(0, 5).map((p, i) => (
                <View
                  key={p.id}
                  style={[styles.participantChip, i > 0 && { marginLeft: -6 }]}
                >
                  <Text style={styles.participantEmoji}>{p.emoji}</Text>
                </View>
              ))}
              {meetup.participants.length > 5 && (
                <View style={[styles.participantChip, { marginLeft: -6, backgroundColor: Colors.textSecondary }]}>
                  <Text style={styles.moreText}>+{meetup.participants.length - 5}</Text>
                </View>
              )}
              <View style={styles.countBadge}>
                <Users size={11} color={Colors.textSecondary} />
                <Text style={styles.countText}>{meetup.participants.length}</Text>
              </View>
            </View>

            <View style={styles.travelInfo}>
              {maxTravel > 0 && (
                <Text style={styles.travelText}>~{maxTravel} min max</Text>
              )}
              <ChevronRight size={18} color={Colors.textTertiary} />
            </View>
          </View>

          {meetup.status === 'confirmed' && meetup.selectedVenueId && (
            <View style={styles.confirmedBar}>
              <Text style={styles.confirmedText}>
                📍 {meetup.venues.find(v => v.id === meetup.selectedVenueId)?.name ?? 'Venue chosen'}
              </Text>
            </View>
          )}

          <View style={styles.codeRow}>
            <Text style={styles.codeLabel}>Code:</Text>
            <Text style={styles.codeValue}>{meetup.code}</Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  accentStrip: {
    width: 4,
    backgroundColor: Colors.primary,
  },
  content: {
    flex: 1,
    padding: 14,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  emojiCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 20,
  },
  titleArea: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  date: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  participantsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  participantChip: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.card,
  },
  participantEmoji: {
    fontSize: 14,
  },
  moreText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 8,
  },
  countText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  travelInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  travelText: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  confirmedBar: {
    backgroundColor: Colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  confirmedText: {
    fontSize: 13,
    color: Colors.success,
    fontWeight: '600' as const,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  codeLabel: {
    fontSize: 11,
    color: Colors.textTertiary,
  },
  codeValue: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
});
