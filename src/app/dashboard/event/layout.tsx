'use client'
import SelectEventPage from '@/features/events/components/browse/select_event_page';
import { Flex } from '@chakra-ui/react';
import { useColorMode } from '@/lib/chakraCompat';
import { usePathname,useRouter } from 'next/navigation';
import { ReactNode } from 'react';
import useCustomTheme from "@/hooks/useTheme";
import EventCategory from '@/features/events/components/browse/event_category';

function Layout({ children }: {
    children: ReactNode
}) {

    const pathname = usePathname();
    const route = useRouter();

    const {
        bodyTextColor,
        primaryColor,
        secondaryBackgroundColor,
        mainBackgroundColor,
        borderColor,
    } = useCustomTheme();
    const { colorMode, toggleColorMode } = useColorMode();

    return (
        <Flex gap={"4"} width={"full"} flexDir={"column"} px={(pathname !== ("/dashboard/event/create_event") && !pathname?.includes("edit_event") && !pathname?.includes("edit_draft") && pathname !== ("/dashboard/event/create_event_promotion")) ? ["5", "8"] : ""} py={(pathname !== ("/dashboard/event/create_event") && !pathname?.includes("edit_event") && !pathname?.includes("edit_draft") && pathname !== ("/dashboard/event/create_event_promotion")) ? ["4", "4", "6"] : ""} overflowX={"hidden"} >
            {(pathname !== ("/dashboard/event/create_event") && !pathname?.includes("edit_event") && !pathname?.includes("edit_draft") && pathname !== ("/dashboard/event/create_event_promotion") && !pathname?.includes("/event/details") && !pathname?.includes("/event/pastdetails")) && (
                <Flex position={"relative"} width={"full"} gap={"4"} flexDir={["row"]} alignItems={["start", "start", "center"]} flexDirection={["column", "column", "row"]} >
                    {pathname === "/dashboard/event" && (
                        <Flex  >
                            <EventCategory eventpage={true} />
                        </Flex>
                    )}
                    <Flex  >
                        <SelectEventPage />
                    </Flex>
                </Flex>
            )}
            {children}
        </Flex>
    )
}

export default Layout

