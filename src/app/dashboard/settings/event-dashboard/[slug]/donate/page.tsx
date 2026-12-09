"use client"
import DashboardDonation from '@/features/settings/components/event_dashboard_component/dashboard_donation'
import { Box } from '@chakra-ui/react'
import { use } from 'react'

function Page(props: { params: Promise<{ slug: string }> }) {
    const params = use(props.params);

    return (
        <Box width={"full"} py={"8"} > 
            <DashboardDonation index={params?.slug} />
        </Box>
    )
}

export default Page
