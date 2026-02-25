import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Animated,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus, Trash2, MapPin, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useMeetups } from '@/providers/MeetupProvider';
import { CreateParticipant } from '@/types';
import { EMOJI_OPTIONS } from '@/mocks/venues';

const MEETUP_EMOJIS = ['🍻', '🥐', '🎳', '🍕', '☕', '🎬', '🎯', '🎸', '🌮', '🎉'];

export default function CreateScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { createMeetup } = useMeetups();
  const buttonScale = useRef(new Animated.Value(1)).current;

  const [meetupName, setMeetupName] = useState<string>('');
  const [meetupEmoji, setMeetupEmoji] = useState<string>('🍻');
  const [participants, setParticipants] = useState<CreateParticipant[]>([
    { id: '1', name: '', address: '', emoji: '😎' },
    { id: '2', name: '', address: '', emoji: '🌟' },
  ]);

  const addParticipant = useCallback(() => {
    if (participants.length >= 10) {
      Alert.alert('Maximum reached', 'You can add up to 10 people per meetup');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const nextEmoji = EMOJI_OPTIONS[participants.length % EMOJI_OPTIONS.length];
    setParticipants(prev => [
      ...prev,
      { id: String(Date.now()), name: '', address: '', emoji: nextEmoji },
    ]);
  }, [participants.length]);

  const removeParticipant = useCallback((id: string) => {
    if (participants.length <= 2) {
      Alert.alert('Minimum required', 'You need at least 2 people for a meetup');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setParticipants(prev => prev.filter(p => p.id !== id));
  }, [participants.length]);

  const updateParticipant = useCallback((id: string, field: keyof CreateParticipant, value: string) => {
    setParticipants(prev =>
      prev.map(p => p.id === id ? { ...p, [field]: value } : p)
    );
  }, []);

  const selectEmoji = useCallback((id: string, emoji: string) => {
    updateParticipant(id, 'emoji', emoji);
  }, [updateParticipant]);

  const handleCreate = useCallback(() => {
    if (!meetupName.trim()) {
      Alert.alert('Name required', 'Give your meetup a name');
      return;
    }

    const filled = participants.filter(p => p.name.trim());
    if (filled.length < 2) {
      Alert.alert('More people needed', 'Add at least 2 people with names');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    Animated.sequence([
      Animated.spring(buttonScale, { toValue: 0.9, useNativeDriver: true }),
      Animated.spring(buttonScale, { toValue: 1, useNativeDriver: true }),
    ]).start();

    const meetupId = createMeetup(meetupName.trim(), meetupEmoji, filled);
    setMeetupName('');
    setMeetupEmoji('🍻');
    setParticipants([
      { id: '1', name: '', address: '', emoji: '😎' },
      { id: '2', name: '', address: '', emoji: '🌟' },
    ]);
    router.push({ pathname: '/meetup/[id]' as never, params: { id: meetupId } });
  }, [meetupName, meetupEmoji, participants, createMeetup, router, buttonScale]);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.title}>New Meetup</Text>
        <Text style={styles.subtitle}>Find the perfect spot for everyone</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>What's the occasion?</Text>
            <View style={styles.nameRow}>
              <Pressable
                style={styles.emojiPicker}
                onPress={() => {
                  const idx = MEETUP_EMOJIS.indexOf(meetupEmoji);
                  setMeetupEmoji(MEETUP_EMOJIS[(idx + 1) % MEETUP_EMOJIS.length]);
                }}
              >
                <Text style={styles.meetupEmoji}>{meetupEmoji}</Text>
              </Pressable>
              <TextInput
                style={styles.nameInput}
                placeholder="e.g. Friday Night Drinks"
                placeholderTextColor={Colors.textTertiary}
                value={meetupName}
                onChangeText={setMeetupName}
                testID="meetup-name-input"
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>Who's coming?</Text>
              <Text style={styles.countLabel}>{participants.length}/10</Text>
            </View>

            {participants.map((participant, index) => (
              <View key={participant.id} style={styles.participantCard}>
                <View style={styles.participantHeader}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.emojiRow}
                  >
                    {EMOJI_OPTIONS.slice(0, 8).map((em) => (
                      <Pressable
                        key={em}
                        style={[
                          styles.emojiOption,
                          participant.emoji === em && styles.emojiOptionSelected,
                        ]}
                        onPress={() => selectEmoji(participant.id, em)}
                      >
                        <Text style={styles.emojiText}>{em}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                  {participants.length > 2 && (
                    <Pressable
                      onPress={() => removeParticipant(participant.id)}
                      style={styles.removeButton}
                      testID={`remove-participant-${index}`}
                    >
                      <Trash2 size={16} color={Colors.primary} />
                    </Pressable>
                  )}
                </View>

                <TextInput
                  style={styles.input}
                  placeholder={index === 0 ? 'Your name' : `Friend ${index}'s name`}
                  placeholderTextColor={Colors.textTertiary}
                  value={participant.name}
                  onChangeText={(v) => updateParticipant(participant.id, 'name', v)}
                  testID={`participant-name-${index}`}
                />

                <View style={styles.locationInput}>
                  <MapPin size={16} color={Colors.textTertiary} />
                  <TextInput
                    style={styles.locationTextInput}
                    placeholder={index === 0 ? 'Your starting location' : 'Their starting location'}
                    placeholderTextColor={Colors.textTertiary}
                    value={participant.address}
                    onChangeText={(v) => updateParticipant(participant.id, 'address', v)}
                    testID={`participant-location-${index}`}
                  />
                </View>
              </View>
            ))}

            <Pressable style={styles.addButton} onPress={addParticipant} testID="add-participant">
              <Plus size={18} color={Colors.primary} />
              <Text style={styles.addButtonText}>Add person</Text>
            </Pressable>
          </View>

          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <Pressable style={styles.createButton} onPress={handleCreate} testID="create-meetup">
              <Sparkles size={20} color={Colors.white} />
              <Text style={styles.createButtonText}>Find Meeting Point</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  header: {
    backgroundColor: Colors.card,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 24,
  },
  section: {
    gap: 12,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countLabel: {
    fontSize: 13,
    color: Colors.textTertiary,
    fontWeight: '500' as const,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  emojiPicker: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.primaryMuted,
  },
  meetupEmoji: {
    fontSize: 26,
  },
  nameInput: {
    flex: 1,
    height: 52,
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  participantCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  participantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emojiRow: {
    flexDirection: 'row',
    gap: 6,
  },
  emojiOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  emojiOptionSelected: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  emojiText: {
    fontSize: 16,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    height: 44,
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    color: Colors.text,
  },
  locationInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingHorizontal: 14,
    gap: 8,
    height: 44,
  },
  locationTextInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    height: '100%',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    borderRadius: 28,
  },
  createButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '800' as const,
  },
});
