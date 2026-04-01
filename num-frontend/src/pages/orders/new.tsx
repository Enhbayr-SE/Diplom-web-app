// src/pages/orders/new.tsx

import { MainLayout } from "@/Layouts/MainLayout";
import {
  Title,
  Text,
  Grid,
  Box,
  Paper,
  Group,
  Button,
  Badge,
  Textarea,
  Divider,
  Container,
  ActionIcon,
  Table,
  Stack,
  Image,
  Modal,
  ScrollArea,
  Pill,
  Card,
  Tooltip,
  useMantineTheme,
  Loader,
} from "@mantine/core";
import {
  IconMapPin,
  IconClock,
  IconUsers,
  IconChevronLeft,
  IconChevronRight,
  IconClockHour4,
  IconX,
  IconCalendar,
  IconPhoto,
  IconArrowLeft,
} from "@tabler/icons-react";
import React, { useState, useCallback, useMemo, useEffect } from "react";
import { useRouter } from "next/router";

import { createOrder } from "@/services/orders";
import type { CreateOrderPayload } from "@/services/orders/type";

// ================== ТӨРӨЛ, CONST ==================

type Room = {
  id: number;
  name: string;
  location: string;
  capacity: number;
  workingHours: string;
  description: string;
  equipment: string[];
  images: string[];
};

type Schedule = {
  dates: Date[];
  bookings: Record<string, string[]>; // YYYY-MM-DD → ["10:00-11:00", ...]
  timeSlots: string[];
};

const DEFAULT_WORKING_HOURS = "08:00–20:00";

const DEFAULT_TIME_SLOTS = [
  "08:00-09:00",
  "09:00-10:00",
  "10:00-11:00",
  "11:00-12:00",
  "12:00-13:00",
  "13:00-14:00",
  "14:00-15:00",
  "15:00-16:00",
  "16:00-17:00",
  "17:00-18:00",
  "19:00-20:00",
];

const buildNextDays = (days: number): Date[] =>
  Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

// Локал огнооны key: YYYY-MM-DD
const getDateKey = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// orders → bookings map болгож хувиргах
const buildBookingsMap = (
  orders: any[],
  dates: Date[],
  timeSlots: string[]
): Record<string, string[]> => {
  const map: Record<string, string[]> = {};

  // Эхлээд бүх өдрийг хоосон массивтай болгож эхлүүлье
  dates.forEach((d) => {
    const dateStr = getDateKey(d);
    map[dateStr] = [];
  });

  orders.forEach((order) => {
    const start = new Date(order.start_time);
    const end = new Date(order.end_time);

    const dateStr = getDateKey(start);
    if (!map[dateStr]) {
      // манай 7 хоногийн хүрээнээс гадуур байвал алгасна
      return;
    }

    timeSlots.forEach((slot) => {
      const [startStr] = slot.split("-");
      const [sh, sm] = startStr.split(":").map(Number);

      const slotStart = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate(),
        sh,
        sm
      );

      // slotStart нь order-ийн интервалд байвал тухайн slot-ыг "захиалгатай" гэж үзнэ
      if (slotStart >= start && slotStart < end) {
        if (!map[dateStr].includes(slot)) {
          map[dateStr].push(slot);
        }
      }
    });
  });

  return map;
};

// ================== КОМПОНЕНТ ==================

const RoomDetailPage: React.FC = () => {
  const router = useRouter();
  const theme = useMantineTheme();

  // URL-аас roomId авах (?roomId=1 гэх мэт)
  const roomIdFromQuery =
    router.query.roomId ?? router.query.room_id ?? router.query.room;
  const roomId = roomIdFromQuery
    ? Number(
        Array.isArray(roomIdFromQuery) ? roomIdFromQuery[0] : roomIdFromQuery
      )
    : undefined;

  // Room, Schedule state
  const [room, setRoom] = useState<Room | null>(null);
  const [schedule, setSchedule] = useState<Schedule>({
    dates: buildNextDays(7),
    bookings: {},
    timeSlots: DEFAULT_TIME_SLOTS,
  });

  const [loadingRoom, setLoadingRoom] = useState(true);
  const [loadingSchedule, setLoadingSchedule] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // UI state
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [imageModalOpened, setImageModalOpened] = useState(false);
  const [purpose, setPurpose] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // API base
  const API_BASE =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";
  const IMAGE_BASE = API_BASE.replace(/\/api\/v1$/, "");

  // Ажлын цаг (08:00–20:00 → [8, 20])
  const [workStart, workEnd] = useMemo(() => {
    const wh = room?.workingHours || DEFAULT_WORKING_HOURS;
    const [startStr, endStr] = wh.split("–");
    const startHour = parseInt(startStr.split(":")[0] || "8", 10);
    const endHour = parseInt(endStr.split(":")[0] || "20", 10);
    return [startHour, endHour] as const;
  }, [room?.workingHours]);

  // ================== API: Room + Schedule ачаалах ==================

  const loadRoom = async () => {
    try {
      setLoadingRoom(true);
      setLoadError(null);

      const res = await fetch(`${API_BASE}/rooms/${roomId}`);
      if (!res.ok) {
        const text = await res.text();
        console.error("Room fetch error:", res.status, text);
        throw new Error("Өрөөний мэдээлэл авахад алдаа гарлаа.");
      }

      const json = await res.json();
      const data = json.data;

      const itemsArray = data.items ?? data.room_items ?? data.roomItems ?? [];
      const imagesArray =
        data.images ?? data.room_images ?? data.roomImages ?? [];

      // ✅ Төхөөрөмжийг itemName + quantity-гаар нь харуулна
      const mappedEquipment: string[] = itemsArray.map((i: any) => {
        const label =
          i.itemName ?? i.name ?? i.item_name ?? i.title ?? "Тоног төхөөрөмж";

        const qty =
          typeof i.quantity === "number" && i.quantity > 0
            ? ` (${i.quantity} ширхэг)`
            : "";

        return `${label}${qty}`;
      });

      const mappedRoom: Room = {
        id: data.id,
        name: `Өрөө №${data.room_number}`,
        location: data.location || "Байршил тодорхойгүй",
        capacity: data.capacity || 0,
        workingHours: DEFAULT_WORKING_HOURS,
        description:
          data.description ||
          "Энэ өрөөний талаарх дэлгэрэнгүй мэдээлэл хараахан нэмэгдээгүй байна.",
        equipment: mappedEquipment,
        images: imagesArray
          .map((img: any) => {
            const raw = img.image_url ?? img.url ?? img.path ?? img.src;
            if (!raw) return "";
            if (raw.startsWith("http://") || raw.startsWith("https://")) {
              return raw;
            }
            const clean = raw.replace(/^\/+/, "");
            return `${IMAGE_BASE}/${clean}`;
          })
          .filter(Boolean),
      };

      setRoom(mappedRoom);
    } catch (err: any) {
      console.error("ROOM ERROR:", err);
      setLoadError(err.message || "Өрөөний мэдээлэл ачаалахад алдаа гарлаа.");
    } finally {
      setLoadingRoom(false);
    }
  };

  const loadSchedule = async () => {
    try {
      setLoadingSchedule(true);

      const dates = buildNextDays(7);
      const timeSlots = DEFAULT_TIME_SLOTS;

      // ✅ PUBLIC schedule endpoint
      const res = await fetch(`${API_BASE}/orders/room/${roomId}/public`);

      if (!res.ok) {
        console.warn("Orders API алдаа:", res.status);
        setLoadingSchedule(false);
        return;
      }

      const json = await res.json();
      const allOrders = json.data ?? [];

      // REJECTED биш бүх захиалгыг bookings map руу:
      const bookings = buildBookingsMap(allOrders, dates, timeSlots);

      console.log("📌 ROOM ORDERS:", allOrders);
      console.log("📌 BOOKINGS MAP:", bookings);

      setSchedule({
        dates,
        bookings,
        timeSlots,
      });
    } catch (err) {
      console.warn("Schedule load error:", err);
    } finally {
      setLoadingSchedule(false);
    }
  };

  useEffect(() => {
    if (!roomId) return;
    loadRoom();
    loadSchedule();
  }, [roomId, API_BASE, IMAGE_BASE]);

  // ================== Зураг слайдер ==================

  const hasImages = room?.images && room.images.length > 0;

  const nextImage = useCallback(() => {
    if (!room || room.images.length === 0) return;
    setCurrentImageIndex((prev) =>
      prev === room.images.length - 1 ? 0 : prev + 1
    );
  }, [room]);

  const prevImage = useCallback(() => {
    if (!room || room.images.length === 0) return;
    setCurrentImageIndex((prev) =>
      prev === 0 ? room.images.length - 1 : prev - 1
    );
  }, [room]);

  // ================== Хуваарь / цаг ==================

  const isSlotBooked = useCallback(
    (date: Date, timeSlot: string) => {
      const dateStr = getDateKey(date);
      return schedule.bookings[dateStr]?.includes(timeSlot) || false;
    },
    [schedule.bookings]
  );

  const isSlotAvailable = useCallback(
    (date: Date, timeSlot: string) => {
      const [startTimeStr] = timeSlot.split("-");
      const [slotHour, slotMinute] = startTimeStr.split(":").map(Number);

      if (slotHour < workStart || slotHour >= workEnd) return false;

      const now = new Date();
      const slotDateTime = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        slotHour,
        slotMinute
      );

      // Өнгөрсөн цагийг "хаалттай" болгоно
      if (slotDateTime.getTime() < now.getTime()) return false;

      return true;
    },
    [workStart, workEnd]
  );

const toggleTimeSlot = useCallback(
  (date: Date, timeSlot: string) => {
    const booked = isSlotBooked(date, timeSlot);
    const available = isSlotAvailable(date, timeSlot);

    if (booked) {
      alert("🚫 Энэ цаг аль хэдийн захиалагдсан. Өөр цаг сонгоно уу.");
      return;
    }

    if (!available) {
      alert(
        "⚠️ Энэ цаг өрөөний ажлын цагт багтахгүй эсвэл өнгөрсөн цаг тул захиалах боломжгүй."
      );

      return;
    }

    const dateStr = getDateKey(date);
    const slotId = `${dateStr}-${timeSlot}`;

    setSelectedSlots((prev) => {
      // Хэрэв энэ цаг аль хэдийн сонгогдсон бол түүнийг хасах
      if (prev.includes(slotId)) {
        return prev.filter((id) => id !== slotId);
      }

      // Хэрэв хоосон бол зүгээр нэмэх
      if (prev.length === 0) {
        return [slotId];
      }

      // Эхний болон сүүлийн цагийг олох
      const sortedPrev = [...prev].sort((a, b) => a.localeCompare(b));
      const firstSlotId = sortedPrev[0];
      const lastSlotId = sortedPrev[sortedPrev.length - 1];

      // Шинэ цаг эхний цагаас өмнө эсвэл сүүлийн цагаас хойш байвал
      // хоорондын бүх цагуудыг сонгох
      if (slotId < firstSlotId) {
        // Шинэ цаг -> сүүлийн цаг хүртэлх бүх цагууд
        const startTimeRange = slotId.slice(11);
        const endTimeRange = lastSlotId.slice(11);
        const startIndex = schedule.timeSlots.findIndex(slot => slot === startTimeRange);
        const endIndex = schedule.timeSlots.findIndex(slot => slot === endTimeRange);
        
        const newSlots: string[] = [];
        for (let i = startIndex; i <= endIndex; i++) {
          newSlots.push(`${dateStr}-${schedule.timeSlots[i]}`);
        }
        return newSlots;
      } 
      else if (slotId > lastSlotId) {
        // Эхний цаг -> шинэ цаг хүртэлх бүх цагууд
        const startTimeRange = firstSlotId.slice(11);
        const endTimeRange = slotId.slice(11);
        const startIndex = schedule.timeSlots.findIndex(slot => slot === startTimeRange);
        const endIndex = schedule.timeSlots.findIndex(slot => slot === endTimeRange);
        
        const newSlots: string[] = [];
        for (let i = startIndex; i <= endIndex; i++) {
          newSlots.push(`${dateStr}-${schedule.timeSlots[i]}`);
        }
        return newSlots;
      }
      // Шинэ цаг дунд байвал зөвхөн түүнийг нэмэх
      else {
        return [...prev, slotId];
      }
    });
  },
  [isSlotAvailable, isSlotBooked, schedule.timeSlots]
);

  const formatDate = (date: Date) =>
    date.toLocaleDateString("mn-MN", {
      month: "short",
      day: "numeric",
    });

  const formatDay = (date: Date) =>
    date.toLocaleDateString("mn-MN", { weekday: "short" });

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  // slotId → info
  const parseSlotId = useCallback((slotId: string) => {
    const dateStr = slotId.slice(0, 10);
    const timeRange = slotId.slice(11);
    const fullDate = new Date(dateStr);

    return {
      datePart: fullDate.toLocaleDateString("mn-MN", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      timeRange,
      fullDate,
      timeOnly: timeRange,
    };
  }, []);

  const sortedSelectedSlots = useMemo(
    () => [...selectedSlots].sort((a, b) => a.localeCompare(b)),
    [selectedSlots]
  );

  const isSubmitDisabled =
    selectedSlots.length === 0 || purpose.trim().length < 5 || submitting;

  const formDimmedStyle =
    selectedSlots.length === 0
      ? ({ opacity: 0.6, pointerEvents: "none" as const } as const)
      : {};

const buildStartEndFromSlots = (slots: string[]) => {
  if (slots.length === 0) {
    return { start_time: "", end_time: "" };
  }

  const first = slots[0];
  const last = slots[slots.length - 1];

  const parse = (slotId: string) => {
    const dateStr = slotId.slice(0, 10);
    const timeRange = slotId.slice(11);
    const [startStr, endStr] = timeRange.split("-");

    const startISO = new Date(`${dateStr}T${startStr}:00`).toISOString();
    const endISO = new Date(`${dateStr}T${endStr}:00`).toISOString();

    return { startISO, endISO };
  };

  const firstParsed = parse(first);
  const lastParsed = parse(last);

  return {
    start_time: firstParsed.startISO,
    end_time: lastParsed.endISO,
  };
};

  // ================== Захиалга илгээх ==================

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!roomId) {
        alert("Өрөөний ID олдсонгүй.");
        return;
      }

      if (selectedSlots.length === 0 || purpose.trim() === "") {
        alert("⚠️ Сонгосон цаг эсвэл захиалгын зорилгыг бөглөнө үү.");
        return;
      }
      setSubmitting(true);
      const { start_time, end_time } =
        buildStartEndFromSlots(sortedSelectedSlots);
      const payload: CreateOrderPayload = {
        room_id: roomId,
        purpose: purpose.trim(),
        start_time,
        end_time,
      };

      console.log("createOrder payload:", payload);

      await createOrder(payload)
        .then((res) => {
          if (!res.success) {
            throw new Error(res.message || "Захиалга үүсгэх үед алдаа гарлаа.");
          }
          alert(
            `✅ Захиалга амжилттай илгээгдлээ: ${selectedSlots.length} цаг сонгосон, Зорилго: ${purpose}`
          );
          if (!roomId) return;
          loadRoom();
          loadSchedule();
          
          setSelectedSlots([]);
          setPurpose("");
        })
        .catch((err) => {
          console.error(err);
          alert(err.message || "Захиалга илгээх үед алдаа гарлаа.");
        })
        .finally(() => {
          setSubmitting(false);
        });
      // router.push("/orders/my");
    },
    [selectedSlots, purpose, sortedSelectedSlots, roomId]
  );

  // ================== RENDER ==================

  return (
    <MainLayout>
      <Container size="xl" py="lg" className="min-h-screen">
        {/* Header */}
        <Group justify="space-between" align="flex-start" mb="xl">
          <Group>
            <ActionIcon
              variant="subtle"
              size="lg"
              onClick={() => router.back()}
              color="gray"
              aria-label="Буцах"
            >
              <IconArrowLeft size={20} />
            </ActionIcon>
            <Box>
              <Group gap={8}>
                {loadingRoom && <Loader size="sm" />}
                <Title order={1} c="dark" mb="sm">
                  {room?.name ?? "Өрөөний мэдээлэл ачааллаж байна..."}
                </Title>
              </Group>
              <Group gap="xs">
                <Group gap={5}>
                  <IconMapPin size={16} />
                  <Text>{room?.location ?? "Байршил тодорхойгүй"}</Text>
                </Group>
                <Group gap={5}>
                  <IconClock size={16} />
                  <Text>{room?.workingHours ?? DEFAULT_WORKING_HOURS}</Text>
                </Group>
                <Group gap={5}>
                  <IconUsers size={16} />
                  <Text>
                    {room?.capacity ? `${room.capacity} хүн` : "Суудлын тоо..."}
                  </Text>
                </Group>
              </Group>
              {loadError && (
                <Text c="red" size="sm" mt="xs">
                  {loadError}
                </Text>
              )}
            </Box>
          </Group>
        </Group>

        <Divider mb="xl" />

        <Grid gutter="xl">
          {/* Зураг + тайлбар */}
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Card
              shadow="sm"
              radius="lg"
              p={0}
              style={{ position: "relative", overflow: "hidden" }}
            >
              <Box
                style={{ position: "relative", height: 450, cursor: "pointer" }}
                onClick={() => hasImages && setImageModalOpened(true)}
              >
                <Image
                  src={
                    hasImages
                      ? room!.images[currentImageIndex]
                      : "https://placehold.co/800x450?text=Зураг+байхгүй"
                  }
                  alt={room?.name ?? "Room image"}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                  fallbackSrc="https://placehold.co/800x450?text=Зураг+алга"
                />
                {hasImages && (
                  <Group
                    justify="space-between"
                    style={{
                      position: "absolute",
                      bottom: theme.spacing.md,
                      left: theme.spacing.md,
                      right: theme.spacing.md,
                    }}
                  >
                    <Pill
                      style={{
                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                        color: "white",
                        userSelect: "none",
                      }}
                    >
                      <Group gap={4}>
                        <IconPhoto size={14} />
                        {currentImageIndex + 1} / {room!.images.length}
                      </Group>
                    </Pill>
                    <Group>
                      <ActionIcon
                        variant="filled"
                        size="lg"
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.8)",
                          color: theme.colors.gray[8],
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          prevImage();
                        }}
                        aria-label="Өмнөх зураг"
                      >
                        <IconChevronLeft size={20} />
                      </ActionIcon>
                      <ActionIcon
                        variant="filled"
                        size="lg"
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.8)",
                          color: theme.colors.gray[8],
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          nextImage();
                        }}
                        aria-label="Дараагийн зураг"
                      >
                        <IconChevronRight size={20} />
                      </ActionIcon>
                    </Group>
                  </Group>
                )}
              </Box>
            </Card>

            <Box mt="xl">
              <Title
                order={3}
                mb="md"
                c="gray.8"
                style={{
                  borderBottom: "1px solid var(--mantine-color-gray-3)",
                  paddingBottom: "8px",
                }}
              >
                📚 Дэлгэрэнгүй мэдээлэл
              </Title>
              <Text c="dimmed" style={{ whiteSpace: "pre-wrap" }}>
                {room?.description ??
                  "Энэ өрөөний талаарх дэлгэрэнгүй мэдээлэл хараахан нэмэгдээгүй байна."}
              </Text>
            </Box>

            <Divider my="xl" />
          </Grid.Col>

          {/* Тоног төхөөрөмж */}
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Stack>
              <Card shadow="sm" radius="lg" p="lg" withBorder>
                <Title
                  order={4}
                  mb="md"
                  c="gray.8"
                  style={{
                    borderBottom: "1px solid var(--mantine-color-gray-3)",
                    paddingBottom: "8px",
                  }}
                >
                  🖥️ Тоног төхөөрөмж
                </Title>
                {room?.equipment?.length ? (
                  <Stack gap="sm">
                    {room.equipment.map((item, index) => (
                      <Group key={index} gap="sm">
                        <Box
                          w={8}
                          h={8}
                          style={{
                            backgroundColor: "var(--mantine-color-blue-6)",
                            borderRadius: "50%",
                            flexShrink: 0,
                          }}
                        />
                        <Text size="sm">{item}</Text>
                      </Group>
                    ))}
                  </Stack>
                ) : (
                  <Text size="sm" c="dimmed">
                    Тоног төхөөрөмжийн мэдээлэл одоогоор байхгүй байна.
                  </Text>
                )}
              </Card>
            </Stack>
          </Grid.Col>
        </Grid>

        {/* Хуваарь */}
        <Paper shadow="xl" radius="lg" p="xl" mt="xl" withBorder>
          <Title order={3} mb="xl" ta="center">
            <Group justify="center" gap="sm">
              <IconCalendar size={24} />
              Өрөөний хуваарь
              {loadingSchedule && <Loader size="sm" />}
            </Group>
          </Title>

          <ScrollArea type="auto">
            <Box style={{ minWidth: "700px" }}>
              <Table verticalSpacing="md" horizontalSpacing="lg">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th fw={600} c="gray.7">
                      Цаг
                    </Table.Th>
                    {schedule.dates.map((date, index) => (
                      <Table.Th
                        key={index}
                        style={{ textAlign: "center" }}
                        c={isToday(date) ? "blue.6" : "gray.7"}
                      >
                        <Stack gap={2} align="center">
                          <Text size="sm" c="dimmed">
                            {formatDay(date)}
                          </Text>
                          <Text size="lg" fw={isToday(date) ? 700 : 600}>
                            {formatDate(date)}
                          </Text>
                        </Stack>
                      </Table.Th>
                    ))}
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {schedule.timeSlots.map((timeSlot, timeIndex) => (
                    <Table.Tr key={timeIndex}>
                      <Table.Td fw={600} c="gray.7">
                        {timeSlot}
                      </Table.Td>
                      {schedule.dates.map((date, dateIndex) => {
                        const dateStr = getDateKey(date);
                        const slotId = `${dateStr}-${timeSlot}`;
                        const booked = isSlotBooked(date, timeSlot);
                        const available = isSlotAvailable(date, timeSlot);
                        const selected = selectedSlots.includes(slotId);

                        const style = booked
                          ? {
                              backgroundColor: theme.colors.red[0],
                              color: theme.colors.red[6],
                              cursor: "not-allowed",
                            }
                          : selected
                          ? {
                              backgroundColor: theme.colors.green[1],
                              color: theme.colors.green[7],
                              fontWeight: "bold",
                              cursor: "pointer",
                              transition: "background-color 0.1s",
                            }
                          : available
                          ? {
                              backgroundColor: "white",
                              color: theme.colors.gray[7],
                              cursor: "pointer",
                              transition: "background-color 0.1s",
                            }
                          : {
                              backgroundColor: theme.colors.gray[2],
                              color: theme.colors.gray[5],
                              cursor: "not-allowed",
                            };

                        const content = booked
                          ? "Захиалгатай"
                          : selected
                          ? "Сонгогдсон"
                          : available
                          ? "Чөлөөтэй"
                          : "Хаалттай";

                        const tooltipLabel = booked
                          ? "Энэ цагт өрөө ашиглагдаж байна."
                          : !available
                          ? "Ажлын цагаас гадуур эсвэл өнгөрсөн цаг."
                          : "Цагийг сонгох";

                        return (
                          <Table.Td
                            key={dateIndex}
                            style={{
                              ...style,
                              textAlign: "center",
                              border: `1px solid ${theme.colors.gray[3]}`,
                            }}
                            onClick={() => toggleTimeSlot(date, timeSlot)}
                          >
                            <Tooltip
                              label={tooltipLabel}
                              disabled={available && !booked}
                              withArrow
                              openDelay={200}
                            >
                              <Text size="sm" fw={600} c={style.color}>
                                {content}
                              </Text>
                            </Tooltip>
                          </Table.Td>
                        );
                      })}
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Box>
          </ScrollArea>

          <Divider my="md" />

          {/* Legend */}
          <Group justify="center" gap="lg" mt="md">
            <Text size="sm" c="dimmed">
              Тайлбар:
            </Text>
            <Group gap="xs">
              <Box
                w={16}
                h={16}
                style={{
                  backgroundColor: theme.colors.green[1],
                  border: `1px solid ${theme.colors.green[6]}`,
                  borderRadius: "50%",
                }}
              />
              <Text size="sm">Сонгогдсон</Text>
            </Group>
            <Group gap="xs">
              <Box
                w={16}
                h={16}
                style={{
                  backgroundColor: theme.colors.red[0],
                  border: `1px solid ${theme.colors.red[6]}`,
                  borderRadius: "50%",
                }}
              />
              <Text size="sm">Захиалгатай</Text>
            </Group>
            <Group gap="xs">
              <Box
                w={16}
                h={16}
                style={{
                  backgroundColor: "white",
                  border: `1px solid ${theme.colors.gray[3]}`,
                  borderRadius: "50%",
                }}
              />
              <Text size="sm">Чөлөөтэй</Text>
            </Group>
            <Group gap="xs">
              <Box
                w={16}
                h={16}
                style={{
                  backgroundColor: theme.colors.gray[2],
                  border: `1px solid ${theme.colors.gray[4]}`,
                  borderRadius: "50%",
                }}
              />
              <Text size="sm">Хаалттай</Text>
            </Group>
          </Group>
        </Paper>

        {/* Захиалгын форм */}
        <Paper
          shadow="xl"
          radius="lg"
          p="xl"
          mt="xl"
          withBorder
          style={formDimmedStyle}
        >
          <Box
            style={{
              width: "100%",
              maxWidth: "900px",
              margin: "0 auto",
            }}
          >
            <Title order={3} mb="xl" ta="center" c="gray.8">
              📝 Захиалгын мэдээлэл
            </Title>

            <Stack gap="xl">
              <Box>
                <Text fw={600} mb="sm">
                  Сонгосон цагууд ({selectedSlots.length}):
                </Text>
                {selectedSlots.length === 0 ? (
                  <Text c="orange.6" fw={500}>
                    ↑ Дээрх хуваариас захиалах цагаа сонгоно уу.
                  </Text>
                ) : (
                  <Group gap="sm" style={{ flexWrap: "wrap" }}>
                    {sortedSelectedSlots.map((slotId, index) => {
                      const { datePart, timeRange, fullDate, timeOnly } =
                        parseSlotId(slotId);

                      return (
                        <Badge
                          key={index}
                          color="green"
                          variant="light"
                          size="lg"
                          pr={4}
                          rightSection={
                            <ActionIcon
                              size="xs"
                              color="green"
                              variant="transparent"
                              radius="xl"
                              onClick={() => toggleTimeSlot(fullDate, timeOnly)}
                              aria-label="Сонголтыг цуцлах"
                            >
                              <IconX size={10} />
                            </ActionIcon>
                          }
                        >
                          <Text size="sm">
                            {datePart} - {timeRange}
                          </Text>
                        </Badge>
                      );
                    })}
                  </Group>
                )}
              </Box>

              <form onSubmit={handleSubmit}>
                <Stack gap="xl">
                  <Textarea
                    label="Захиалгын зорилго"
                    description={
                      <Text size="sm" c="dimmed">
                        Үйл ажиллагааны талаар товч тайлбар оруулах
                      </Text>
                    }
                    placeholder="Жишээ: 12-р сарын 1-ний 10:00-12:00 цагийн хооронд багш нарын уулзалт хийх."
                    value={purpose}
                    onChange={(event) => setPurpose(event.currentTarget.value)}
                    minRows={4}
                    autosize
                    required
                    disabled={selectedSlots.length === 0}
                    error={
                      purpose.trim().length > 0 && purpose.trim().length < 5
                        ? "Зорилгын тайлбар дор хаяж 5 тэмдэгттэй байх ёстой."
                        : null
                    }
                  />

                  <Group justify="space-between" mt="md">
                    <Group gap="xs" c="purple.6" fw={600}>
                      <IconClockHour4 size={20} />
                      <Text size="lg">
                        Ажиллах цаг:{" "}
                        {room?.workingHours ?? DEFAULT_WORKING_HOURS}
                      </Text>
                    </Group>
                    <Button
                      type="submit"
                      size="lg"
                      color="blue"
                      variant="filled"
                      px="xl"
                      disabled={isSubmitDisabled}
                      loading={submitting}
                    >
                      Захиалах
                      {selectedSlots.length > 0 &&
                        ` (${selectedSlots.length} цаг)`}
                    </Button>
                  </Group>
                </Stack>
              </form>
            </Stack>
          </Box>
        </Paper>

        {/* Image modal */}
        <Modal
          opened={imageModalOpened}
          onClose={() => setImageModalOpened(false)}
          size="xl"
          padding={0}
          withCloseButton={false}
          centered
          transitionProps={{ transition: "fade", duration: 200 }}
        >
          <Box style={{ position: "relative" }}>
            <Image
              src={
                hasImages
                  ? room!.images[currentImageIndex]
                  : "https://placehold.co/800x450?text=Зураг+байхгүй"
              }
              alt={room?.name ?? "Room image"}
              style={{
                width: "100%",
                maxHeight: "80vh",
                objectFit: "contain",
                backgroundColor: theme.colors.gray[9],
              }}
              fit="contain"
            />
            <ActionIcon
              variant="filled"
              size="lg"
              style={{
                position: "absolute",
                top: theme.spacing.md,
                right: theme.spacing.md,
                backgroundColor: "rgba(0, 0, 0, 0.5)",
                color: "white",
                zIndex: 20,
              }}
              onClick={() => setImageModalOpened(false)}
              aria-label="Хаах"
            >
              <IconX size={20} />
            </ActionIcon>
            {hasImages && (
              <Group
                justify="space-between"
                style={{
                  position: "absolute",
                  bottom: theme.spacing.md,
                  left: theme.spacing.md,
                  right: theme.spacing.md,
                  zIndex: 20,
                }}
              >
                <Pill
                  style={{
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    color: "white",
                    userSelect: "none",
                  }}
                >
                  {currentImageIndex + 1} / {room!.images.length}
                </Pill>
                <Group>
                  <ActionIcon
                    variant="filled"
                    size="lg"
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.8)",
                      color: theme.colors.gray[8],
                    }}
                    onClick={prevImage}
                    aria-label="Өмнөх"
                  >
                    <IconChevronLeft size={20} />
                  </ActionIcon>
                  <ActionIcon
                    variant="filled"
                    size="lg"
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.8)",
                      color: theme.colors.gray[8],
                    }}
                    onClick={nextImage}
                    aria-label="Дараах"
                  >
                    <IconChevronRight size={20} />
                  </ActionIcon>
                </Group>
              </Group>
            )}
          </Box>
        </Modal>
      </Container>
    </MainLayout>
  );
};

export default RoomDetailPage;
