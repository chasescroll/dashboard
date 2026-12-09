"use client";

import React from "react";
import { Box, Flex, Text, VStack } from "@chakra-ui/react";
import { CustomSwitch } from "@/components/custom";
import { useColorMode } from "@/components/ui/color-mode";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bug,
  CalendarDays,
  ChevronRight,
  CreditCard,
  Eye,
  FileText,
  KeyRound,
  Moon,
  Shield,
  Sparkles,
  Trash2,
  User,
  UserCog,
  UserX,
} from "lucide-react";
import DeleteAccountModal from "@/features/modals/components/DeleteAccountModal";
import ReportEnhancement from "@/features/modals/components/Settings/ReportEnhancement";
import ReportBug from "@/features/modals/components/Settings/SettingsReport";
import { useDetails } from "@/store/useUserDetails";
import useCustomTheme from "@/hooks/useTheme";

interface SettingRowItem {
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number }>;
  onClick?: () => void;
  danger?: boolean;
  rightSlot?: React.ReactNode;
}

export default function Settings() {
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [showReportBug, setShowReportBug] = React.useState(false);
  const [showEnhancement, setShowEnhancement] = React.useState(false);

  const router = useRouter();
  const { userId } = useDetails((state) => state);
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode, toggleColorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const hoverBg = isDark ? "rgba(255,255,255,0.04)" : "#F8F9FC";
  const iconBg = isDark ? "rgba(93,112,249,0.16)" : "#EEF0FF";

  const sections: Array<{ title: string; items: SettingRowItem[] }> = [
    {
      title: "Account & Profile",
      items: [
        {
          label: "Edit Profile",
          description: "Update your name, username, bio, and profile photo",
          icon: User,
          onClick: () => router.push("/dashboard/settings/info/profile"),
        },
        {
          label: "Personal Information",
          description: "Manage your email, phone number, gender, and birthday",
          icon: UserCog,
          onClick: () => router.push("/dashboard/settings/info/personalinfo"),
        },
        {
          label: "Account Visibility",
          description: "Control whether your profile is public or private",
          icon: Eye,
          onClick: () => router.push("/dashboard/settings/info/visibility"),
        },
        {
          label: "Change Password",
          description: "Update your account password to stay secure",
          icon: KeyRound,
          onClick: () => router.push("/dashboard/settings/info/change-password"),
        },
        {
          label: "Dark Mode",
          description: "Switch between light and dark appearance",
          icon: Moon,
          rightSlot: (
            <CustomSwitch
              checked={isDark}
              onChange={() => toggleColorMode()}
            />
          ),
        },
      ],
    },
    {
      title: "Events & Payments",
      items: [
        {
          label: "Event Dashboard",
          description: "View analytics, donations, and refunds for your events",
          icon: CalendarDays,
          onClick: () => router.push("/dashboard/settings/event-dashboard"),
        },
        {
          label: "Payment & Wallet",
          description: "Manage wallet balance, payouts, and transactions",
          icon: CreditCard,
          onClick: () => router.push("/dashboard/settings/payment"),
        },
      ],
    },
    {
      title: "Privacy & Support",
      items: [
        {
          label: "Blocked Users",
          description: "View and unblock accounts you have blocked",
          icon: UserX,
          onClick: () => router.push("/dashboard/settings/blocked-users"),
        },
        {
          label: "Report a Bug",
          description: "Let us know if something isn't working properly",
          icon: Bug,
          onClick: () => setShowReportBug(true),
        },
        {
          label: "Request an Enhancement",
          description: "Suggest a feature or improvement for Chasescroll",
          icon: Sparkles,
          onClick: () => setShowEnhancement(true),
        },
        {
          label: "Terms and Conditions",
          description: "Read our terms of service",
          icon: FileText,
          onClick: () => router.push("/home/terms"),
        },
        {
          label: "Privacy Policy",
          description: "Learn how we protect your data",
          icon: Shield,
          onClick: () => router.push("/home/privacy"),
        },
      ],
    },
    {
      title: "Danger Zone",
      items: [
        {
          label: "Delete Account",
          description: "Permanently delete your account and all associated data",
          icon: Trash2,
          danger: true,
          onClick: () => setShowDeleteModal(true),
        },
      ],
    },
  ];

  return (
    <Box
      w="full"
      h="full"
      overflowY="auto"
      px={{ base: "4", md: "6" }}
      py={{ base: "5", md: "7" }}
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      {/* MODALS */}
      <DeleteAccountModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
      />
      <ReportBug
        isOpen={showReportBug}
        onClose={() => setShowReportBug(false)}
        REPORT_TYPE="REPORT_BUG"
        typeID={userId}
      />
      <ReportEnhancement
        isOpen={showEnhancement}
        onClose={() => setShowEnhancement(false)}
        REPORT_TYPE="REPORT_ENHANCEMENT"
        typeID={userId}
      />

      <VStack w="full" maxW="760px" mx="auto" gap="6" alignItems="stretch" pb="12">
        {/* Header */}
        <Flex alignItems="center" gap="3.5">
          <Flex
            as="button"
            w="40px"
            h="40px"
            rounded="full"
            bg={cardBg}
            borderWidth="1px"
            borderColor={borderColor}
            color={headerTextColor}
            alignItems="center"
            justifyContent="center"
            cursor="pointer"
            _hover={{ borderColor: primaryColor, color: primaryColor }}
            transition="all 0.15s ease"
            onClick={() => router.push(`/dashboard/profile/${userId}`)}
            title="Back to profile"
          >
            <ArrowLeft size={18} />
          </Flex>
          <Box>
            <Text fontSize="22px" fontWeight="800" color={headerTextColor} lineHeight="1.2">
              Settings
            </Text>
            <Text fontSize="13.5px" color={bodyTextColor}>
              Manage your account, preferences, events, and support.
            </Text>
          </Box>
        </Flex>

        {/* Grouped Setting Sections */}
        {sections.map((section) => (
          <VStack key={section.title} alignItems="stretch" gap="2.5">
            <Text
              fontSize="12px"
              fontWeight="700"
              textTransform="uppercase"
              letterSpacing="0.06em"
              color={section.title === "Danger Zone" ? "#EF4444" : bodyTextColor}
              px="1"
            >
              {section.title}
            </Text>

            <Box
              w="full"
              bg={cardBg}
              rounded="18px"
              borderWidth="1px"
              borderColor={
                section.title === "Danger Zone"
                  ? isDark
                    ? "rgba(239, 68, 68, 0.28)"
                    : "#FECACA"
                  : borderColor
              }
              overflow="hidden"
              boxShadow={
                isDark
                  ? "0 4px 16px rgba(0, 0, 0, 0.22)"
                  : "0 2px 12px rgba(15, 23, 42, 0.04)"
              }
            >
              {section.items.map((item, idx) => {
                const Icon = item.icon;
                const isLast = idx === section.items.length - 1;
                return (
                  <Flex
                    key={item.label}
                    as={item.onClick ? "button" : "div"}
                    w="full"
                    px={{ base: "4", md: "5" }}
                    py="3.5"
                    alignItems="center"
                    justifyContent="space-between"
                    gap="3.5"
                    textAlign="left"
                    cursor={item.onClick ? "pointer" : "default"}
                    borderBottomWidth={isLast ? "0px" : "1px"}
                    borderBottomColor={borderColor}
                    _hover={
                      item.onClick
                        ? {
                            bg: item.danger
                              ? isDark
                                ? "rgba(239,68,68,0.1)"
                                : "#FEF2F2"
                              : hoverBg,
                          }
                        : undefined
                    }
                    transition="background 0.15s ease"
                    onClick={item.onClick}
                  >
                    <Flex alignItems="center" gap="3.5" minW={0} flex="1">
                      <Flex
                        w="38px"
                        h="38px"
                        rounded="12px"
                        flexShrink={0}
                        alignItems="center"
                        justifyContent="center"
                        bg={
                          item.danger
                            ? isDark
                              ? "rgba(239, 68, 68, 0.16)"
                              : "#FEF2F2"
                            : iconBg
                        }
                        color={item.danger ? "#EF4444" : primaryColor}
                      >
                        <Icon size={18} />
                      </Flex>

                      <Box minW={0} flex="1">
                        <Text
                          fontSize="14.5px"
                          fontWeight="700"
                          color={item.danger ? "#EF4444" : headerTextColor}
                          lineHeight="1.3"
                        >
                          {item.label}
                        </Text>
                        <Text
                          fontSize="12.5px"
                          color={bodyTextColor}
                          lineClamp={1}
                          mt="0.5"
                        >
                          {item.description}
                        </Text>
                      </Box>
                    </Flex>

                    {item.rightSlot ? (
                      <Box flexShrink={0}>{item.rightSlot}</Box>
                    ) : (
                      <Box
                        color={item.danger ? "#EF4444" : bodyTextColor}
                        opacity={0.7}
                        flexShrink={0}
                      >
                        <ChevronRight size={18} />
                      </Box>
                    )}
                  </Flex>
                );
              })}
            </Box>
          </VStack>
        ))}
      </VStack>
    </Box>
  );
}
