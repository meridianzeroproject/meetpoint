import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
  Share,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import {
  ArrowLeft,
  Share2,
  Navigation,
  CheckCircle,
  MapPin,
  Clock,
  Users,
  Copy,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useMeetups } from '@/providers/MeetupProvider';
import ParticipantRow from '@/components/ParticipantRow';
import VenueCard from '@/components/VenueCard';
import StatusBadge from '@/components/StatusBadge';
import { VenueCategory } from '@/types';
import { CATEGORY_LABELS } from '@/mocks/venues';

const FILTER_KEYS = ['all', 'pub', 'restaurant', 'cafe', 'activity'] as const;

export default function MeetupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { getMeetup, voteForVenue, confirmVenue } = useMeetups();
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const mapPulse = useRef(new Animated.Value(1)).current;

  const meetup = getMeetup(id ?? '');

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, [fadeAnim]);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(mapPulse, { toValue: 1.15, duration: 1500, useNativeDriver: true }),
        Animated.timing(mapPulse, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [mapPulse]);

  const filteredVenues = useMemo(() => {
    if (!meetup) return [];
    if (activeFilter === 'all') return meetup.venues;
    return meetup.venues.filter(v => v.category === activeFilter);
  }, [meetup, activeFilter]);

  const selectedVenue = useMemo(() => {
    if (!meetup?.selectedVenueId) return null;
    return meetup.venues.find(v => v.id === meetup.selectedVenueId) ?? null;
  }, [meetup]);

  const maxTravelTime = useMemo(() => {
    if (!meetup) return 0;
    return Math.max(...meetup.participants.map(p => p.travelTime));
  }, [meetup]);

  const handleShare = useCallback(async () => {
    if (!meetup) return;
    try {
      await Share.share({
        message: `Join my MeetPoint meetup "${meetup.name}"! Use code: ${meetup.code}`,
      });
    } catch {
      console.log('Share cancelled');
    }
  }, [meetup]);

  const handleCopyCode = useCallback(() => {
    if (!meetup) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Copied!', `Code ${meetup.code} copied to clipboard`);
  }, [meetup]);

  const handleVote = useCallback((venueId: string) => {
    if (!meetup) return;
    const creatorId = meetup.participants.find(p => p.isCreator)?.id ?? meetup.participants[0]?.id;
    if (creatorId) {
      voteForVenue(meetup.id, venueId, creatorId);
    }
  }, [meetup, voteForVenue]);

  const handleConfirm = useCallback((venueId: string) => {
    if (!meetup) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    confirmVenue(meetup.id, venueId);
  }, [meetup, confirmVenue]);

  const handleGetDirections = useCallback(() => {
    if (!selectedVenue) return;
    const { latitude, longitude } = selectedVenue.location;
    const url = Platform.select({
      ios: `maps://app?daddr=${latitude},${longitude}`,
      android: `google.navigation:q=${latitude},${longitude}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`,
    });
    if (url) {
      Linking.openURL(url).catch(() => {
        Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`);
      });
    }
  }, [selectedVenue]);

  if (!meetup) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.errorState}>
          <Text style={styles.errorEmoji}>🔍</Text>
          <Text style={styles.errorText}>Meetup not found</Text>
          <Pressable style={styles.backLink} onPress={() => router.back()}>
            <Text style={styles.backLinkText}>Go back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[styles.mapArea, { paddingTop: insets.top }]}>
        <View style={styles.mapContent}>
          {meetup.participants.map((p, i) => {
            const angle = (i / meetup.participants.length) * Math.PI * 2 - Math.PI / 2;
            const radius = 50;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            return (
              <View
                key={p.id}
                style={[
                  styles.mapPin,
                  { transform: [{ translateX: x }, { translateY: y }] },
                ]}
              >
                <Text style={styles.mapPinEmoji}>{p.emoji}</Text>
              </View>
            );
          })}
          <Animated.View style={[styles.meetingZone, { transform: [{ scale: mapPulse }] }]} />
          <View style={styles.meetingDot} />
        </View>

        <View style={styles.mapNav}>
          <Pressable style={styles.navButton} onPress={() => router.back()}>
            <ArrowLeft size={20} color={Colors.text} />
          </Pressable>
          <Pressable style={styles.navButton} onPress={handleShare}>
            <Share2 size={20} color={Colors.text} />
          </Pressable>
        </View>

        <View style={styles.mapLabel}>
          <MapPin size={14} color={Colors.primary} />
          <Text style={styles.mapLabelText}>{meetup.meetingPoint.address}</Text>
        </View>
      </View>

      <Animated.View style={[styles.contentSheet, { opacity: fadeAnim }]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.titleSection}>
            <View style={styles.titleRow}>
              <Text style={styles.meetupEmoji}>{meetup.emoji}</Text>
              <View style={styles.titleInfo}>
                <Text style={styles.meetupName}>{meetup.name}</Text>
                <StatusBadge status={meetup.status} size="medium" />
              </View>
            </View>
            <Pressable style={styles.codeChip} onPress={handleCopyCode}>
              <Copy size={12} color={Colors.textSecondary} />
              <Text style={styles.codeText}>{meetup.code}</Text>
            </Pressable>
          </View>

          {maxTravelTime > 0 && (
            <View style={styles.travelSummary}>
              <Clock size={16} color={Colors.info} />
              <Text style={styles.travelSummaryText}>
                Max travel time: <Text style={styles.travelBold}>{maxTravelTime} min</Text>
              </Text>
            </View>
          )}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Users size={16} color={Colors.text} />
              <Text style={styles.sectionTitle}>
                Participants ({meetup.participants.length})
              </Text>
            </View>
            {meetup.participants.map(p => (
              <ParticipantRow key={p.id} participant={p} />
            ))}
          </View>

          {meetup.status === 'confirmed' && selectedVenue && (
            <View style={styles.confirmedSection}>
              <View style={styles.confirmedHeader}>
                <CheckCircle size={20} color={Colors.success} />
                <Text style={styles.confirmedTitle}>It's a date!</Text>
              </View>
              <VenueCard venue={selectedVenue} isSelected />
              <Pressable style={styles.directionsButton} onPress={handleGetDirections}>
                <Navigation size={18} color={Colors.white} />
                <Text style={styles.directionsText}>Get Directions</Text>
              </Pressable>
            </View>
          )}

          {meetup.venues.length > 0 && meetup.status !== 'confirmed' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Suggested Venues</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
              >
                {FILTER_KEYS.map(key => (
                  <Pressable
                    key={key}
                    style={[styles.filterChip, activeFilter === key && styles.filterChipActive]}
                    onPress={() => setActiveFilter(key)}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        activeFilter === key && styles.filterTextActive,
                      ]}
                    >
                      {CATEGORY_LABELS[key] ?? key}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <View style={styles.venueList}>
                {filteredVenues.map(venue => (
                  <View key={venue.id} style={styles.venueItem}>
                    <VenueCard
                      venue={venue}
                      onVote={() => handleVote(venue.id)}
                      totalParticipants={meetup.participants.length}
                    />
                    {venue.votes.length > 0 && meetup.status === 'voting' && (
                      <Pressable
                        style={styles.confirmButton}
                        onPress={() => handleConfirm(venue.id)}
                      >
                        <CheckCircle size={14} color={Colors.success} />
                        <Text style={styles.confirmText}>Confirm this venue</Text>
                      </Pressable>
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}

          {meetup.status === 'planning' && meetup.venues.length === 0 && (
            <View style={styles.planningState}>
              <Text style={styles.planningEmoji}>⏳</Text>
              <Text style={styles.planningTitle}>Calculating best meeting area...</Text>
              <Text style={styles.planningText}>
                We're finding the optimal spot based on everyone's travel times.
                Venue suggestions will appear shortly.
              </Text>
            </View>
          )}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.mapBackground,
  },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  errorEmoji: {
    fontSize: 48,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  backLink: {
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  backLinkText: {
    fontSize: 15,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  mapArea: {
    height: 280,
    backgroundColor: Colors.mapBackground,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapContent: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  mapPin: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  mapPinEmoji: {
    fontSize: 18,
  },
  meetingZone: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.mapZone,
    borderWidth: 2,
    borderColor: 'rgba(255, 87, 87, 0.3)',
  },
  meetingDot: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: Colors.white,
  },
  mapNav: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  mapLabel: {
    position: 'absolute',
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  mapLabelText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  contentSheet: {
    flex: 1,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -16,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 20,
  },
  titleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  meetupEmoji: {
    fontSize: 32,
  },
  titleInfo: {
    flex: 1,
    gap: 4,
  },
  meetupName: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  codeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.card,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  codeText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  travelSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.infoLight,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  travelSummaryText: {
    fontSize: 14,
    color: Colors.info,
  },
  travelBold: {
    fontWeight: '700' as const,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.white,
  },
  venueList: {
    gap: 14,
  },
  venueItem: {
    gap: 8,
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.successLight,
    paddingVertical: 10,
    borderRadius: 12,
  },
  confirmText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.success,
  },
  confirmedSection: {
    gap: 14,
  },
  confirmedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  confirmedTitle: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: Colors.success,
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 28,
  },
  directionsText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  planningState: {
    alignItems: 'center',
    paddingVertical: 30,
    gap: 10,
  },
  planningEmoji: {
    fontSize: 40,
  },
  planningTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
    textAlign: 'center',
  },
  planningText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
});
