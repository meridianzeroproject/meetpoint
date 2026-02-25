import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Clock, MapPin } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Participant } from '@/types';

interface ParticipantRowProps {
  participant: Participant;
  showTravelTime?: boolean;
}

export default React.memo(function ParticipantRow({ participant, showTravelTime = true }: ParticipantRowProps) {
  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.emoji}>{participant.emoji}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>
          {participant.name}
          {participant.isCreator && <Text style={styles.creator}> (organiser)</Text>}
        </Text>
        <View style={styles.locationRow}>
          <MapPin size={12} color={Colors.textTertiary} />
          <Text style={styles.location} numberOfLines={1}>{participant.location.address}</Text>
        </View>
      </View>
      {showTravelTime && participant.travelTime > 0 && (
        <View style={styles.travelTime}>
          <Clock size={13} color={Colors.primary} />
          <Text style={styles.travelText}>{participant.travelTime} min</Text>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 22,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  creator: {
    fontSize: 12,
    fontWeight: '400' as const,
    color: Colors.textTertiary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  location: {
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  travelTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  travelText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
});
