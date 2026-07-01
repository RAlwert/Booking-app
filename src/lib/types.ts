export type Room = {
  id: number;
  name: string;
  capacity: number;
  location: string;
};

export type Booking = {
  id: number;
  room_id: number;
  room_name: string;
  title: string;
  booked_by: string;
  start_time: string;
  end_time: string;
  attendees: string[];
};

export type AvailabilityRoom = {
  id: number;
  name: string;
  capacity: number;
  status: 'available' | 'booked';
  booking?: {
    id: number;
    title: string;
    booked_by: string;
    attendees: string[];
  };
};

export type AvailabilitySlot = {
  start_time: string;
  end_time: string;
  rooms: AvailabilityRoom[];
};

export type AvailabilityDay = {
  date: string;
  slots: AvailabilitySlot[];
};
