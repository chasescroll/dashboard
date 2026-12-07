"use client";
import { Box,CloseButton,Dialog,Flex,Portal,Text } from "@chakra-ui/react";
import React,{ useState } from "react";
import { useColorMode } from "@/components/ui/color-mode";
import useRootModalStore,{
type ModalSize,
useModal,
} from "@/store/useRootModalStore";

export interface ModalLayoutProps {
  children?: React.ReactNode;
  button?: React.ReactNode;
  footer?: React.ReactNode;
  trigger?: boolean;
  open?: boolean;
  title?: React.ReactNode;
  placement?: "top" | "center" | "bottom";
  closeBtn?: boolean;
  closeIcon?: boolean;
  width?: string;
  maxW?: string;
  close?: (open?: any) => void;
  size?: ModalSize | string | string[];
  variant?: "modal" | "drawer";
  bg?: string;
  rounded?: string;
  titlecolor?: string;
  scrollBehavior?: "outside" | "inside";
  titleAlign?: "left" | "center" | "right";
  onOverLay?: boolean;
}

export const RootModalItem = React.memo(function RootModalItem({
  id,
  index,
}: {
  id: string;
  index: number;
}) {
  const modal = useRootModalStore((state) => state.modals[id]);
  const removeModal = useRootModalStore((state) => state.removeModal);
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  if (!modal || !modal.open) return null;

  const baseZIndex = 5000 + index * 10;
  const isDrawer = modal.variant === "drawer";

  const resolveDesktopMaxW = () => {
    if (modal.maxW) return modal.maxW;
    if (isDrawer) return "460px";
    const sizeKey = Array.isArray(modal.size)
      ? modal.size[modal.size.length - 1]
      : modal.size || "md";
    switch (sizeKey) {
      case "xs":
        return "360px";
      case "sm":
        return "420px";
      case "lg":
        return "680px";
      case "xl":
        return "840px";
      case "cover":
      case "full":
        return "92vw";
      default:
        return "520px";
    }
  };

  const desktopMaxW = resolveDesktopMaxW();

  return (
    <Dialog.Root
      placement={modal.placement ?? "center"}
      size={modal.size ?? "md"}
      open={modal.open}
      onOpenChange={(details) => {
        if (!details.open) {
          if (modal.close) {
            modal.close(false);
          } else {
            removeModal(id);
          }
        }
      }}
    >
      <Dialog.Backdrop zIndex={baseZIndex} />
      <Dialog.Positioner
        zIndex={baseZIndex + 1}
        p={isDrawer ? "0" : ["0", "0", "4"]}
        alignItems={
          isDrawer
            ? ["flex-end", "flex-end", "stretch"]
            : ["flex-end", "flex-end", "center"]
        }
        justifyContent={isDrawer ? ["center", "center", "flex-end"] : "center"}
        overflow="hidden"
      >
        <Dialog.Content
          display="flex"
          flexDir="column"
          w={[
            "full",
            "full",
            isDrawer ? modal.width || "460px" : modal.width || "full",
          ]}
          maxW={["100%", "100%", desktopMaxW]}
          h={isDrawer ? ["auto", "auto", "100dvh"] : "auto"}
          m={isDrawer ? "0" : ["0", "0", "auto"]}
          roundedTop={isDrawer ? ["24px", "24px", "0px"] : "24px"}
          roundedBottom={isDrawer ? "0px" : ["0px", "0px", "24px"]}
          roundedLeft={isDrawer ? ["24px", "24px", "24px"] : undefined}
          overflow="hidden"
          maxH={
            isDrawer
              ? ["90dvh", "90dvh", "100dvh"]
              : ["90dvh", "90dvh", "90vh"]
          }
          minH={["fit-content", "fit-content", "fit-content"]}
          pb={[
            "env(safe-area-inset-bottom)",
            "env(safe-area-inset-bottom)",
            "0px",
          ]}
        >
          {/* Mobile Bottom Sheet Handle */}
          <Box
            display={["block", "block", "none"]}
            w="40px"
            h="4px"
            rounded="full"
            bgColor="gray.300"
            mx="auto"
            mt="2.5"
            mb="1"
            flexShrink={0}
          />
          {(modal.title || modal.closeBtn) && (
            <Dialog.Header
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              gap="3"
              px="5"
              pt={["4", "4", "5"]}
              pb="4"
              borderBottomWidth="1px"
              borderBottomColor={isDark ? "rgba(255, 255, 255, 0.08)" : "#EDF0F5"}
              bg={isDark ? "rgba(255, 255, 255, 0.02)" : "#FAFBFD"}
              flexShrink={0}
            >
              <Dialog.Title flex="1" minW={0}>
                <Text
                  fontSize="17px"
                  fontWeight="700"
                  letterSpacing="-0.01em"
                  lineHeight="1.3"
                  color={isDark ? "#F9FAFB" : "#111827"}
                  fontFamily="var(--font-raleway), Raleway, sans-serif"
                  truncate
                >
                  {modal.title}
                </Text>
              </Dialog.Title>
              {modal.closeBtn !== false && (
                <Dialog.CloseTrigger position="static" zIndex="30" asChild>
                  <CloseButton
                    size="sm"
                    rounded="full"
                    color={isDark ? "gray.300" : "gray.600"}
                    _hover={{
                      bg: isDark ? "rgba(255, 255, 255, 0.08)" : "#EEF0F6",
                    }}
                  />
                </Dialog.CloseTrigger>
              )}
            </Dialog.Header>
          )}
          <Dialog.Body
            flex={isDrawer ? "1" : undefined}
            overflowY={isDrawer ? "auto" : "auto"}
            p="0"
            pt={modal.title || modal.closeBtn ? "3" : "0"}
          >
            <Flex
              w="full"
              h={isDrawer ? "full" : undefined}
              overflowY="hidden"
              flexDir="column"
            >
              {modal.children}
            </Flex>
          </Dialog.Body>
          {modal.footer && <Dialog.Footer>{modal.footer}</Dialog.Footer>}
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
});

export function RootModalHost() {
  const modalOrder = useRootModalStore((state) => state.modalOrder);

  if (modalOrder.length === 0) return null;

  return (
    <Portal>
      {modalOrder.map((id, index) => (
        <RootModalItem key={id} id={id} index={index} />
      ))}
    </Portal>
  );
}

function SyncedModal({
  children,
  button,
  footer,
  trigger,
  open,
  title,
  close,
  closeBtn,
  closeIcon,
  width,
  maxW,
  placement = "center",
  size,
  variant = "modal",
}: ModalLayoutProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = Boolean(trigger) || open !== undefined;
  const isOpen = isControlled ? Boolean(open) : internalOpen;

  const validSizes = new Set(["xs", "sm", "md", "lg", "xl", "cover", "full"]);
  const rawSize = Array.isArray(size) ? size[size.length - 1] : size;
  const extraMaxWMap: Record<string, string> = {
    "2xl": "900px",
    "3xl": "960px",
    "4xl": "1040px",
    "5xl": "1140px",
  };
  const resolvedSize: ModalSize | undefined =
    rawSize && validSizes.has(rawSize) ? (rawSize as ModalSize) : rawSize ? "xl" : undefined;
  const resolvedMaxW = maxW ?? (rawSize ? extraMaxWMap[rawSize] : undefined);

  const handleClose = () => {
    if (isControlled) {
      close?.(false);
    } else {
      setInternalOpen(false);
      close?.(false);
    }
  };

  useModal({
    open: isOpen,
    children,
    footer,
    title,
    placement,
    closeBtn: closeBtn ?? closeIcon,
    width,
    maxW: resolvedMaxW,
    size: resolvedSize,
    variant,
    close: handleClose,
  });

  if (!isControlled && button) {
    return (
      <Box
        display="inline-flex"
        w="fit-content"
        onClick={() => setInternalOpen(true)}
      >
        {button}
      </Box>
    );
  }

  return null;
}

export default function ModalLayout(props: ModalLayoutProps) {
  if (
    props.children === undefined &&
    props.open === undefined &&
    props.button === undefined
  ) {
    return <RootModalHost />;
  }

  return <SyncedModal {...props} />;
}
