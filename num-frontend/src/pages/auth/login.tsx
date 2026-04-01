// src/pages/login.tsx
import React, { useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import { 
  TextInput, PasswordInput, Button, Paper, Title, Text, Anchor, Stack, Notification, Grid, Group, Center, Box
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconMail, IconLock, IconAlertCircle } from '@tabler/icons-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { LoginPayload } from '@/services/users/type';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const form = useForm({
    initialValues: {
      email: '',
      password: '',
    },
    validate: {
      email: (val) => (/^\S+@\S+$/.test(val) ? null : 'Буруу имэйл хаяг'),
      password: (val) => (val.length === 0 ? 'Нууц үгээ оруулна уу' : null),
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    setErrorMessage(null);
    try {
        const payload: LoginPayload = {
            email: values.email,
            password: values.password,
        };
        
        await login(payload);

    } catch (error: any) {
        setErrorMessage(error.message || 'Нэвтрэх үед гэнэтийн алдаа гарлаа.');
    } finally {
        setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Нэвтрэх | Өрөө Захиалгын Систем</title>
      </Head>
      
      <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
        <Paper 
          radius="lg" 
          withBorder 
          className="w-full max-w-[900px] shadow-2xl overflow-hidden" 
          p={0} 
        >
          <Grid gutter={0}>
           
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Box 
                className="h-full bg-blue-800 text-white p-12 flex flex-col justify-center items-center"
                style={{ minHeight: '400px' }} 
              >
                {/* Логоны дүрс - Next.js Image компонентоор сольсон */}
                <Box className="mb-6">
                  <Image 
                    src="/logo.png" // Public фолдер доторх login.png файл руу заасан
                    alt="Монгол Улсын Их Сургуулийн Лого"
                    width={80}
                    height={80}
                    priority
                  />
                </Box>
                <Title order={3} ta="center" className="font-semibold mb-3">
                  Монгол Улсын Их Сургууль
                </Title>
                <Text ta="center" size="sm" className="opacity-90">
                  МУИС-ийн хурлын өрөө захиалах программд тавтай морилно уу
                </Text>
              </Box>
            </Grid.Col>

            {/* 2-р багана: Баруун талын нэвтрэх формийн хэсэг (Цагаан дэвсгэртэй) */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Box p={{ base: "xl", sm: "2xl" }}> 
                <Title order={2} ta="center" mb="xl" className="text-gray-900">
                  Нэвтрэх
                </Title>

                {errorMessage && (
                  <Notification 
                    icon={<IconAlertCircle size={20} />} 
                    color="red" 
                    title="Нэвтрэх Амжилтгүй" 
                    withCloseButton
                    onClose={() => setErrorMessage(null)}
                    className="mb-4"
                  >
                    {errorMessage}
                  </Notification>
                )}

                <form onSubmit={form.onSubmit(handleSubmit)}>
                  <Stack gap="md">
                    <TextInput
                      required
                      label="И-мэйл хаяг" 
                      placeholder="И-мэйл хаягаа оруулна уу" 
                      leftSection={<IconMail size={18} />}
                      {...form.getInputProps('email')}
                      radius="md"
                    />

                    <PasswordInput
                      required
                      label="Нууц үг" 
                      placeholder="Нууц үгээ оруулна уу" 
                      leftSection={<IconLock size={18} />}
                      {...form.getInputProps('password')}
                      radius="md"
                    />
                  </Stack>
                  
                  <Text ta="right" mt="xs" mb="xl">
                    <Anchor size="sm" href="#">
                      Нууц үгээ мартсан уу?
                    </Anchor>
                  </Text>

                  <Button 
                    type="submit" 
                    radius="md" 
                    fullWidth 
                    mt="md" 
                    loading={loading}
                    disabled={loading}
                  >
                    Нэвтрэх
                  </Button>
                </form>

                <Text c="dimmed" size="sm" ta="center" mt="xl">
                  Шинэ хэрэглэгч үү?{' '}
                  <Link href="/auth/register" passHref legacyBehavior>
                    <Anchor size="sm" component="a" fw={500}>
                      Бүртгүүлэх
                    </Anchor>
                  </Link>
                </Text>
              </Box>
            </Grid.Col>
          </Grid>
        </Paper>
      </div>
    </>
  );
};

export default LoginPage;