// src/components/MainLayout.tsx эсвэл layouts/MainLayout.tsx
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/SideBar";
import {
  Center,
  Container,
  Image,
  Loader,
  Stack,
  Text,
  Title,
  Box,
  Group,
} from "@mantine/core"; 
import { 
  IconHome, 
  IconMapPin, 
  IconPhone, 
  IconMail, 
} from "@tabler/icons-react";
import Head from "next/head";
import { useRouter } from "next/router";
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const isPublicPage = router.pathname === "/home";
  const isAuthPage =
    router.pathname === "/auth/login" || router.pathname === "/auth/register"; 
  const NUM_BANNER_IMAGE =
    "https://news.num.edu.mn/wp-content/uploads/2015/01/muis2.png"; 

  const [sidebarOpened, setSidebarOpened] = useState(false);
  const toggleSidebar = () => setSidebarOpened((o) => !o);

  if (isLoading) {
    return (
      <Center className="min-h-screen bg-indigo-50">
        <Stack align="center" gap="lg">
          <Loader size="xl" color="indigo" />
          <Title order={3} className="text-indigo-700 font-extrabold">
            Өгөгдөл Ачаалж байна...
          </Title>
        </Stack>
      </Center>
    );
  } 

  if (!isAuthenticated && !isAuthPage && !isPublicPage) {
    router.replace("/auth/login");
    return null;
  } 

  if (isAuthPage) {
    return (
      <div className="min-h-screen bg-indigo-50 flex items-center justify-center">
        {children}
      </div>
    );
  } 

  return (
    <div className="min-h-screen bg-gray-100">
      <Head>
        <title>МУИС | Өрөө Захиалгын Систем</title>
      </Head>
      <Navbar
        opened={isAuthenticated ? sidebarOpened : false}
        onBurgerClick={isAuthenticated ? toggleSidebar : undefined}
      />
      <div className="flex pt-16">
        {isAuthenticated && (
          <Sidebar
            opened={sidebarOpened}
            onClose={() => setSidebarOpened(false)}
          />
        )}
        <main
          className={`flex-grow w-full transition-all duration-300 ${
            isAuthenticated ? "md:ml-64" : "mx-auto"
          }`}
        >
          {isPublicPage && (
            <div className="relative h-100 md:h-140 overflow-hidden shadow-xl">
              <Image
                src={NUM_BANNER_IMAGE}
                alt="МУИС-ийн кампус"
                className="object-cover w-full h-full"
                style={{ filter: "brightness(70%)" }} 
              />
              <Container
                size="xl"
                className="absolute inset-0 flex flex-col justify-center items-center text-center p-4"
              >
                <Stack gap="sm" align="center">
                  <IconHome size={45} className="text-white drop-shadow-md" />
                  <Title
                    order={1}
                    className="text-white text-3xl md:text-5xl font-extrabold drop-shadow-lg"
                  >
                    МУИС-ийн Өрөө Захиалгын Систем
                  </Title>
                  <Text
                    c={"white"}
                    fw={700}
                    className="text-indigo-200 text-base md:text-xl drop-shadow-md max-w-2xl"
                  >
                    Хурал, уулзалт, семинарын өрөөнүүдийг хурдан, хялбар
                    захиалаарай.
                  </Text>
                </Stack>
              </Container>
            </div>
          )}

          <div
            className={`
                bg-white shadow-lg rounded-xl min-h-screen
                ${
                  isPublicPage
                    ? "p-6 md:p-10 mx-4 md:mx-8 -mt-10 relative z-10"
                    : "p-6 md:p-10 m-4 md:m-8"
                }
            `}
          >
            {children}
          </div>
        </main>
      </div>

      {/* FOOTER ХЭСЭГ */}
<Box 
  component="footer" 
  className="w-full bg-blue-800 text-white rounded-t-[50%]"
  py={{ base: 'xl', md: 50 }}
  px="md"
 style={{
    borderTopLeftRadius: '5%',
    borderTopRightRadius: '5%',
    
  }}
>
  <Container size="lg">
    <div className="flex flex-col items-center justify-center">
      
      {/* Холбоо барих гарчиг */}
      <Title 
        order={2} 
        ta="center" 
        className="font-bold text-white mb-4 text-2xl md:text-3xl" // mb-8 -> mb-4
      >
        Холбоо барих
      </Title>

      {/* Холбоо барих мэдээллүүд */}
      <Group 
        justify="center" 
        wrap="wrap" 
        className="mb-4, gap-4 md:gap-16" // mb-6 -> mb-4
      >
        {/* 1. Хаяг/Байршил */}
        <Group gap="sm" className="flex-col sm:flex-row text-center sm:text-left">
          <IconMapPin size={24} className="text-blue-300 flex-shrink-0" />
          <Text size="md" className="font-medium text-white">
            Төв байр, МУИС
          </Text>
        </Group>

        {/* 2. Утас */}
        <Group gap="sm" className="flex-col sm:flex-row text-center sm:text-left">
          <IconPhone size={24} className="text-green-300 flex-shrink-0" />
          <Text size="md" className="font-medium text-white">
            11-123456
          </Text>
        </Group>

        {/* 3. Имэйл */}
        <Group gap="sm" className="flex-col sm:flex-row text-center sm:text-left">
          <IconMail size={24} className="text-yellow-300 flex-shrink-0" />
          <Text size="md" className="font-medium text-white">
            rooms@num.edu.mn
          </Text>
        </Group>
      </Group>
    </div>
  </Container>
</Box>
    </div>
  );
};