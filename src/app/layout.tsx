"use client";

import "@mantine/core/styles.css";
import { AppShell, MantineProvider, Burger, Group } from "@mantine/core";
import type { ReactNode } from "react";
import { useState } from "react";
import Sidebar from "../../component/sidebar";

export default function RootLayout({ children }: { children: ReactNode }) {
  const [opened, setOpened] = useState(false);

  return (
    <html lang="it" style={{ height: "100%" }}>
      <body style={{ height: "100%", margin: 0 }}>
        <MantineProvider>
          <AppShell
            h="100vh"
            padding="md"
            navbar={{
              width: 250,
              breakpoint: "sm",
              collapsed: { mobile: !opened }, // chiuso su mobile per default
            }}
            header={{ height: 60 }}
          >
            {/* Header con Burger */}
            <AppShell.Header>
              <Group h="100%" px="md">
                <Burger opened={opened} onClick={() => setOpened((o) => !o)} hiddenFrom="sm" size="sm" />
                <strong>La Spiga</strong>
              </Group>
            </AppShell.Header>

            {/* Sidebar */}
            <Sidebar />

            {/* Contenuto */}
            <AppShell.Main>{children}</AppShell.Main>
          </AppShell>
        </MantineProvider>
      </body>
    </html>
  );
}
