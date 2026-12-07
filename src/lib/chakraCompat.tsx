"use client";

import React,{ useEffect,useRef } from "react";
import {
Box,
Flex,
IconButton,
Image as ChakraImage,
Separator,
Text,
type BoxProps,
type FlexProps,
} from "@chakra-ui/react";
import { FiX } from "react-icons/fi";
import { useModal,type ModalSize } from "@/store/useRootModalStore";
import {
useColorMode as useUiColorMode,
useColorModeValue as useUiColorModeValue,
} from "@/components/ui/color-mode";
import { toaster } from "@/components/ui/toaster";

export const useColorMode = useUiColorMode;
export const useColorModeValue = useUiColorModeValue;

export interface LegacyToastOptions {
  title?: React.ReactNode;
  description?: React.ReactNode;
  status?: "info" | "warning" | "success" | "error" | "loading";
  duration?: number;
  isClosable?: boolean;
  position?: string;
}

export function useToast() {
  return (options: LegacyToastOptions) => {
    toaster.create({
      title: options.title,
      description: options.description,
      type: options.status ?? "info",
      duration: options.duration ?? 4000,
      closable: options.isClosable ?? true,
    });
  };
}

export function useDisclosure(props?: {
  defaultIsOpen?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
  onOpen?: () => void;
}) {
  const [internalOpen, setInternalOpen] = React.useState(
    Boolean(props?.defaultIsOpen)
  );
  const isOpen = props?.isOpen !== undefined ? props.isOpen : internalOpen;

  const onOpen = React.useCallback(() => {
    setInternalOpen(true);
    props?.onOpen?.();
  }, [props]);

  const onClose = React.useCallback(() => {
    setInternalOpen(false);
    props?.onClose?.();
  }, [props]);

  const onToggle = React.useCallback(() => {
    if (isOpen) onClose();
    else onOpen();
  }, [isOpen, onClose, onOpen]);

  return { isOpen, open: isOpen, onOpen, onClose, onToggle };
}

export const Divider = Separator;

export interface CompatSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  placeholder?: string;
  w?: any;
  width?: any;
  h?: any;
  height?: any;
  rounded?: any;
  borderRadius?: any;
  bg?: any;
  bgColor?: any;
  backgroundColor?: any;
  borderColor?: any;
  borderWidth?: any;
  color?: any;
  fontSize?: any;
  px?: any;
  py?: any;
  pl?: any;
  pr?: any;
  mt?: any;
  mb?: any;
  ml?: any;
  mr?: any;
  minW?: any;
  maxW?: any;
  minWidth?: any;
  maxWidth?: any;
  fontWeight?: any;
  textAlign?: any;
  variant?: any;
  iconColor?: any;
  size?: any;
  border?: any;
  outline?: any;
  outlineColor?: any;
  roundedLeft?: any;
  roundedRight?: any;
  borderRightWidth?: any;
  borderRightColor?: any;
  _focus?: any;
  _hover?: any;
  _placeholder?: any;
}

// Native styled Select compatible with Chakra v2 <Select> API
export const Select = React.forwardRef<HTMLSelectElement, CompatSelectProps>(
  function CompatSelect(
  {
    placeholder,
    children,
    w,
    width,
    h,
    height,
    rounded,
    borderRadius,
    bg,
    bgColor,
    backgroundColor,
    borderColor,
    borderWidth,
    color,
    fontSize,
    px,
    textAlign,
    style,
    ...rest
  },
  ref
) {
  return (
    <select
      ref={ref}
      style={{
        width: typeof (w ?? width) === "string" ? (w ?? width) === "full" ? "100%" : (w ?? width) : "100%",
        height: typeof (h ?? height) === "string" ? (h ?? height) : "40px",
        borderRadius: rounded === "full" ? "9999px" : (rounded ?? borderRadius ?? "8px"),
        backgroundColor: (bg ?? bgColor ?? backgroundColor ?? "transparent") as string,
        borderColor: (borderColor ?? "#D0D4EB") as string,
        borderWidth: (borderWidth ?? "1px") as string,
        borderStyle: "solid",
        color: color as string | undefined,
        fontSize: (fontSize ?? "14px") as string,
        paddingLeft: "12px",
        paddingRight: "12px",
        textAlign: textAlign as React.CSSProperties["textAlign"],
        outline: "none",
        ...style,
      }}
      {...rest}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {children}
    </select>
  );
});

// Switch compatible with Chakra v2 <Switch isChecked onChange />
export function Switch({
  isChecked,
  checked,
  onChange,
  disabled,
  isDisabled,
  ...rest
}: {
  isChecked?: boolean;
  checked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  isDisabled?: boolean;
  [key: string]: any;
}) {
  const active = Boolean(isChecked ?? checked);
  return (
    <label
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        cursor: disabled || isDisabled ? "not-allowed" : "pointer",
      }}
    >
      <input
        type="checkbox"
        checked={active}
        disabled={disabled || isDisabled}
        onChange={onChange}
        style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
        {...rest}
      />
      <span
        style={{
          width: "40px",
          height: "22px",
          borderRadius: "9999px",
          backgroundColor: active ? "#5D70F9" : "#CBD5E0",
          display: "inline-flex",
          alignItems: "center",
          padding: "2px",
          transition: "background-color 0.2s",
        }}
      >
        <span
          style={{
            width: "18px",
            height: "18px",
            borderRadius: "9999px",
            backgroundColor: "white",
            transform: active ? "translateX(18px)" : "translateX(0px)",
            transition: "transform 0.2s",
          }}
        />
      </span>
    </label>
  );
}

// Checkbox compatible with Chakra v2 <Checkbox isChecked onChange>label</Checkbox>
export function Checkbox({
  isChecked,
  checked,
  onChange,
  children,
  disabled,
  isDisabled,
  ...rest
}: {
  isChecked?: boolean;
  checked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  children?: React.ReactNode;
  disabled?: boolean;
  isDisabled?: boolean;
  [key: string]: any;
}) {
  return (
    <label
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        cursor: disabled || isDisabled ? "not-allowed" : "pointer",
      }}
    >
      <input
        type="checkbox"
        checked={isChecked ?? checked}
        disabled={disabled || isDisabled}
        onChange={onChange}
        style={{ accentColor: "#5D70F9", width: "16px", height: "16px" }}
        {...rest}
      />
      {children}
    </label>
  );
}

// InputGroup / InputLeftElement / InputRightElement
export function InputGroup({
  children,
  ...rest
}: FlexProps & { children?: React.ReactNode }) {
  return (
    <Flex pos="relative" w="full" alignItems="center" {...rest}>
      {children}
    </Flex>
  );
}

export function InputLeftAddon({
  children,
  ...rest
}: FlexProps & { children?: React.ReactNode }) {
  return (
    <Flex
      px="3"
      h="40px"
      alignItems="center"
      bg="gray.100"
      borderWidth="1px"
      borderRightWidth="0px"
      roundedLeft="md"
      {...rest}
    >
      {children}
    </Flex>
  );
}

export function InputLeftElement({
  children,
  ...rest
}: FlexProps & { children?: React.ReactNode }) {
  return (
    <Flex
      pos="absolute"
      left="0"
      top="0"
      h="full"
      w="40px"
      alignItems="center"
      justifyContent="center"
      zIndex={2}
      {...rest}
    >
      {children}
    </Flex>
  );
}

export function InputRightElement({
  children,
  ...rest
}: FlexProps & { children?: React.ReactNode }) {
  return (
    <Flex
      pos="absolute"
      right="0"
      top="0"
      h="full"
      w="40px"
      alignItems="center"
      justifyContent="center"
      zIndex={2}
      {...rest}
    >
      {children}
    </Flex>
  );
}

// Avatar compatible with Chakra v2 <Avatar src name size />
export function Avatar({
  src,
  name,
  size = "md",
  ...rest
}: {
  src?: string;
  name?: string;
  size?: string;
  [key: string]: any;
}) {
  const pxMap: Record<string, string> = {
    xs: "24px",
    sm: "32px",
    md: "40px",
    lg: "56px",
    xl: "72px",
    "2xl": "96px",
  };
  const dim = pxMap[size] ?? "40px";
  const initials = (name ?? "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <Flex
      w={dim}
      h={dim}
      rounded="full"
      overflow="hidden"
      bg="#5D70F9"
      color="white"
      alignItems="center"
      justifyContent="center"
      fontWeight="600"
      fontSize="13px"
      flexShrink={0}
      {...rest}
    >
      {src ? (
        <ChakraImage src={src} alt={name ?? "avatar"} w="full" h="full" objectFit="cover" />
      ) : (
        <Text>{initials}</Text>
      )}
    </Flex>
  );
}

// Modal / Drawer compat — routed through the root Zustand Dialog.Root host
const ModalCtx = React.createContext<{ onClose?: () => void }>({});

function normalizeCompatModalSize(size?: string): ModalSize {
  if (!size) return "md";
  if (["xs", "sm", "md", "lg", "xl", "cover", "full"].includes(size)) {
    return size as ModalSize;
  }
  return "xl";
}

export function Modal({
  isOpen,
  onClose,
  size,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  size?: string;
  children: React.ReactNode;
  [key: string]: any;
}) {
  useModal({
    open: Boolean(isOpen),
    close: () => onClose(),
    size: normalizeCompatModalSize(size),
    variant: "modal",
    children: (
      <ModalCtx.Provider value={{ onClose }}>{children}</ModalCtx.Provider>
    ),
  });

  return null;
}

export function ModalOverlay(_props: BoxProps) {
  return null;
}

export function ModalContent({
  children,
  ...rest
}: FlexProps & { children?: React.ReactNode }) {
  return (
    <Flex pos="relative" flexDir="column" w="full" overflow="hidden" {...rest}>
      {children}
    </Flex>
  );
}

export function ModalHeader({
  children,
  ...rest
}: BoxProps & { children?: React.ReactNode }) {
  return (
    <Box
      px="5"
      pt="5"
      pb="4"
      fontWeight="700"
      fontSize="17px"
      letterSpacing="-0.01em"
      lineHeight="1.3"
      fontFamily="var(--font-raleway), Raleway, sans-serif"
      borderBottomWidth="1px"
      borderBottomColor={{ base: "#EDF0F5", _dark: "rgba(255, 255, 255, 0.08)" }}
      bg={{ base: "#FAFBFD", _dark: "rgba(255, 255, 255, 0.02)" }}
      {...rest}
    >
      {children}
    </Box>
  );
}

export function ModalBody({
  children,
  ...rest
}: BoxProps & { children?: React.ReactNode }) {
  return (
    <Box px="5" py="3" overflowY="auto" flex="1" {...rest}>
      {children}
    </Box>
  );
}

export function ModalFooter({
  children,
  ...rest
}: FlexProps & { children?: React.ReactNode }) {
  return (
    <Flex px="5" py="3" justifyContent="flex-end" gap="2" {...rest}>
      {children}
    </Flex>
  );
}

export function ModalCloseButton(props: Record<string, any>) {
  const { onClose } = React.useContext(ModalCtx);
  return (
    <IconButton
      aria-label="Close"
      pos="absolute"
      top="3.5"
      right="4"
      size="sm"
      variant="ghost"
      rounded="full"
      onClick={onClose}
      {...props}
    >
      <FiX size={18} />
    </IconButton>
  );
}

export function Drawer({
  isOpen,
  onClose,
  size,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  size?: string;
  children: React.ReactNode;
  [key: string]: any;
}) {
  useModal({
    open: Boolean(isOpen),
    close: () => onClose(),
    size: normalizeCompatModalSize(size),
    variant: "drawer",
    children: (
      <ModalCtx.Provider value={{ onClose }}>{children}</ModalCtx.Provider>
    ),
  });

  return null;
}

export const DrawerOverlay = ModalOverlay;
export function DrawerContent({
  children,
  ...rest
}: FlexProps & { children?: React.ReactNode }) {
  return (
    <Flex pos="relative" flexDir="column" w="full" h="full" overflow="hidden" {...rest}>
      {children}
    </Flex>
  );
}
export const DrawerHeader = ModalHeader;
export const DrawerBody = ModalBody;
export const DrawerFooter = ModalFooter;
export const DrawerCloseButton = ModalCloseButton;

// Menu compat
const MenuCtx = React.createContext<{ open: boolean; setOpen: (v: boolean) => void }>({
  open: false,
  setOpen: () => undefined,
});

export function Menu({ children }: { children: React.ReactNode; [key: string]: any }) {
  const [open, setOpen] = React.useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <MenuCtx.Provider value={{ open, setOpen }}>
      <Box ref={ref} pos="relative" display="inline-block">
        {children}
      </Box>
    </MenuCtx.Provider>
  );
}

export function MenuButton({
  children,
  as: _as,
  rightIcon,
  onClick,
  ...rest
}: BoxProps & { as?: any; rightIcon?: React.ReactNode; children?: React.ReactNode }) {
  const { open, setOpen } = React.useContext(MenuCtx);
  return (
    <Box
      as="button"
      display="inline-flex"
      alignItems="center"
      gap="1"
      onClick={(e: React.MouseEvent<HTMLDivElement>) => {
        setOpen(!open);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
      {rightIcon}
    </Box>
  );
}

export function MenuList({
  children,
  ...rest
}: FlexProps & { children?: React.ReactNode }) {
  const { open } = React.useContext(MenuCtx);
  if (!open) return null;
  return (
    <Flex
      pos="absolute"
      right="0"
      top="100%"
      mt="1"
      minW="180px"
      flexDir="column"
      bg="white"
      _dark={{ bg: "#242526" }}
      borderWidth="1px"
      rounded="12px"
      boxShadow="lg"
      py="1"
      zIndex={6000}
      {...rest}
    >
      {children}
    </Flex>
  );
}

export function MenuItem({
  children,
  onClick,
  ...rest
}: BoxProps & { children?: React.ReactNode }) {
  const { setOpen } = React.useContext(MenuCtx);
  return (
    <Box
      as="button"
      textAlign="left"
      w="full"
      px="3"
      py="2"
      fontSize="14px"
      _hover={{ bg: "gray.100", _dark: { bg: "gray.700" } }}
      onClick={(e: React.MouseEvent<HTMLDivElement>) => {
        setOpen(false);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </Box>
  );
}

// Popover compat
export const Popover = Menu;
export const PopoverTrigger = MenuButton;
export const PopoverContent = MenuList;
export const PopoverBody = Box;
export const PopoverHeader = Box;
export const PopoverFooter = Flex;
export function PopoverArrow() {
  return null;
}
export function PopoverCloseButton() {
  const { setOpen } = React.useContext(MenuCtx);
  return (
    <IconButton
      aria-label="Close popover"
      size="xs"
      variant="ghost"
      pos="absolute"
      top="2"
      right="2"
      onClick={() => setOpen(false)}
    >
      <FiX size={14} />
    </IconButton>
  );
}

// Radio / RadioGroup compat
const RadioCtx = React.createContext<{
  value?: string;
  onChange?: (val: string) => void;
}>({});

export function RadioGroup({
  value,
  onChange,
  children,
  ...rest
}: {
  value?: string;
  onChange?: (val: string) => void;
  children?: React.ReactNode;
  [key: string]: any;
}) {
  return (
    <RadioCtx.Provider value={{ value, onChange }}>
      <Box {...rest}>{children}</Box>
    </RadioCtx.Provider>
  );
}

export function Radio({
  value,
  children,
  ...rest
}: {
  value?: string;
  children?: React.ReactNode;
  [key: string]: any;
}) {
  const ctx = React.useContext(RadioCtx);
  return (
    <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
      <input
        type="radio"
        value={value}
        checked={ctx.value !== undefined ? ctx.value === value : undefined}
        onChange={() => value !== undefined && ctx.onChange?.(value)}
        style={{ accentColor: "#5D70F9" }}
        {...rest}
      />
      {children}
    </label>
  );
}

// FormControl / FormLabel / FormErrorMessage compat
export const FormControl = Box;
export function FormLabel({ children, ...rest }: BoxProps & { children?: React.ReactNode }) {
  return (
    <Box as="label" display="block" fontSize="14px" fontWeight="500" mb="1" {...rest}>
      {children}
    </Box>
  );
}
export function FormErrorMessage({ children, ...rest }: BoxProps & { children?: React.ReactNode }) {
  return (
    <Text fontSize="12px" color="red.500" mt="1" {...rest}>
      {children}
    </Text>
  );
}

// Tag compat
export function Tag({ children, ...rest }: FlexProps & { children?: React.ReactNode }) {
  return (
    <Flex
      display="inline-flex"
      alignItems="center"
      gap="1"
      px="2.5"
      py="1"
      rounded="full"
      fontSize="12px"
      fontWeight="600"
      bg="blue.50"
      color="#5D70F9"
      {...rest}
    >
      {children}
    </Flex>
  );
}
export const TagLabel = Text;
export function TagCloseButton({ onClick }: { onClick?: () => void }) {
  return (
    <Box as="button" onClick={onClick} ml="1">
      <FiX size={12} />
    </Box>
  );
}

// Additional Chakra v2 compatibility exports
export const MenuDivider = Separator;
export const MenuGroup = Box;
export const MenuOptionGroup = Box;
export const MenuItemOption = MenuItem;

export function PinInput({
  children,
  ...rest
}: {
  children?: React.ReactNode;
  [key: string]: any;
}) {
  return <Flex gap="2" {...rest}>{children}</Flex>;
}

export function PinInputField(props: Record<string, any>) {
  return (
    <input
      maxLength={1}
      style={{
        width: "44px",
        height: "44px",
        textAlign: "center",
        borderRadius: "8px",
        border: "1px solid #D0D4EB",
        fontSize: "18px",
      }}
      {...props}
    />
  );
}

export function shouldForwardProp(_prop: string) {
  return true;
}

export { keyframes } from "@emotion/react";

export function Tooltip({
  label,
  children,
}: {
  label?: React.ReactNode;
  children: React.ReactNode;
  [key: string]: any;
}) {
  return (
    <Box display="inline-block" title={typeof label === "string" ? label : undefined}>
      {children}
    </Box>
  );
}

const TabsCtx = React.createContext<{ index: number; setIndex: (i: number) => void }>({
  index: 0,
  setIndex: () => undefined,
});

export function Tabs({
  defaultIndex = 0,
  index: controlledIndex,
  onChange,
  children,
  ...rest
}: {
  defaultIndex?: number;
  index?: number;
  onChange?: (index: number) => void;
  children?: React.ReactNode;
  [key: string]: any;
}) {
  const [internal, setInternal] = React.useState(defaultIndex);
  const current = controlledIndex !== undefined ? controlledIndex : internal;
  const setIndex = (i: number) => {
    setInternal(i);
    onChange?.(i);
  };
  return (
    <TabsCtx.Provider value={{ index: current, setIndex }}>
      <Box w="full" {...rest}>{children}</Box>
    </TabsCtx.Provider>
  );
}

export function TabList({ children, ...rest }: FlexProps & { children?: React.ReactNode }) {
  return (
    <Flex gap="2" borderBottomWidth="1px" {...rest}>
      {React.Children.map(children, (child, idx) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<any>, { _tabIndex: idx })
          : child
      )}
    </Flex>
  );
}

export function Tab({
  children,
  _tabIndex = 0,
  onClick,
  ...rest
}: BoxProps & { _tabIndex?: number; children?: React.ReactNode }) {
  const { index, setIndex } = React.useContext(TabsCtx);
  const active = index === _tabIndex;
  return (
    <Box
      as="button"
      px="4"
      py="2"
      fontWeight={active ? "700" : "500"}
      borderBottomWidth={active ? "2px" : "0px"}
      borderColor="#5D70F9"
      onClick={(e: React.MouseEvent<HTMLDivElement>) => {
        setIndex(_tabIndex);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </Box>
  );
}

export function TabPanels({ children, ...rest }: BoxProps & { children?: React.ReactNode }) {
  const { index } = React.useContext(TabsCtx);
  const arr = React.Children.toArray(children);
  return <Box {...rest}>{arr[index] ?? null}</Box>;
}

export const TabPanel = Box;

export function CircularProgress({
  children,
  size = "48px",
  ...rest
}: FlexProps & { size?: string | number; value?: number; children?: React.ReactNode }) {
  return (
    <Flex
      pos="relative"
      w={size}
      h={size}
      rounded="full"
      borderWidth="3px"
      borderColor="#5D70F9"
      alignItems="center"
      justifyContent="center"
      {...rest}
    >
      {children}
    </Flex>
  );
}

export const CircularProgressLabel = Text;

export function Progress({
  value = 0,
  colorScheme = "blue",
  h = "8px",
  height,
  rounded = "full",
  borderRadius,
  hasStripe: _hasStripe,
  size: _size,
  isIndeterminate: _isIndeterminate,
  ...rest
}: BoxProps & {
  value?: number;
  colorScheme?: string;
  isIndeterminate?: boolean;
  hasStripe?: boolean;
  size?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <Box
      w="full"
      h={height ?? h}
      bg="gray.200"
      rounded={borderRadius ?? rounded}
      overflow="hidden"
      {...rest}
    >
      <Box
        h="full"
        w={`${clamped}%`}
        bg={colorScheme === "green" ? "green.500" : "#5D70F9"}
        transition="width 0.2s ease"
      />
    </Box>
  );
}

export function useClipboard(value: string) {
  const [hasCopied, setHasCopied] = React.useState(false);

  const onCopy = React.useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => undefined);
    }
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 1500);
  }, [value]);

  return { value, onCopy, hasCopied };
}

// Table compat for Chakra v2 <TableContainer><Table><Thead><Tbody><Tr><Th><Td>
export function TableContainer({ children, ...rest }: BoxProps & { children?: React.ReactNode }) {
  return (
    <Box w="full" overflowX="auto" {...rest}>
      {children}
    </Box>
  );
}

export function Table({ children, ...rest }: BoxProps & { variant?: string; size?: string; children?: React.ReactNode }) {
  return (
    <Box as="table" w="full" borderCollapse="collapse" {...rest}>
      {children}
    </Box>
  );
}

export function TableCaption({ children, ...rest }: BoxProps & { children?: React.ReactNode }) {
  return (
    <Box as="caption" fontSize="13px" color="gray.500" py="2" {...rest}>
      {children}
    </Box>
  );
}

export function Thead({ children, ...rest }: BoxProps & { children?: React.ReactNode }) {
  return <Box as="thead" {...rest}>{children}</Box>;
}

export function Tbody({ children, ...rest }: BoxProps & { children?: React.ReactNode }) {
  return <Box as="tbody" {...rest}>{children}</Box>;
}

export function Tfoot({ children, ...rest }: BoxProps & { children?: React.ReactNode }) {
  return <Box as="tfoot" {...rest}>{children}</Box>;
}

export function Tr({ children, ...rest }: BoxProps & { children?: React.ReactNode }) {
  return <Box as="tr" borderBottomWidth="1px" {...rest}>{children}</Box>;
}

export function Th({ children, ...rest }: BoxProps & { isNumeric?: boolean; children?: React.ReactNode }) {
  return (
    <Box as="th" textAlign="left" px="4" py="3" fontSize="12px" fontWeight="700" textTransform="uppercase" {...rest}>
      {children}
    </Box>
  );
}

export function Td({ children, ...rest }: BoxProps & { isNumeric?: boolean; children?: React.ReactNode }) {
  return (
    <Box as="td" px="4" py="3" fontSize="14px" {...rest}>
      {children}
    </Box>
  );
}
