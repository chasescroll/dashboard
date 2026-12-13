"use client";

import React, { useMemo, useState } from "react";
import { Box, Flex, Input, Spinner, Text, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { Building2, Check, CheckCircle2, ChevronDown, Search, X } from "lucide-react";
import { useMutation, useQuery } from "@/lib/queryCompat";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import httpService from "@/lib/httpService";
import { CustomButton, CustomInput } from "@/components/custom";
import ModalLayout from "@/components/shared/modalLayout";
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

interface BankOption {
  code: string;
  name: string;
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
  const {
    mainBackgroundColor,
    headerTextColor,
    bodyTextColor,
    primaryColor,
    borderColor,
  } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const [transferRecipient, setTransferRecipient] = useState("");
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState("");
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

  const bankOptions: BankOption[] = useMemo(() => {
    const raw: any[] = bankRes?.data?.data || [];
    const seen = new Set<string>();
    const list: BankOption[] = [];
    for (const b of raw) {
      if (!b?.code || !b?.name) continue;
      const code = String(b.code);
      if (seen.has(code)) continue;
      seen.add(code);
      list.push({ code, name: String(b.name) });
    }
    return list;
  }, [bankRes]);

  const filteredBanks = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    if (!q) return bankOptions;
    return bankOptions.filter((b) => b.name.toLowerCase().includes(q));
  }, [bankOptions, bankSearch]);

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
        {({ values, errors, touched, setFieldValue, handleSubmit }) => {
          const selectedBank = bankOptions.find((b) => b.code === values.bankCode);
          const bankError = touched.bankCode && errors.bankCode ? errors.bankCode : "";

          return (
            <Form onSubmit={handleSubmit}>
              <VStack w="full" gap="4" alignItems="stretch" mt="4">
                <Text fontSize="14px" fontWeight="700" color={headerTextColor}>
                  Or add a new bank account
                </Text>

                {/* Bank Picker Trigger */}
                <Flex w="full" flexDir="column" gap="1.5">
                  <Text fontSize="13px" fontWeight="600" color={headerTextColor}>
                    Bank Name
                    <span style={{ color: "#EF4444", marginLeft: "2px" }}>*</span>
                  </Text>

                  <Flex
                    role="button"
                    tabIndex={0}
                    w="full"
                    h="46px"
                    px="3.5"
                    rounded="14px"
                    bg={mainBackgroundColor}
                    borderWidth="1px"
                    borderColor={bankError ? "red.500" : borderColor}
                    alignItems="center"
                    justifyContent="space-between"
                    gap="2.5"
                    cursor={loadingBanks ? "not-allowed" : "pointer"}
                    _hover={{ borderColor: primaryColor }}
                    transition="border-color 0.15s ease"
                    onClick={() => {
                      if (!loadingBanks) {
                        setBankSearch("");
                        setBankModalOpen(true);
                      }
                    }}
                  >
                    <Flex alignItems="center" gap="2.5" minW={0} flex="1">
                      <Box color={selectedBank ? primaryColor : bodyTextColor} flexShrink={0}>
                        <Building2 size={16} />
                      </Box>
                      <Text
                        fontSize="13.5px"
                        fontWeight={selectedBank ? "600" : "500"}
                        color={selectedBank ? headerTextColor : "gray.400"}
                        lineClamp={1}
                      >
                        {loadingBanks
                          ? "Loading banks..."
                          : selectedBank?.name || "Select Bank"}
                      </Text>
                    </Flex>
                    <Box color={bodyTextColor} flexShrink={0}>
                      {loadingBanks ? <Spinner size="xs" /> : <ChevronDown size={16} />}
                    </Box>
                  </Flex>

                  {bankError && (
                    <Text fontSize="12px" color="red.500" fontWeight="500" ml="1">
                      {bankError}
                    </Text>
                  )}
                </Flex>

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

              {/* Searchable Bank Picker Modal (Full Screen on Mobile) */}
              <ModalLayout
                open={bankModalOpen}
                close={setBankModalOpen}
                title="Select Bank"
                size={["full", "full", "md"]}
              >
                <Flex
                  w="full"
                  h={{ base: "calc(100dvh - 84px)", md: "480px" }}
                  flexDir="column"
                  overflow="hidden"
                  fontFamily="var(--font-raleway), Raleway, sans-serif"
                >
                  {/* Sticky Search Input */}
                  <Box
                    w="full"
                    px="5"
                    pt="2"
                    pb="3.5"
                    borderBottomWidth="1px"
                    borderBottomColor={borderColor}
                    flexShrink={0}
                  >
                    <Flex
                      w="full"
                      h="44px"
                      bg={isDark ? "#22252D" : "#F3F4F8"}
                      rounded="full"
                      px="3.5"
                      alignItems="center"
                      gap="2.5"
                      borderWidth="1px"
                      borderColor="transparent"
                      _focusWithin={{
                        borderColor: primaryColor,
                        bg: isDark ? "#181A20" : "#FFFFFF",
                      }}
                      transition="all 0.15s ease"
                    >
                      <Box color={bodyTextColor} flexShrink={0} display="flex">
                        <Search size={16} />
                      </Box>
                      <Input
                        value={bankSearch}
                        onChange={(e) => setBankSearch(e.target.value)}
                        placeholder="Search bank name..."
                        w="full"
                        h="full"
                        bg="transparent"
                        borderWidth="0px"
                        outline="none"
                        p="0"
                        fontSize="14px"
                        color={headerTextColor}
                        _placeholder={{ color: bodyTextColor, opacity: 0.75 }}
                        autoFocus
                      />
                      {bankSearch && (
                        <Flex
                          role="button"
                          tabIndex={0}
                          onClick={() => setBankSearch("")}
                          w="22px"
                          h="22px"
                          rounded="full"
                          bg={isDark ? "whiteAlpha.200" : "blackAlpha.100"}
                          color={headerTextColor}
                          alignItems="center"
                          justifyContent="center"
                          cursor="pointer"
                          flexShrink={0}
                        >
                          <X size={13} />
                        </Flex>
                      )}
                    </Flex>
                  </Box>

                  {/* Scrollable Bank List */}
                  <Box flex="1" w="full" overflowY="auto" px="3" py="2">
                    {filteredBanks.length === 0 ? (
                      <Flex
                        w="full"
                        h="full"
                        minH="200px"
                        flexDir="column"
                        alignItems="center"
                        justifyContent="center"
                        textAlign="center"
                        px="4"
                        gap="2"
                      >
                        <Text fontSize="15px" fontWeight="700" color={headerTextColor}>
                          No banks found
                        </Text>
                        <Text fontSize="13px" color={bodyTextColor}>
                          No bank matched &ldquo;{bankSearch}&rdquo;. Try another search.
                        </Text>
                      </Flex>
                    ) : (
                      <VStack w="full" gap="1" alignItems="stretch" pb="4">
                        {filteredBanks.map((bank) => {
                          const isSelected = bank.code === values.bankCode;
                          return (
                            <Flex
                              key={bank.code}
                              role="button"
                              tabIndex={0}
                              w="full"
                              px="3.5"
                              py="3"
                              rounded="12px"
                              alignItems="center"
                              justifyContent="space-between"
                              gap="3"
                              cursor="pointer"
                              bg={
                                isSelected
                                  ? isDark
                                    ? "rgba(93,112,249,0.18)"
                                    : "#EEF0FF"
                                  : "transparent"
                              }
                              _hover={{
                                bg: isSelected
                                  ? isDark
                                    ? "rgba(93,112,249,0.22)"
                                    : "#EEF0FF"
                                  : isDark
                                  ? "rgba(255,255,255,0.05)"
                                  : "#F6F7FB",
                              }}
                              transition="background 0.15s ease"
                              onClick={() => {
                                setFieldValue("bankCode", bank.code);
                                setTransferRecipient("");
                                setAccountName("");
                                setBankModalOpen(false);
                                verifyBank(bank.code, values.accountNumber);
                              }}
                            >
                              <Flex alignItems="center" gap="3" minW={0} flex="1">
                                <Flex
                                  w="34px"
                                  h="34px"
                                  rounded="10px"
                                  flexShrink={0}
                                  alignItems="center"
                                  justifyContent="center"
                                  bg={
                                    isSelected
                                      ? primaryColor
                                      : isDark
                                      ? "#22252D"
                                      : "#F3F4F8"
                                  }
                                  color={isSelected ? "white" : primaryColor}
                                >
                                  <Building2 size={16} />
                                </Flex>
                                <Text
                                  fontSize="14px"
                                  fontWeight={isSelected ? "700" : "600"}
                                  color={isSelected ? primaryColor : headerTextColor}
                                  lineClamp={1}
                                >
                                  {bank.name}
                                </Text>
                              </Flex>

                              {isSelected && (
                                <Box color={primaryColor} flexShrink={0}>
                                  <Check size={18} />
                                </Box>
                              )}
                            </Flex>
                          );
                        })}
                      </VStack>
                    )}
                  </Box>
                </Flex>
              </ModalLayout>
            </Form>
          );
        }}
      </Formik>
    </Box>
  );
}
