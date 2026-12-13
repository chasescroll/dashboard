"use client";

import React, { useMemo } from "react";
import { Box, Flex, Spinner, Text, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { CheckCircle2 } from "lucide-react";
import { useMutation, useQuery } from "@/lib/queryCompat";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import httpService from "@/lib/httpService";
import { CustomButton, CustomInput, CustomSelect } from "@/components/custom";
import AccountList from "@/features/settings/components/payment_component/card_tabs/cash_out/modals/add_bank_info/account_list";
import useCustomTheme from "@/hooks/useTheme";

interface Props {
  close: any;
  setAccountName: any;
  accountName: string;
  withdraw: any;
  transferRecipient: string;
  setTransferRecipient: any;
  loading?: boolean;
}

const validationSchema = Yup.object({
  bankCode: Yup.string().required("Please select a bank"),
  accountNumber: Yup.string()
    .matches(/^\d{10}$/, "Account number must be 10 digits")
    .required("Account number is required"),
});

export default function AddBankInfo({
  setAccountName,
  accountName,
  withdraw,
  loading,
}: Props) {
  const { mainBackgroundColor, headerTextColor, bodyTextColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const [transferRecipient, setTransferRecipient] = React.useState("");
  const toast = useToast();

  const { data: bankRes, isLoading: loadingBanks } = useQuery(
    ["get-bank-list"],
    () => axios.get("https://api.paystack.co/bank"),
    {
      onError: (error: any) => {
        toast({
          status: "error",
          title: error?.response?.data || "Could not load bank list",
        });
      },
    }
  );

  const banks: any[] = bankRes?.data?.data || [];

  const payStackMutation = useMutation({
    mutationFn: (payload: any) =>
      httpService.post("/payments/account/onboardPaystack", payload),
    onSuccess: (res: any) => {
      toast({
        title: "Account verified",
        description: "Bank details verified successfully.",
        status: "success",
        isClosable: true,
        duration: 4000,
        position: "top-right",
      });
      setTransferRecipient(res?.data?.transferRecipient || "");
      setAccountName(res?.data?.accountName || "");
    },
    onError: () => {
      setTransferRecipient("");
      setAccountName("");
      toast({
        title: "Error",
        description: "Invalid bank details. Please check and try again.",
        status: "error",
        isClosable: true,
        duration: 4000,
        position: "top-right",
      });
    },
  });

  const bankOptions = useMemo(
    () =>
      (banks || [])
        .filter((b: any) => b?.code && b?.name)
        .map((b: any) => ({ value: String(b.code), label: String(b.name) })),
    [banks]
  );

  const verifyBank = (bankCode: string, accountNumber: string) => {
    if (bankCode && accountNumber.length === 10) {
      payStackMutation.mutate({
        account_number: accountNumber,
        bank_code: bankCode,
      });
    }
  };

  return (
    <Box
      w="full"
      px="5"
      pb="6"
      pt="2"
      bg={mainBackgroundColor}
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <AccountList withdraw={withdraw} loading={loading} />

      <Formik
        initialValues={{ bankCode: "", accountNumber: "" }}
        validationSchema={validationSchema}
        onSubmit={() => {
          if (transferRecipient) {
            withdraw(transferRecipient);
          }
        }}
      >
        {({ values, setFieldValue, handleSubmit }) => (
          <Form onSubmit={handleSubmit}>
            <VStack w="full" gap="4" alignItems="stretch" mt="4">
              <Text fontSize="14px" fontWeight="700" color={headerTextColor}>
                Or add a new bank account
              </Text>

              <CustomSelect
                native
                label="Bank Name *"
                placeholder={loadingBanks ? "Loading banks..." : "Select Bank"}
                disabled={loadingBanks}
                options={bankOptions}
                value={values.bankCode}
                onChange={(code) => {
                  setFieldValue("bankCode", code);
                  setTransferRecipient("");
                  setAccountName("");
                  verifyBank(code, values.accountNumber);
                }}
              />

              <CustomInput
                label="Account Number *"
                placeholder="0000000000"
                value={values.accountNumber}
                onValueChange={(val) => {
                  const digits = val.replace(/\D/g, "").slice(0, 10);
                  setFieldValue("accountNumber", digits);
                  setTransferRecipient("");
                  setAccountName("");
                  if (digits.length === 10 && values.bankCode) {
                    verifyBank(values.bankCode, digits);
                  }
                }}
              />

              {payStackMutation.isLoading && (
                <Flex alignItems="center" gap="2" px="1">
                  <Spinner size="xs" color="#5D70F9" />
                  <Text fontSize="12.5px" color={bodyTextColor}>
                    Verifying bank account...
                  </Text>
                </Flex>
              )}

              {accountName && !payStackMutation.isLoading && (
                <Flex
                  alignItems="center"
                  gap="2"
                  px="3.5"
                  py="2.5"
                  rounded="12px"
                  bg={isDark ? "rgba(34, 197, 94, 0.14)" : "#DCFCE7"}
                  color={isDark ? "#4ADE80" : "#15803D"}
                >
                  <CheckCircle2 size={16} />
                  <Text fontSize="13px" fontWeight="700">
                    {accountName}
                  </Text>
                </Flex>
              )}

              <CustomButton
                type="submit"
                text="Transfer"
                width="full"
                height="46px"
                borderRadius="full"
                isLoading={loading}
                isDisabled={loading || !transferRecipient}
              />
            </VStack>
          </Form>
        )}
      </Formik>
    </Box>
  );
}
