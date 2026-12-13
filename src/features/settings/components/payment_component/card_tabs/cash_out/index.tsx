"use client";

import React, { useEffect, useState } from "react";
import { Box, Flex, HStack, Text, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import CashoutBtn from "@/features/settings/components/payment_component/card_tabs/cash_out/cashout_btn";
import useSettingsStore from "@/store/useSettingsState";
import { CustomButton, CustomInput } from "@/components/custom";
import { formatNumber } from "@/utils/numberFormat";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";

interface Props {
  currency: string;
}

const validationSchema = Yup.object({
  amount: Yup.number()
    .typeError("Please enter a valid amount")
    .moreThan(100, "Minimum cash out amount is 101")
    .required("Please enter an amount"),
});

export default function CashOut({ currency }: Props) {
  const {
    bodyTextColor,
    headerTextColor,
    secondaryBackgroundColor,
    primaryColor,
    borderColor,
  } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const { amount, setAmount } = useSettingsStore((state) => state);
  const [showSummary, setShowSummary] = useState(false);

  const symbol = currency === "USD" ? "$" : "₦";
  const presets = currency === "USD" ? ["200", "500", "1000"] : ["1000", "5000", "10000", "25000"];

  const numericAmount = Number(amount) || 0;
  const serviceFee = numericAmount * 0.03;
  const netAmount = Math.max(0, numericAmount - serviceFee);

  useEffect(() => {
    if (showSummary && numericAmount <= 0) {
      setShowSummary(false);
    }
  }, [showSummary, numericAmount]);

  return (
    <Box
      w="full"
      px={{ base: "5", md: "6" }}
      pt="6"
      pb="8"
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      {!showSummary || numericAmount <= 0 ? (
        <Formik
          enableReinitialize
          initialValues={{ amount: amount || "" }}
          validationSchema={validationSchema}
          onSubmit={(values) => {
            setAmount(String(values.amount));
            setShowSummary(true);
          }}
        >
          {({ values, setFieldValue, handleSubmit }) => (
            <Form onSubmit={handleSubmit}>
              <VStack w="full" gap="5" alignItems="stretch">
                <Box>
                  <Text fontSize="16px" fontWeight="700" color={headerTextColor}>
                    Cash Out Funds
                  </Text>
                  <Text fontSize="13px" color={bodyTextColor} mt="0.5">
                    Withdraw funds directly from your wallet to your bank account.
                  </Text>
                </Box>

                <CustomInput
                  name="amount"
                  label={`Amount (${symbol}) *`}
                  type="number"
                  placeholder={currency === "USD" ? "0.00" : "0.00"}
                  height="48px"
                  fontSize="16px"
                  min={101}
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
                  text="Continue to Cash Out"
                  width="full"
                  height="48px"
                  borderRadius="full"
                  backgroundColor="#5465E0"
                  isDisabled={!values.amount || Number(values.amount) <= 100}
                />
              </VStack>
            </Form>
          )}
        </Formik>
      ) : (
        <VStack w="full" gap="5" alignItems="stretch">
          <Box>
            <Text fontSize="16px" fontWeight="700" color={headerTextColor}>
              Cash Out Summary
            </Text>
            <Text fontSize="13px" color={bodyTextColor} mt="0.5">
              Review the breakdown before selecting your recipient bank.
            </Text>
          </Box>

          <VStack
            w="full"
            p="4"
            rounded="16px"
            bg={isDark ? "#1C1F26" : "#F8F9FC"}
            borderWidth="1px"
            borderColor={borderColor}
            gap="3"
            alignItems="stretch"
          >
            <Flex justifyContent="space-between" alignItems="center">
              <Text fontSize="13.5px" color={bodyTextColor}>
                Total Amount
              </Text>
              <Text fontSize="14.5px" fontWeight="600" color={headerTextColor}>
                {formatNumber(numericAmount, symbol)}
              </Text>
            </Flex>

            <Flex justifyContent="space-between" alignItems="center">
              <Text fontSize="13.5px" color={bodyTextColor}>
                Service Fee (3%)
              </Text>
              <Text fontSize="14.5px" fontWeight="600" color="#EF4444">
                - {formatNumber(serviceFee, symbol)}
              </Text>
            </Flex>

            <Box h="1px" bg={borderColor} w="full" />

            <Flex justifyContent="space-between" alignItems="center">
              <Text fontSize="14px" fontWeight="700" color={headerTextColor}>
                You&apos;ll Receive
              </Text>
              <Text fontSize="18px" fontWeight="800" color={primaryColor}>
                {formatNumber(netAmount, symbol)}
              </Text>
            </Flex>
          </VStack>

          <VStack gap="3" w="full">
            <CashoutBtn setShow={setShowSummary} currency={currency} amount={amount} />
            <CustomButton
              color={headerTextColor}
              borderRadius="full"
              height="46px"
              width="full"
              backgroundColor={secondaryBackgroundColor}
              borderWidth="1px"
              borderColor={borderColor}
              onClick={() => setShowSummary(false)}
              text="Back"
            />
          </VStack>
        </VStack>
      )}
    </Box>
  );
}
