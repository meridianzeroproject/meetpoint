export interface Location {
  latitude: number;
  longitude: number;
  address: string;
}

export interface Participant {
  id: string;
  name: string;
  location: Location;
  travelTime: number;
  emoji: string;
  isCreator?: boolean;
}

export type VenueCategory = 'pub' | 'restaurant' | 'cafe' | 'activity';

export interface Venue {
  id: string;
  name: string;
  category: VenueCategory;
  cuisine?: string;
  rating: number;
  priceLevel: number;
  address: string;
  location: Location;
  imageUrl: string;
  openNow: boolean;
  votes: string[];
  distance?: string;
}

export type MeetupStatus = 'planning' | 'voting' | 'confirmed';

export interface Meetup {
  id: string;
  name: string;
  participants: Participant[];
  meetingPoint: Location;
  venues: Venue[];
  selectedVenueId?: string;
  status: MeetupStatus;
  createdAt: string;
  code: string;
  emoji: string;
}

export interface CreateParticipant {
  id: string;
  name: string;
  address: string;
  emoji: string;
}
