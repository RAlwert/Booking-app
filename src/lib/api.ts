import type { AvailabilityDay, Booking, Room } from './types';

export * from './types';

const BASE_URL = 'http://localhost:3000';

async function callApi(path: string, method: string, body?: unknown): Promise<Response | undefined> {
  try {
    const init: RequestInit = { method };
    if (body !== undefined) {
      init.headers = { 'Content-Type': 'application/json' };
      init.body = JSON.stringify(body);
    }
    return await fetch(`${BASE_URL}${path}`, init);
  } catch {
    return undefined;
  }
}

// Health

export async function BookingAPIHealthCheck() {
  const response = await callApi('/health', 'GET');
  console.log('Health check response:', response);

  if (response === undefined) return;
  if (response.status === 200) {
    const data: { status: 'ok' } = await response.json();
    return data;
  }
}

// Rooms

export async function BookingAPIRoomsList() {
  const response = await callApi('/rooms', 'GET');
  console.log('BookingAPIRoomsList response:', response);

  if (response === undefined) return;
  if (response.status === 200) {
    const data: Room[] = await response.json();
    return data;
  }
}

export async function BookingAPIRoomsGet(id: number) {
  const response = await callApi(`/rooms/${id}`, 'GET');
  if (response === undefined) return;
  if (response.status === 200) {
    const data: Room = await response.json();
    return data;
  }
}

export async function BookingAPIRoomsCreate(room: Omit<Room, 'id'>) {
  const response = await callApi('/rooms', 'POST', room);
  if (response === undefined) return;
  if (response.status === 200) {
    const data: Room = await response.json();
    return data;
  }
}

export async function BookingAPIRoomsUpdate(id: number, room: Omit<Room, 'id'>) {
  const response = await callApi(`/rooms/${id}`, 'PUT', room);
  if (response === undefined) return;
  if (response.status === 200) {
    const data: Room = await response.json();
    return data;
  }
}

export async function BookingAPIRoomsDelete(id: number) {
  const response = await callApi(`/rooms/${id}`, 'DELETE');
  if (response === undefined) return;
  if (response.status === 200) {
    return true;
  }
}

// Bookings

export async function BookingAPIBookingsList(roomId?: number) {
  const path = roomId ? `/bookings?room_id=${roomId}` : '/bookings';

  const response = await callApi(path, 'GET');
  if (response === undefined) return;
  if (response.status === 200) {
    const data: Booking[] = await response.json();
    return data;
  }
}

export async function BookingAPIBookingsGet(id: number) {
  const response = await callApi(`/bookings/${id}`, 'GET');
  console.log('BookingAPIBookingsGet response:', response);
  if (response === undefined) return;
  if (response.status === 200) {
    const data: Booking = await response.json();
    return data;
  }
}

export async function BookingAPIBookingsHistory(name: string) {
  const response = await callApi(`/bookings/history/${encodeURIComponent(name)}`, 'GET');
  if (response === undefined) return;
  if (response.status === 200) {
    const data: Booking[] = await response.json();
    return data;
  }
}

export async function BookingAPIBookingsUpcoming(name: string) {
  const response = await callApi(`/bookings/upcoming/${encodeURIComponent(name)}`, 'GET');
  if (response === undefined) return;
  if (response.status === 200) {
    const data: Booking[] = await response.json();
    return data;
  }
}

export async function BookingAPIBookingsCreate(booking: Omit<Booking, 'id' | 'room_name'>) {
  const response = await callApi('/bookings', 'POST', booking);
  if (response === undefined) return;
  if (response.status === 201) {
    const data: Booking = await response.json();
    return data;
  }
}

export async function BookingAPIBookingsUpdate(id: number, booking: Omit<Booking, 'id' | 'room_name'>) {
  const response = await callApi(`/bookings/${id}`, 'PUT', booking);
  if (response === undefined) return;
  if (response.status === 200) {
    const data: Booking = await response.json();
    return data;
  }
}

export async function BookingAPIBookingsDelete(id: number) {
  const response = await callApi(`/bookings/${id}`, 'DELETE');
  if (response === undefined) return;
  if (response.status === 204) {
    return true;
  }
}

// Availability

export async function BookingAPIAvailabilityGet(from?: string, to?: string) {
  const params = new URLSearchParams();
  if (from) params.append('from', from);
  if (to) params.append('to', to);
  const query = params.toString();
  const path = `/availability${query ? `?${query}` : ''}`;

  const response = await callApi(path, 'GET');
  if (response === undefined) return;
  if (response.status === 200) {
    const data: AvailabilityDay[] = await response.json();
    return data;
  }
}

// Booking operations with success feedback

export async function createBookingWithFeedback(
  booking: Omit<Booking, 'id' | 'room_name'>,
  onSuccess: (booking: Booking) => void
) {
  const result = await BookingAPIBookingsCreate(booking);
  if (result) onSuccess(result);
  return result;
}

export async function updateBookingWithFeedback(
  id: number,
  booking: Omit<Booking, 'id' | 'room_name'>,
  onSuccess: (booking: Booking) => void
) {
  const result = await BookingAPIBookingsUpdate(id, booking);
  if (result) onSuccess(result);
  return result;
}

export async function deleteBookingWithFeedback(
  id: number,
  onSuccess: () => void
) {
  const result = await BookingAPIBookingsDelete(id);
  if (result) onSuccess();
  return result;
}
