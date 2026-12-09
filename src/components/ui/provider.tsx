"use client";

import { ChakraProvider,createSystem,defaultConfig } from "@chakra-ui/react";
import { ColorModeProvider,type ColorModeProviderProps } from "./color-mode";

const appSystem = createSystem(defaultConfig, {
  theme: {
    tokens: {
      fonts: {
        heading: { value: "var(--font-raleway), sans-serif" },
        body: { value: "var(--font-raleway), sans-serif" },
      },
    },
  },
});

export function Provider(props: ColorModeProviderProps) {
  return (
    <ChakraProvider value={appSystem}>
      <ColorModeProvider {...props} />
    </ChakraProvider>
  );
}
