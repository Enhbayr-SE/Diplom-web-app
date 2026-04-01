export interface RoomItem {
  id: number;
  itemName: string;
  quantity: number;
  room_id: number;
}

export interface RoomImage {
  id: number;
  room_id: number;
  image_url: string;
}


export interface AddImagePayload {
    room_id: number;
    image_url: string;
}
export interface CreateRoomPayload {
  id?:number,
    room_number: number;
    location: string;
    capacity: number;
    description: string;
    status: 'ACTIVE' | 'INACTIVE';
    category: string;
}
export interface ObjectBody<T> {
  success: boolean;
  data: T
}

export interface Room {
  id: number;
  room_number: number;
  location: string;
  capacity: number;
  description: string;
    status: 'ACTIVE' | 'INACTIVE';
  category: string;
  items: RoomItem[];
  images: RoomImage[];
}

export type UpdateRoomPayload = Partial<CreateRoomPayload>;
// Room list-ийг хайх үеийн Query-н төрөл
export interface RoomQuery {
    keyword?: string;
    startDate?: string; // ISO Date String
    endDate?: string;
    capacity?: number;
}