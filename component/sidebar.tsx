"use client";

import { AppShellNavbar, Stack, Image, Title, NavLink } from "@mantine/core";
import Link from "next/link";

export default function Sidebar() {
  return (
    <AppShellNavbar p="md" w={250} style={{ height: "100%" }}>
      <Stack>
        <Title order={4}>La Spiga</Title>
        <NavLink component={Link} href="/ordini" label="Ordini" />
      </Stack>
    </AppShellNavbar>
  );
}
