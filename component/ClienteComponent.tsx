"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Container, Title, Group, Button, Card, Stack, Text, Divider, NumberInput, Notification } from "@mantine/core";

type Prodotto = {
  id: number;
  nome: string;
  tipo: "cibo" | "bevanda";
  prezzo: number;
};

type ItemSelezionato = Prodotto & { quantita: number };

type Comanda = {
  id: number;
  stato: string;
  createdAt: string;
  items: ItemSelezionato[];
};

export default function ClienteComponent() {
  const searchParams = useSearchParams();
  const clienteId = searchParams.get("clienteId");

  const [catalogo, setCatalogo] = useState<Prodotto[]>([]);
  const [carrello, setCarrello] = useState<ItemSelezionato[]>([]);
  const [comandaCreata, setComandaCreata] = useState<Comanda | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Notifiche temporanee
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  // Carica prodotti
  useEffect(() => {
    fetch("/api/prodotti")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCatalogo(data);
        else if (Array.isArray(data.prodotti)) setCatalogo(data.prodotti);
        else setCatalogo([]);
      })
      .catch(() => setError("Errore nel caricamento dei prodotti"));
  }, []);

  const addItem = (p: Prodotto) => {
    setCarrello((prev) => {
      const exists = prev.find((i) => i.id === p.id);
      if (exists) return prev.map((i) => (i.id === p.id ? { ...i, quantita: i.quantita + 1 } : i));
      return [...prev, { ...p, quantita: 1 }];
    });
  };

  const updateQuantity = (id: number, val: number) => {
    setCarrello((prev) => prev.map((i) => (i.id === id ? { ...i, quantita: val } : i)));
  };

  const totale = carrello.reduce((acc, i) => acc + i.prezzo * i.quantita, 0);

  const creaComanda = async () => {
    if (!clienteId) {
      setError("ID cliente mancante");
      return;
    }
    if (carrello.length === 0) {
      setError("Seleziona almeno un prodotto");
      return;
    }

    try {
      const res = await fetch("/api/comande", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clienteId: Number(clienteId),
          items: carrello.map((i) => ({
            nome: i.nome,
            tipo: i.tipo,
            prezzo: i.prezzo,
            quantita: i.quantita,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Errore nella creazione della comanda");
        return;
      }

      setComandaCreata({
        ...data,
        stato: data.stato || "in attesa",
        items: data.items || carrello,
      });

      setCarrello([]);
      setSuccess("Comanda creata con successo!");
    } catch {
      setError("Errore di rete");
    }
  };

  const cibi = catalogo.filter((p) => p.tipo === "cibo");
  const bevande = catalogo.filter((p) => p.tipo === "bevanda");

  return (
    <Container size="lg" style={{ marginTop: "2rem" }}>
      <Title order={2} mb="lg">
        🍽️ Scegli i tuoi prodotti
      </Title>

      {error && (
        <Notification color="red" mb="md">
          {error}
        </Notification>
      )}
      {success && (
        <Notification color="green" mb="md">
          {success}
        </Notification>
      )}

      {/* Catalogo cibi */}
      {cibi.length > 0 && (
        <>
          <Title order={3} mb="sm">
            Cibi
          </Title>
          <Group mb="xl" gap="lg">
            {cibi.map((p) => (
              <Card key={p.id} shadow="sm" padding="lg" radius="md" withBorder style={{ minWidth: 200, flex: 1 }}>
                <Stack gap="xs" align="center">
                  <Text fw={600} size="lg">
                    {p.nome}
                  </Text>
                  <Text color="dimmed" size="sm">
                    🍝 Cibo
                  </Text>
                  <Text fw={500} size="md">
                    €{p.prezzo.toFixed(2)}
                  </Text>
                  <Button fullWidth variant="light" color="teal" onClick={() => addItem(p)}>
                    Aggiungi
                  </Button>
                </Stack>
              </Card>
            ))}
          </Group>
        </>
      )}

      {/* Catalogo bevande */}
      {bevande.length > 0 && (
        <>
          <Title order={3} mb="sm">
            Bevande
          </Title>
          <Group mb="xl" gap="lg">
            {bevande.map((p) => (
              <Card key={p.id} shadow="sm" padding="lg" radius="md" withBorder style={{ minWidth: 200, flex: 1 }}>
                <Stack gap="xs" align="center">
                  <Text fw={600} size="lg">
                    {p.nome}
                  </Text>
                  <Text color="dimmed" size="sm">
                    🥤 Bevanda
                  </Text>
                  <Text fw={500} size="md">
                    €{p.prezzo.toFixed(2)}
                  </Text>
                  <Button fullWidth variant="light" color="teal" onClick={() => addItem(p)}>
                    Aggiungi
                  </Button>
                </Stack>
              </Card>
            ))}
          </Group>
        </>
      )}

      {/* Carrello */}
      {carrello.length > 0 && (
        <>
          <Divider my="lg" />
          <Title order={3} mb="sm">
            🛒 Carrello
          </Title>
          <Stack gap="sm">
            {carrello.map((i) => (
              <Card key={i.id} shadow="sm" withBorder radius="md" p="md">
                <Stack gap="xs">
                  <Text fw={600}>{i.nome}</Text>
                  <Text color="dimmed">
                    {i.quantita} × €{i.prezzo.toFixed(2)}
                  </Text>
                  <Button fullWidth variant="light" color="teal" onClick={() => updateQuantity(i.id, i.quantita + 1)}>
                    +
                  </Button>
                </Stack>
              </Card>
            ))}
          </Stack>
          <Title order={4} mt="md">
            Totale: €{totale.toFixed(2)}
          </Title>
          <Button fullWidth mt="md" size="lg" color="teal" onClick={creaComanda}>
            ✅ Conferma Comanda
          </Button>
        </>
      )}

      {/* Resoconto comanda */}
      {comandaCreata && (
        <>
          <Divider my="md" />
          <Title order={3} mb="sm">
            La tua comanda
          </Title>
          <Stack gap="md">
            {comandaCreata.items.map((i, idx) => (
              <Card key={idx} shadow="sm" withBorder radius="md" p="md">
                <Stack gap="xs">
                  <Text fw={600}>{i.nome}</Text>
                  <Text color="dimmed">
                    {i.quantita} × €{i.prezzo.toFixed(2)}
                  </Text>
                  <Text fw={500} color="dimmed">
                    Totale: €{(i.prezzo * i.quantita).toFixed(2)}
                  </Text>
                </Stack>
              </Card>
            ))}
          </Stack>
          <Title order={4} mt="lg" ta="right" c="dimmed">
            Totale: €{comandaCreata.items.reduce((acc, i) => acc + i.prezzo * i.quantita, 0).toFixed(2)}
          </Title>
          <Notification color="blue" mt="md" radius="md" withCloseButton={false}>
            Stato comanda: {comandaCreata.stato}
          </Notification>
        </>
      )}
    </Container>
  );
}
