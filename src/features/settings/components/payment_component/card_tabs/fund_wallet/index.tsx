"use client";

import React, { useState } from "react";
import { Box, Flex, HStack, Text, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { loadStripe } from "@stripe/stripe-js";
import { CustomButton, CustomInput } from "@/components/custom";
import { URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { useMutation } from "@/lib/queryCompat";
import StripePopup from "@/features/eventDetails/components/event_modal/stripe_btn/stripe_popup";
import ModalLayout from "@/components/shared/modalLayout";
import { useDetails } from "@/store/useUserDetails";
import Fundpaystack from "@/features/settings/components/payment_component/card_tabs/fund_wallet/fundpaystack";
import useModalStore from "@/store/useModalSwitch";
import useSettingsStore from "@/store/useSettingsState";
import useCustomTheme from "@/hooks/useTheme";
import usePaystackStore from "@/store/usePaystack";
import { formatNumber } from "@/utils/numberFormat";

interface Props {
  currency: string;
}

const validationSchema = Yup.object({
  amount: Yup.number()
    .typeError("Please enter a valid amount")
    .positive("Amount must be greater than zero")
    .required("Please enter an amount to fund"),
});

export default function FundWallet({ currency }: Props) {
  const { bodyTextColor, headerTextColor, primaryColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const { email } = useDetails((state) => state);
  const { open, setOpen } = useModalStore((state) => state);
  const STRIPE_KEY: any = process.env.NEXT_PUBLIC_STRIPE_KEY;
  const PAYSTACK_KEY: any = process.env.NEXT_PUBLIC_PAYSTACK_KEY;
  const stripePromise = loadStripe(STRIPE_KEY);

  const { amount, setAmount } = useSettingsStore((state) => state);
  const { message } = usePaystackStore((state) => state);
  const [clientSecret, setClientSecret] = useState("");
  const [configData, setConfigData] = useState<any>({});
  const [config, setConfig] = useState<any>({});
  const toast = useToast();

  const symbol = currency === "USD" ? "$" : "₦";
  const presets = currency === "USD" ? ["10", "25", "50", "100"] : ["1000", "5000", "10000", "25000"];

  const fundMutation = useMutation({
    mutationFn: (data: any) => httpService.post(URLS.FUND_WALLET, data),
    onSuccess: (res: any) => {
      if (currency === "USD") {
        setConfigData({
          reference: res?.data?.transactionID,
          amount: res?.data?.totalAmount,
        });
        setClientSecret(res?.data?.clientSecret);
        setOpen(true);
      } else {
        setConfig({
          email,
          amount: Number(res?.data?.totalAmount),
          publicKey: PAYSTACK_KEY,
          reference: res?.data?.transactionID,
        });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not initialize wallet funding. Please try again.",
        status: "error",
        isClosable: true,
        duration: 4000,
        position: "top-right",
      });
    },
  });

  return (
    <Box
      w="full"
      px={{ base: "5", md: "6" }}
      pt="6"
      pb="8"
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <Formik
        enableReinitialize
        initialValues={{ amount: amount || "" }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          setAmount(String(values.amount));
          fundMutation.mutate({
            currency,
            amount: String(values.amount),
          });
        }}
      >
        {({ values, setFieldValue, handleSubmit }) => (
          <Form onSubmit={handleSubmit}>
            <VStack w="full" gap="5" alignItems="stretch">
              <Box>
                <Text fontSize="16px" fontWeight="700" color={headerTextColor}>
                  Fund Wallet
                </Text>
                <Text fontSize="13px" color={bodyTextColor} mt="0.5">
                  Top up your wallet balance securely via {currency === "USD" ? "Stripe" : "Paystack"}.
                </Text>
              </Box>

              <CustomInput
                name="amount"
                label={`Amount (${symbol}) *`}
                type="number"
                placeholder="0.00"
                height="48px"
                fontSize="16px"
                min={1}
              />

              {/* Quick Amount Chips */}
              <HStack gap="2" flexWrap="wrap">
                {presets.map((preset) => {
                  const active = String(values.amount) === preset;
                  return (
                    <Flex
                      key={preset}
                      role="button"
                      tabIndex={0}
                      px="3"
                      py="1.5"
                      rounded="full"
                      fontSize="12px"
                      fontWeight="700"
                      cursor="pointer"
                      bg={
                        active
                          ? primaryColor
                          : isDark
                          ? "#22252D"
                          : "#F3F4F8"
                      }
                      color={active ? "white" : headerTextColor}
                      _hover={{
                        bg: active
                          ? primaryColor
                          : isDark
                          ? "#2B2F3A"
                          : "#E5E7EB",
                      }}
                      transition="all 0.15s ease"
                      onClick={() => {
                        setFieldValue("amount", preset);
                        setAmount(preset);
                      }}
                    >
                      {formatNumber(Number(preset), symbol)}
                    </Flex>
                  );
                })}
              </HStack>

              <CustomButton
                type="submit"
                text="Fund Wallet"
                width="full"
                height="48px"
                borderRadius="full"
                backgroundColor="#5465E0"
                isLoading={fundMutation.isLoading}
                isDisabled={fundMutation.isLoading || !values.amount}
              />
            </VStack>
          </Form>
        )}
      </Formik>

      <Fundpaystack
        message={message}
        fund={true}
        config={config}
        setConfig={setConfig}
      />

      <ModalLayout open={open} close={setOpen} title="Fund Wallet">
        <StripePopup
          fund={true}
          stripePromise={stripePromise}
          clientSecret={clientSecret}
          configData={configData}
        />
      </ModalLayout>
    </Box>
  );
}
