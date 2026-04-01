import {
  TextInput,
  Button,
  Title,
  Paper,
  Group,
  Container,
} from "@mantine/core";
import {
  IconUser,
  IconMail,
  IconPhone,
  IconBuilding,
} from "@tabler/icons-react";
import { useForm } from "@mantine/form";
import { MainLayout } from "@/Layouts/MainLayout";
import { useAuth } from "@/context/AuthContext";
import { updateInfo } from "@/services/users";
import { DetailUpdate } from "@/services/users/type";
import { notifications } from "@mantine/notifications";

export default function EditProfilePage() {
  const { user, setNewToken } = useAuth();

  // Жишээ: Серверээс татагдаж ирсэн анхны утгууд
  const initialUser = {
    username: user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
    companyName: user?.companyName || "",
  };

  const form = useForm<DetailUpdate>({
    initialValues: {
      username: initialUser.username,
      email: initialUser.email,
      phone: initialUser.phone,
      companyName: initialUser.companyName,
    },

    // Маягтын шалгалтын дүрмүүд (Validation Rules)
    validate: {
      username: (value) =>
        value.length < 3
          ? "Нэр хамгийн багадаа 3 тэмдэгттэй байх ёстой."
          : null,
      email: (value) => (/^\S+@\S+$/.test(value) ? null : "Буруу имэйл хаяг."),
      phone: (value) =>
        value.length > 0 && value.length !== 8
          ? "Утасны дугаар 8 оронтой байх ёстой."
          : null,
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    // updateProfile функц рүү өгөгдлийг илгээх
    await updateInfo(values)
      .then((res) => {
        notifications.show({
          color: "green",
          title: "Амжилттай",
          message: `Таны мэдээлэл шинэчилэгдлээ`,
        });
        setNewToken(res.token);
      })
      .catch((error) => {
        const errorMessage =
          error instanceof Error ? error.message : "Үл мэдэгдэх алдаа гарлаа.";
        alert(errorMessage);
      });
  };

  return (
    <MainLayout>
      <Container size={500} my={40}>
        <Title
          ta="center" // Алдаа 2: 'align' => 'ta' болгож өөрчлөв
          order={2}
          style={{ marginBottom: 20 }}
        >
          Профайл Мэдээлэл Өөрчлөх
        </Title>

        <Paper withBorder shadow="md" p={30} mt={30} radius="md">
          <form onSubmit={form.onSubmit(handleSubmit)}>
            {/* Хэрэглэгчийн Нэр (Username) */}
            <TextInput
              label="Хэрэглэгчийн нэр"
              placeholder="Хэрэглэгчийн нэр"
              leftSection={<IconUser size={16} />} // Алдаа 3: 'icon' => 'leftSection' болгож өөрчлөв
              required
              {...form.getInputProps("username")}
            />

            {/* Имэйл (Email) */}
            <TextInput
              label="Имэйл хаяг"
              placeholder="Имэйл хаяг"
              leftSection={<IconMail size={16} />} // Алдаа 4: 'icon' => 'leftSection' болгож өөрчлөв
              mt="md"
              required
              {...form.getInputProps("email")}
            />

            {/* Утас (Phone) */}
            <TextInput
              label="Утасны дугаар"
              placeholder="9911xxxx"
              leftSection={<IconPhone size={16} />} // Алдаа 5: 'icon' => 'leftSection' болгож өөрчлөв
              mt="md"
              {...form.getInputProps("phone")}
            />

            {/* Байгууллагын Нэр (companyName) */}
            <TextInput
              label="Байгууллагын нэр"
              placeholder="Байгууллагын нэр"
              leftSection={<IconBuilding size={16} />} // Алдаа 6: 'icon' => 'leftSection' болгож өөрчлөв
              mt="md"
              {...form.getInputProps("companyName")}
            />

            {/* Алдаа 7: 'position="apart"' => 'justify="space-between"' болгож өөрчлөв */}
            <Group justify="space-between" mt="xl">
              {/* Хадгалах товчлуур */}
              <Button type="submit">Өөрчлөлтийг Хадгалах</Button>
            </Group>
          </form>
        </Paper>
      </Container>
    </MainLayout>
  );
}
