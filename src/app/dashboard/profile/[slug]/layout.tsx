"use client";

import React, { ReactNode } from "react";
import { Box } from "@chakra-ui/react";

function Layout({ children }: { children: ReactNode }) {
  return (
    <Box width="full" height="full" pos="relative" overflowY="auto">
      {children}
    </Box>
  );
}

export default Layout;
