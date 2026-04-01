import { api } from "@/lib/axiosInstance";
import {
  AddImagePayload,
  CreateRoomPayload,
  ObjectBody,
  Room,
  RoomImage,
  UpdateRoomPayload,
  RoomItem,
} from "./type";

export const getRooms = async (): Promise<Room[]> => {
  const res = await api.get<ObjectBody<Room[]>>("/rooms");
  return res.data.data;
};

export const createRoom = async (payload: CreateRoomPayload): Promise<Room> => {
  const response = await api.post<ObjectBody<Room>>("/rooms", payload);
  return response.data.data;
};

export const deleteRoom = async (roomId: number): Promise<void> => {
  await api.delete(`/rooms/${roomId}`);
};

export const getRoomById = async (roomId: number): Promise<Room> => {
  const response = await api.get<ObjectBody<Room>>(`/rooms/${roomId}`);
  return response.data.data;
};

export const updateRoom = async (
  roomId: number,
  payload: UpdateRoomPayload
): Promise<Room> => {
  const response = await api.put<ObjectBody<Room>>(`/rooms/${roomId}`, payload);
  return response.data.data;
};

/* ==================== 📸 ROOM IMAGES ==================== */

export const getRoomImages = async (roomId: number): Promise<RoomImage[]> => {
  const res = await api.get<ObjectBody<RoomImage[]>>(
    `/rooms/${roomId}/roomImages`
  );
  return res.data.data;
};

export const addRoomImage = async (
  roomId: number,
  image_url: string
): Promise<RoomImage> => {
  const response = await api.post<ObjectBody<RoomImage>>(
    `/rooms/${roomId}/roomImages`,
    { image_url }
  );
  return response.data.data;
};

export const deleteRoomImage = async (
  roomId: number,
  imageId: number
): Promise<void> => {
  if (imageId === undefined || imageId === null) {
    throw new Error("deleteRoomImage: imageId байхгүй байна.");
  }
  await api.delete(`/rooms/${roomId}/roomImages/${imageId}`);
};

/* ==================== 🛠 ROOM ITEMS ==================== */
/**
 * Тухайн өрөөний төхөөрөмжүүдийг авах
 * GET /api/v1/rooms/:roomId  → backend Room.findByPk(..., include: RoomItem)
 * иймээс тусдаа endpoint хэрэггүй, room.items-аас уншиж байгаа.
 * Хэрвээ тусдаа хэрэгтэй бол энд нэмээрэй.
 */

/** Төхөөрөмж нэмэх – POST /api/v1/roomItems */
export const addRoomItem = async (payload: {
  room_id: number;
  itemName: string;
  quantity: number;
}): Promise<RoomItem> => {
  const response = await api.post<ObjectBody<RoomItem>>(
    `/roomItems`,
    payload
  );
  return response.data.data;
};

/** Төхөөрөмж устгах – DELETE /api/v1/roomItems/:id */
export const deleteRoomItem = async (itemId: number): Promise<void> => {
  if (itemId === undefined || itemId === null) {
    throw new Error("deleteRoomItem: itemId байхгүй байна.");
  }
  await api.delete(`/roomItems/${itemId}`);
};
