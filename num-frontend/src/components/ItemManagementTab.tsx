import React, { useState } from "react";
import {
  Stack,
  Group,
  TextInput,
  NumberInput,
  Button,
  Table,
  ActionIcon,
  Text,
  Badge,
  Paper,
  Select,
} from "@mantine/core";
import { IconPlus, IconTrash, IconTools } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { RoomItem } from "@/services/room/type";
import { addRoomItem, deleteRoomItem } from "@/services/room";

interface ItemManagementTabProps {
  roomId: number;
  currentItems: RoomItem[];
  onItemsUpdated: () => void; // Датаг дахин татах callback (fetchRoom)
}

export const ItemManagementTab: React.FC<ItemManagementTabProps> = ({
  roomId,
  currentItems,
  onItemsUpdated,
}) => {
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState<number | "">(1);
  const [loading, setLoading] = useState(false);

  const handleAddItem = async () => {
    if (!itemName.trim()) {
      notifications.show({
        title: "Анхааруулга",
        message: "Төхөөрөмжийн нэрийг оруулна уу.",
        color: "yellow",
      });
      return;
    }

    if (!quantity || quantity <= 0) {
      notifications.show({
        title: "Анхааруулга",
        message: "Тоо/ширхэгийг 1-ээс дээш тоо оруулна уу.",
        color: "yellow",
      });
      return;
    }

    try {
      setLoading(true);

      // ✅ service: addRoomItem({ room_id, itemName, quantity })
      await addRoomItem({
        room_id: roomId,
        itemName: itemName.trim(),
        quantity: Number(quantity),
      });

      notifications.show({
        title: "Амжилттай",
        message: "Төхөөрөмж амжилттай нэмэгдлээ.",
        color: "green",
      });

      setItemName("");
      setQuantity(1);
      onItemsUpdated(); // өрөөний мэдээллийг дахин татах
    } catch (error: any) {
      notifications.show({
        title: "Алдаа",
        message:
          error?.response?.data?.error?.message ||
          "Төхөөрөмж нэмэх үед алдаа гарлаа.",
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (itemId: number) => {
    try {
      setLoading(true);

      // ✅ service: deleteRoomItem(itemId)
      await deleteRoomItem(itemId);

      notifications.show({
        title: "Амжилттай",
        message: "Төхөөрөмж амжилттай устгагдлаа.",
        color: "green",
      });
      onItemsUpdated();
    } catch (error: any) {
      notifications.show({
        title: "Алдаа",
        message:
          error?.response?.data?.error?.message ||
          "Төхөөрөмж устгах үед алдаа гарлаа.",
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  };

  const rows =
    currentItems && currentItems.length > 0 ? (
      currentItems.map((item) => (
        <Table.Tr key={item.id}>
          <Table.Td>
            <Group gap="xs">
              <IconTools size={16} />
              <Text>{item.itemName}</Text>
            </Group>
          </Table.Td>
          <Table.Td>
            <Badge>{item.quantity}</Badge>
          </Table.Td>
          <Table.Td>
            <ActionIcon
              color="red"
              variant="light"
              onClick={() => handleDeleteItem(item.id)}
            >
              <IconTrash size={16} />
            </ActionIcon>
          </Table.Td>
        </Table.Tr>
      ))
    ) : (
      <Table.Tr>
        <Table.Td colSpan={3}>
          <Text c="dimmed">Төхөөрөмжийн мэдээлэл бүртгэгдээгүй байна.</Text>
        </Table.Td>
      </Table.Tr>
    );

  return (
    <Stack gap="lg">
      {/* Нэмэх form */}
      <Paper withBorder shadow="xs" p="md" radius="md">
        <Group align="flex-end" grow>
          <Select
            label="Төхөөрөмжийн нэр"
            placeholder="Жишээ: Проектор, Самбар, Компьютер..."
            searchable
            clearable
            nothingFoundMessage="Үр дүн олдсонгүй"
            data={[
                "Самбар",
                "Проектор",
                "Компьютер",
                "Ширээ сандал",
                "Микрофон",
                "Спикер",
                "Дуу өсгөгч",
                "LED дэлгэц",
            ]}
            value={itemName}
            onChange={(value) => setItemName(value || "")}
            />
          <NumberInput
            label="Тоо / Ширхэг"
            placeholder="Жишээ: 2"
            min={1}
            value={quantity}
            onChange={(value) =>
              setQuantity(typeof value === "number" ? value : 1)
            }
          />
          <Button
            leftSection={<IconPlus size={18} />}
            onClick={handleAddItem}
            loading={loading}
          >
            Нэмэх
          </Button>
        </Group>
      </Paper>

      {/* Жагсаалт */}
      <Paper withBorder shadow="xs" radius="md">
        <Table highlightOnHover verticalSpacing="sm">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Төхөөрөмж</Table.Th>
              <Table.Th>Тоо</Table.Th>
              <Table.Th style={{ width: 80 }}>Үйлдэл</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>{rows}</Table.Tbody>
        </Table>
      </Paper>
    </Stack>
  );
};
