"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Container, Title, Group, Button, Table, NumberInput, Notification, Divider, Card, Text, Stack } from "@mantine/core";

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

export default function ClientePage() {
  const searchParams = useSearchParams();
  const clienteId = searchParams.get("clienteId");

  const [catalogo, setCatalogo] = useState<Prodotto[]>([]);
  const [carrello, setCarrello] = useState<ItemSelezionato[]>([]);
  const [comandaCreata, setComandaCreata] = useState<Comanda | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Notifiche temporanee
  useEffect(() => {
    if (error) {
      setShowError(true);
      const timer = setTimeout(() => setShowError(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (success) {
      setShowSuccess(true);
      const timer = setTimeout(() => setShowSuccess(false), 4000);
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

  // Aggiunge un prodotto al carrello
  const addItem = (p: Prodotto) => {
    setCarrello((prev) => {
      const exists = prev.find((i) => i.id === p.id);
      if (exists) return prev.map((i) => (i.id === p.id ? { ...i, quantita: i.quantita + 1 } : i));
      return [...prev, { ...p, quantita: 1 }];
    });
  };

  // Aggiorna quantità prodotto
  const updateQuantity = (id: number, val: number) => {
    setCarrello((prev) => prev.map((i) => (i.id === id ? { ...i, quantita: val } : i)));
  };

  // Totale
  const totale = carrello.reduce((acc, i) => acc + i.prezzo * i.quantita, 0);

  // Crea comanda
  const creaComanda = async () => {
    setError("");
    setSuccess("");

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

      const comanda: Comanda = {
        ...data,
        stato: data.stato || "in attesa",
        items: data.items || carrello,
      };

      setComandaCreata(comanda);
      setCarrello([]);
      setSuccess("Comanda creata con successo!");
    } catch {
      setError("Errore di rete");
    }
  };

  return (
    <Container size="lg" style={{ marginTop: "2rem" }}>
      <Title order={2} mb="lg">
        🍽️ Scegli i tuoi prodotti
      </Title>

      {showError && (
        <Notification color="red" mb="md">
          {error}
        </Notification>
      )}
      {showSuccess && (
        <Notification color="green" mb="md">
          {success}
        </Notification>
      )}

      {/* Catalogo diviso per tipo */}
      <Title order={3} mb="sm">
        🍝 Cibi
      </Title>
      <Group mb="xl" gap="lg">
        {catalogo
          .filter((p) => p.tipo === "cibo")
          .map((p) => (
            <Card key={p.id} shadow="sm" padding="lg" radius="md" withBorder style={{ minWidth: "200px", flex: "1" }}>
              <Stack align="center" gap="xs">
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

      <Title order={3} mb="sm">
        🥤 Bevande
      </Title>
      <Group mb="xl" gap="lg">
        {catalogo
          .filter((p) => p.tipo === "bevanda")
          .map((p) => (
            <Card key={p.id} shadow="sm" padding="lg" radius="md" withBorder style={{ minWidth: "200px", flex: "1" }}>
              <Stack align="center" gap="xs">
                <Text fw={600} size="lg">
                  {p.nome}
                </Text>
                <Text color="dimmed" size="sm">
                  🥤 Bevanda
                </Text>
                <Text fw={500} size="md">
                  €{p.prezzo.toFixed(2)}
                </Text>
                <Button fullWidth variant="light" color="blue" onClick={() => addItem(p)}>
                  Aggiungi
                </Button>
              </Stack>
            </Card>
          ))}
      </Group>

      {/* Carrello */}
      {carrello.length > 0 && (
        <>
          <Divider my="lg" />
          <Title order={3} mb="sm">
            🛒 Carrello
          </Title>

          <Stack gap="md">
            {carrello.map((i) => (
              <Card key={i.id} shadow="sm" withBorder radius="md" p="md">
                <Group justify="space-between" align="center">
                  <Stack gap={2}>
                    <Text fw={600} fz="lg">
                      {i.nome}
                    </Text>
                    <Text fz="sm" c="dimmed">
                      {i.tipo === "cibo" ? "🍝 Cibo" : "🥤 Bevanda"}
                    </Text>
                    <NumberInput
                      value={i.quantita}
                      min={1}
                      onChange={(val) => updateQuantity(i.id, Number(val) || 1)}
                      styles={{ input: { width: "70px" } }}
                    />
                  </Stack>
                  <Text fw={500} fz="lg" c="dimmed">
                    €{(i.prezzo * i.quantita).toFixed(2)}
                  </Text>
                </Group>
              </Card>
            ))}
          </Stack>

          <Title order={4} mt="md" ta="right">
            Totale: €{totale.toFixed(2)}
          </Title>
          <Button fullWidth mt="md" size="lg" color="teal" onClick={creaComanda}>
            ✅ Conferma Comanda
          </Button>
        </>
      )}

      {/* Resoconto comanda appena creata */}
      {comandaCreata && (
        <>
          <Divider my="md" />
          <Title order={3} mb="sm">
            La tua comanda
          </Title>

          <Stack gap="md">
            {comandaCreata.items.map((i, idx) => (
              <Card key={idx} shadow="sm" withBorder radius="md" p="md">
                <Group justify="space-between" align="center">
                  <Stack gap={2}>
                    <Text fw={600} fz="lg">
                      {i.nome}
                    </Text>
                    <Text fz="sm" c="dimmed">
                      {i.quantita} × €{i.prezzo.toFixed(2)}
                    </Text>
                  </Stack>
                  <Text fw={500} fz="lg" c="dimmed">
                    €{(i.prezzo * i.quantita).toFixed(2)}
                  </Text>
                </Group>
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
