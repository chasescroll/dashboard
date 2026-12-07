"use client"
import DashboardRefund from '@/features/settings/components/event_dashboard_component/dashboard_refund'
import { Box } from '@chakra-ui/react'
import { use } from 'react'

function Page(props: { params: Promise<{ slug: string }> }) {
    const params = use(props.params);

    return (
        <Box width={"full"} py={"8"} > 
            <DashboardRefund index={params?.slug} />
        </Box>
    )
}

export default Page
