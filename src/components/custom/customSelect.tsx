"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  createListCollection,
  Flex,
  Portal,
  Select,
  Text,
} from "@chakra-ui/react";
import { ChevronDown } from "lucide-react";
import { getIn, useFormikContext } from "formik";
import useCustomTheme from "@/hooks/useTheme";

export interface CustomSelectOption {
  value: string;
  label: string;
}

export interface CustomSelectProps {
  name?: string;
  value?: string;
  onChange?: (value: string) => void;
  data?: Array<{ value?: string; label?: string }>;
  options?: CustomSelectOption[];
  label?: string;
  placeholder?: string;
  variant?: "outline" | "subtle";
  size?: "xs" | "sm" | "md" | "lg";
  height?: string;
  rounded?: string;
  bgColor?: string;
  color?: string;
  borderColor?: string;
  borderWidth?: string;
  px?: string;
  error?: string;
  disabled?: boolean;
  includeEmptyOption?: string;
  portalled?: boolean;
  native?: boolean;
}

function useOptionalFormik() {
  try {
    return useFormikContext<Record<string, unknown>>();
  } catch {
    return null;
  }
}

export default function CustomSelect({
  name,
  value: propValue,
  onChange,
  data,
  options,
  label,
  placeholder = "Select an option",
  variant = "outline",
  size = "md",
  height = "46px",
  rounded = "14px",
  bgColor,
  color,
  borderColor: propBorderColor,
  borderWidth,
  px = "3.5",
  error: propError,
  disabled,
  includeEmptyOption,
  portalled = true,
  native = false,
}: CustomSelectProps) {
  const {
    headerTextColor,
    mainBackgroundColor,
    borderColor,
    primaryColor,
  } = useCustomTheme();

  const formik = useOptionalFormik();
  const isFormikBound = Boolean(formik && name && propValue === undefined && !onChange);

  const formikValue = isFormikBound && name ? getIn(formik!.values, name) : undefined;
  const formikError = isFormikBound && name ? getIn(formik!.errors, name) : undefined;
  const formikTouched = isFormikBound && name ? getIn(formik!.touched, name) : false;

  const currentValue = isFormikBound
    ? formikValue !== undefined && formikValue !== null
      ? String(formikValue)
      : ""
    : propValue ?? "";

  const items = useMemo(() => {
    const source = options || data || [];
    const seen = new Set<string>();
    const normalized: CustomSelectOption[] = [];
    for (const item of source) {
      if (item?.value === undefined || item?.value === null) continue;
      const val = String(item.value);
      if (seen.has(val)) continue;
      seen.add(val);
      normalized.push({
        value: val,
        label: String(item.label ?? item.value),
      });
    }
    if (includeEmptyOption) {
      return [{ value: "__ALL__", label: includeEmptyOption }, ...normalized];
    }
    return normalized;
  }, [options, data, includeEmptyOption]);

  const collection = useMemo(
    () => createListCollection({ items }),
    [items]
  );

  const [selectedArr, setSelectedArr] = useState<string[]>(
    currentValue ? [currentValue] : includeEmptyOption ? ["__ALL__"] : []
  );

  useEffect(() => {
    if (currentValue) {
      setSelectedArr([currentValue]);
    } else if (includeEmptyOption) {
      setSelectedArr(["__ALL__"]);
    } else {
      setSelectedArr([]);
    }
  }, [currentValue, includeEmptyOption]);

  const handleValueChange = (vals: string[]) => {
    const raw = vals[0] ?? "";
    const resolved = raw === "__ALL__" ? "" : raw;
    setSelectedArr(vals);

    if (isFormikBound && name) {
      formik!.setFieldValue(
        name,
        resolved === "true"
          ? true
          : resolved === "false"
            ? false
            : resolved
      );
    }
    onChange?.(resolved);
  };

  const errorMessage =
    propError || (formikTouched && formikError ? String(formikError) : "");

  if (native) {
    return (
      <Flex w={"full"} flexDir={"column"} gap={"1.5"}>
        {label && (
          <Text fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
            {label.replace("*", "")}
            {label.includes("*") && (
              <span style={{ color: "#EF4444", marginLeft: "2px" }}>*</span>
            )}
          </Text>
        )}
        <Box pos="relative" w="full">
          <select
            name={name}
            disabled={disabled}
            value={currentValue}
            onChange={(e) => handleValueChange([e.target.value])}
            style={{
              width: "100%",
              height: height || "46px",
              paddingLeft: "14px",
              paddingRight: "36px",
              borderRadius: rounded || "14px",
              backgroundColor: bgColor || mainBackgroundColor,
              color: currentValue ? color || headerTextColor : "#9CA3AF",
              border: `${borderWidth ?? "1px"} solid ${
                errorMessage ? "#EF4444" : propBorderColor || borderColor
              }`,
              fontSize: "13.5px",
              fontWeight: 500,
              outline: "none",
              appearance: "none",
              WebkitAppearance: "none",
              cursor: disabled ? "not-allowed" : "pointer",
              fontFamily: "var(--font-raleway), Raleway, sans-serif",
            }}
          >
            <option value="">{placeholder}</option>
            {items.map((item) => (
              <option
                key={item.value}
                value={item.value === "__ALL__" ? "" : item.value}
              >
                {item.label}
              </option>
            ))}
          </select>
          <Flex
            pos="absolute"
            right="3"
            top="50%"
            transform="translateY(-50%)"
            pointerEvents="none"
            color={headerTextColor}
            opacity={0.7}
          >
            <ChevronDown size={16} />
          </Flex>
        </Box>
        {errorMessage && (
          <Text fontSize={"12px"} color={"red.500"} fontWeight={"500"} ml={"1"}>
            {errorMessage}
          </Text>
        )}
      </Flex>
    );
  }

  const dropdownNode = (
    <Select.Positioner zIndex={9999}>
      <Select.Content
        bgColor={mainBackgroundColor}
        borderWidth={"1px"}
        borderColor={borderColor}
        rounded={"16px"}
        shadow={"lg"}
        maxH={"260px"}
        overflowY={"auto"}
        p={"1"}
        zIndex={9999}
      >
        {collection.items.map((item) => (
          <Select.Item
            key={item.value}
            item={item}
            fontSize={"13px"}
            color={headerTextColor}
            px={"3"}
            py={"2"}
            rounded={"10px"}
            cursor={"pointer"}
          >
            {item.label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Positioner>
  );

  return (
    <Flex w={"full"} flexDir={"column"} gap={"1.5"}>
      <Select.Root
        w={"full"}
        value={selectedArr}
        collection={collection}
        variant={variant}
        size={size}
        disabled={disabled}
        positioning={{ strategy: "fixed", sameWidth: true }}
        onValueChange={(details) => handleValueChange(details.value)}
      >
        <Select.HiddenSelect />
        {label && (
          <Select.Label fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
            {label.replace("*", "")}
            {label.includes("*") && (
              <span style={{ color: "#EF4444", marginLeft: "2px" }}>*</span>
            )}
          </Select.Label>
        )}
        <Select.Control>
          <Select.Trigger
            h={height}
            px={px}
            rounded={rounded}
            bgColor={bgColor || mainBackgroundColor}
            color={color || headerTextColor}
            borderWidth={borderWidth ?? "1px"}
            borderColor={
              errorMessage
                ? "red.500"
                : propBorderColor || borderColor
            }
            cursor={"pointer"}
            _focus={
              borderWidth === "0px"
                ? { boxShadow: "none", outline: "none" }
                : {
                  borderColor: primaryColor,
                  boxShadow: `0 0 0 1px ${primaryColor}`,
                }
            }
          >
            <Select.ValueText
              fontSize={"13px"}
              fontWeight={"500"}
              placeholder={placeholder}
            />
          </Select.Trigger>
          <Select.IndicatorGroup mr={"3"}>
            <Select.Indicator />
          </Select.IndicatorGroup>
        </Select.Control>
        {portalled ? <Portal>{dropdownNode}</Portal> : dropdownNode}
      </Select.Root>

      {errorMessage && (
        <Text fontSize={"12px"} color={"red.500"} fontWeight={"500"} ml={"1"}>
          {errorMessage}
        </Text>
      )}
    </Flex>
  );
}
