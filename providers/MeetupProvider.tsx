import React, { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import createContextHook from '@nkzw/create-context-hook';
import { Meetup, MeetupStatus, CreateParticipant, Venue } from '@/types';
import { mockMeetups } from '@/mocks/meetups';
import { mockVenuesSet1 } from '@/mocks/venues';

const STORAGE_KEY = 'meetpoint_meetups';

export const [MeetupProvider, useMeetups] = createContextHook(() => {
  const [meetups, setMeetups] = useState<Meetup[]>([]);
  const queryClient = useQueryClient();

  const meetupsQuery = useQuery({
    queryKey: ['meetups'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as Meetup[];
      }
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mockMeetups));
      return mockMeetups;
    },
  });

  const syncMutation = useMutation({
    mutationFn: async (updated: Meetup[]) => {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['meetups'], data);
    },
  });

  useEffect(() => {
    if (meetupsQuery.data) {
      setMeetups(meetupsQuery.data);
    }
  }, [meetupsQuery.data]);

  const createMeetup = useCallback((name: string, emoji: string, participants: CreateParticipant[]) => {
    const code = `${name.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newMeetup: Meetup = {
      id: `m${Date.now()}`,
      name,
      emoji,
      participants: participants.map((p, i) => ({
        id: p.id,
        name: p.name,
        emoji: p.emoji,
        location: {
          latitude: 51.5074 + (Math.random() - 0.5) * 0.05,
          longitude: -0.1278 + (Math.random() - 0.5) * 0.05,
          address: p.address || 'Location pending...',
        },
        travelTime: Math.floor(10 + Math.random() * 25),
        isCreator: i === 0,
      })),
      meetingPoint: {
        latitude: 51.5045,
        longitude: -0.0892,
        address: 'Calculating optimal point...',
      },
      venues: mockVenuesSet1.map(v => ({ ...v, votes: [] })),
      status: 'voting' as MeetupStatus,
      createdAt: new Date().toISOString(),
      code,
    };

    const updated = [newMeetup, ...meetups];
    setMeetups(updated);
    syncMutation.mutate(updated);
    return newMeetup.id;
  }, [meetups, syncMutation]);

  const voteForVenue = useCallback((meetupId: string, venueId: string, participantId: string) => {
    const updated = meetups.map(m => {
      if (m.id !== meetupId) return m;
      return {
        ...m,
        venues: m.venues.map(v => {
          if (v.id !== venueId) {
            return { ...v, votes: v.votes.filter(id => id !== participantId) };
          }
          const hasVoted = v.votes.includes(participantId);
          return {
            ...v,
            votes: hasVoted
              ? v.votes.filter(id => id !== participantId)
              : [...v.votes, participantId],
          };
        }),
      };
    });
    setMeetups(updated);
    syncMutation.mutate(updated);
  }, [meetups, syncMutation]);

  const confirmVenue = useCallback((meetupId: string, venueId: string) => {
    const updated = meetups.map(m => {
      if (m.id !== meetupId) return m;
      return { ...m, selectedVenueId: venueId, status: 'confirmed' as MeetupStatus };
    });
    setMeetups(updated);
    syncMutation.mutate(updated);
  }, [meetups, syncMutation]);

  const getMeetup = useCallback((id: string) => {
    return meetups.find(m => m.id === id);
  }, [meetups]);

  return {
    meetups,
    isLoading: meetupsQuery.isLoading,
    createMeetup,
    voteForVenue,
    confirmVenue,
    getMeetup,
  };
});
