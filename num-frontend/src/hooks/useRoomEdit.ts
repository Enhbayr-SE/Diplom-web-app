import { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import { getRoomById, updateRoom } from '@/services/room';
import { Room, CreateRoomPayload } from '@/services/room/type';
import { validationSchema, initialValues } from '@/config/roomFormConfig';
import { notifications } from '@mantine/notifications';

export const useRoomEdit = (roomId: number | null) => {
    const [room, setRoom] = useState<Room | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // 2. Formik тохиргоо (fetchRoom-оос өмнө байх ёстой)
    const formik = useFormik<CreateRoomPayload>({
        initialValues,
        validationSchema,
        enableReinitialize: true,
        onSubmit: async (values) => {
            if (!roomId) return;
            try {
                const updatedRoom = await updateRoom(roomId, values);
                setRoom(updatedRoom);
                notifications.show({
                    title: 'Амжилттай Шинэчиллээ',
                    message: `Өрөө №${updatedRoom.room_number} амжилттай шинэчлэгдлээ.`,
                    color: 'green',
                });
            } catch (e: any) {
                notifications.show({
                    title: 'Шинэчлэх үед алдаа гарлаа',
                    message: e.message || 'Сервертэй холбогдоход алдаа гарлаа.',
                    color: 'red',
                });
            }
        },
    });

    // 1. Өгөгдлийг татаж авах функц
    const fetchRoom = async (id: number) => {
        setLoading(true);
        setError(null);
        try {
            const data = await getRoomById(id);
            setRoom(data);

            // Autofill: default утга өгч undefined-г арилгана
            formik.setValues({
                id: data.id,
                room_number: data.room_number ?? 0,
                location: data.location ?? '',
                capacity: data.capacity ?? 0,
                description: data.description ?? '',
                status: data.status ?? 'ACTIVE',
                category: data.category ?? '',
            });
        } catch (e: any) {
            setError(e.message || 'Өрөөний мэдээлэл татахад алдаа гарлаа.');
        } finally {
            setLoading(false);
        }
    };

    // 3. Effect: ID өөрчлөгдөхөд дата татах
    useEffect(() => {
        if (roomId) {
            fetchRoom(roomId);
        }
    }, [roomId]);

    return {
        room,
        loading,
        error,
        formik,
        isSubmitting: formik.isSubmitting,
        fetchRoom,
    };
};