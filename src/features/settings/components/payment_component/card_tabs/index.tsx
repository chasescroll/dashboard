import { Box } from '@chakra-ui/react'
import FundWallet from '@/features/settings/components/payment_component/card_tabs/fund_wallet'
import CashOut from '@/features/settings/components/payment_component/card_tabs/cash_out'
import WalletTransaction from '@/features/settings/components/payment_component/card_tabs/fund_wallet/wallet_transaction'

interface Props {
    tab: number,
    currency: string
}

function CardTabs(props: Props) {
    const {
        tab,
        currency
    } = props

    return (
        <Box width={"full"} px={'10px'} >
            {tab === 1 && (
                <CashOut currency={currency} />
            )}
            {tab === 2 && (
                <FundWallet currency={currency} />
            )}
            {tab === 3 && (
                <WalletTransaction  />
            )}
        </Box>
    )
}

export default CardTabs
