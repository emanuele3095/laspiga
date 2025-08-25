"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Container, Title, Card, Stack, Text, Badge, ScrollArea, Group, Divider } from "@mantine/core";

interface Cliente {
  id: number;
  nome: string;
  telefono: string;
}

interface Item {
  id: number;
  nome: string;
  tipo: "cibo" | "bevanda";
  prezzo: number;
  quantita: number;
}

interface Comanda {
  id: number;
  createdAt: string;
  stato: "in attesa" | "in preparazione" | "pagato";
  cliente: Cliente;
  items: Item[];
}

export default function AdminPage() {
  const [comande, setComande] = useState<Comanda[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carica comande iniziali
    const fetchComande = async () => {
      try {
        const res = await fetch("/api/comande");
        const data: Comanda[] = await res.json();
        setComande(data.filter((c) => c.stato !== "pagato")); // pagati non mostrati
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchComande();

    // Sottoscrizione Supabase
    const subscription = supabase
      .channel("public:comanda")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "comanda" }, (payload) => {
        const newComanda = payload.new as Comanda;
        if (newComanda.stato !== "pagato") {
          setComande((prev) => [...prev, newComanda]);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const badgeColor = (stato: string) => {
    switch (stato) {
      case "attesa":
        return "red";
      case "preparazione":
        return "orange";
      case "pagato":
        return "green";
      default:
        return "gray";
    }
  };

  if (loading) return <Text mt="50px">Caricamento comande...</Text>;

  return (
    <Container size="lg" style={{ marginTop: "2rem" }}>
      <Title order={2} mb="lg">
        📋 Comande in corso
      </Title>

      <ScrollArea style={{ height: "80vh" }}>
        <Stack gap="md">
          {comande.length === 0 && <Text color="dimmed">Nessuna comanda in corso</Text>}

          {comande.map((c) => (
            <Card key={c.id} shadow="sm" radius="md" withBorder p="md">
              <Stack gap="xs">
                <Group>
                  <Text fw={600}>
                    {c.cliente.nome} ({c.cliente.telefono})
                  </Text>
                  <Badge color={badgeColor(c.stato)} variant="filled">
                    {c.stato}
                  </Badge>
                </Group>
                <Text size="sm" color="dimmed">
                  {new Date(c.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </Text>

                <Divider my="sm" />

                <Text fw={500}>🍝 Cibi</Text>
                <Stack gap="xs">
                  {c.items
                    .filter((i) => i.tipo === "cibo")
                    .map((i) => (
                      <Group key={i.id}>
                        <Text>{i.nome}</Text>
                        <Text color="dimmed">
                          {i.quantita} × €{i.prezzo.toFixed(2)}
                        </Text>
                      </Group>
                    ))}
                </Stack>

                <Text fw={500}>🥤 Bevande</Text>
                <Stack gap="xs">
                  {c.items
                    .filter((i) => i.tipo === "bevanda")
                    .map((i) => (
                      <Group key={i.id}>
                        <Text>{i.nome}</Text>
                        <Text color="dimmed">
                          {i.quantita} × €{i.prezzo.toFixed(2)}
                        </Text>
                      </Group>
                    ))}
                </Stack>

                <Divider my="sm" />
                <Text fw={600}>Totale: €{c.items.reduce((acc, i) => acc + i.prezzo * i.quantita, 0).toFixed(2)}</Text>
              </Stack>
            </Card>
          ))}
        </Stack>
      </ScrollArea>
    </Container>
  );
}
