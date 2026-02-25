import React, { useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Image } from 'expo-image';
import { Star, ThumbsUp, MapPin, Clock } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { Venue, VenueCategory } from '@/types';
import { CATEGORY_LABELS } from '@/mocks/venues';

interface VenueCardProps {
  venue: Venue;
  isSelected?: boolean;
  onVote?: () => void;
  onPress?: () => void;
  totalParticipants?: number;
}

const CATEGORY_EMOJI: Record<VenueCategory, string> = {
  pub: '🍺',
  restaurant: '🍽️',
  cafe: '☕',
  activity: '🎯',
};

export default React.memo(function VenueCard({
  venue,
  isSelected,
  onVote,
  onPress,
  totalParticipants = 4,
}: VenueCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const voteScaleAnim = useRef(new Animated.Value(1)).current;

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

  const handleVote = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.sequence([
      Animated.spring(voteScaleAnim, { toValue: 1.2, useNativeDriver: true }),
      Animated.spring(voteScaleAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();
    onVote?.();
  }, [onVote, voteScaleAnim]);

  const priceString = '£'.repeat(venue.priceLevel);
  const voteCount = venue.votes.length;
  const votePercentage = totalParticipants > 0 ? (voteCount / totalParticipants) * 100 : 0;

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
      <Pressable
        style={[styles.card, isSelected && styles.cardSelected]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        testID={`venue-card-${venue.id}`}
      >
        <Image source={{ uri: venue.imageUrl }} style={styles.image} contentFit="cover" />
        {isSelected && (
          <View style={styles.selectedBadge}>
            <Text style={styles.selectedText}>Chosen Spot</Text>
          </View>
        )}
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>{venue.name}</Text>
              {venue.cuisine && (
                <Text style={styles.cuisine}>{venue.cuisine}</Text>
              )}
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryEmoji}>{CATEGORY_EMOJI[venue.category]}</Text>
              <Text style={styles.categoryText}>{CATEGORY_LABELS[venue.category]}</Text>
            </View>
          </View>

          <View style={styles.meta}>
            <View style={styles.ratingRow}>
              <Star size={14} color="#FFB800" fill="#FFB800" />
              <Text style={styles.rating}>{venue.rating}</Text>
            </View>
            <Text style={styles.price}>{priceString}</Text>
            {venue.distance && (
              <View style={styles.distanceRow}>
                <MapPin size={12} color={Colors.textTertiary} />
                <Text style={styles.distance}>{venue.distance}</Text>
              </View>
            )}
            <View style={[styles.openBadge, !venue.openNow && styles.closedBadge]}>
              <Clock size={10} color={venue.openNow ? Colors.success : Colors.primary} />
              <Text style={[styles.openText, !venue.openNow && styles.closedText]}>
                {venue.openNow ? 'Open' : 'Closed'}
              </Text>
            </View>
          </View>

          <View style={styles.addressRow}>
            <MapPin size={12} color={Colors.textTertiary} />
            <Text style={styles.address} numberOfLines={1}>{venue.address}</Text>
          </View>

          {onVote && (
            <View style={styles.voteSection}>
              <View style={styles.voteBar}>
                <View style={[styles.voteFill, { width: `${votePercentage}%` }]} />
              </View>
              <Animated.View style={{ transform: [{ scale: voteScaleAnim }] }}>
                <Pressable
                  style={[styles.voteButton, voteCount > 0 && styles.voteButtonActive]}
                  onPress={handleVote}
                  testID={`vote-${venue.id}`}
                >
                  <ThumbsUp
                    size={14}
                    color={voteCount > 0 ? Colors.white : Colors.primary}
                    fill={voteCount > 0 ? Colors.white : 'transparent'}
                  />
                  <Text style={[styles.voteText, voteCount > 0 && styles.voteTextActive]}>
                    {voteCount > 0 ? voteCount : 'Vote'}
                  </Text>
                </Pressable>
              </Animated.View>
            </View>
          )}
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
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardSelected: {
    borderColor: Colors.success,
    borderWidth: 2,
  },
  image: {
    width: '100%',
    height: 140,
  },
  selectedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: Colors.success,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  selectedText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '700' as const,
  },
  content: {
    padding: 14,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nameRow: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  cuisine: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  categoryEmoji: {
    fontSize: 12,
  },
  categoryText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  rating: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  price: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  distance: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  openBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.successLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  closedBadge: {
    backgroundColor: Colors.primaryLight,
  },
  openText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: Colors.success,
  },
  closedText: {
    color: Colors.primary,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  address: {
    fontSize: 12,
    color: Colors.textTertiary,
    flex: 1,
  },
  voteSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  voteBar: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  voteFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  voteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  voteButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  voteText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  voteTextActive: {
    color: Colors.white,
  },
});
