"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Container, TextInput, Button, Title, Notification } from "@mantine/core";

export default function ClienteFormPage() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [telefono, setTelefono] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreaCliente = async () => {
    setError("");

    if (!nome.trim() || !telefono.trim()) {
      setError("Compila tutti i campi");
      return;
    }

    const payload = {
      nome: String(nome).trim(),
      telefono: String(telefono).trim(),
    };

    try {
      setLoading(true);
      const res = await fetch("/api/clienti", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      // Proviamo a leggere JSON, se fallisce mostriamo errore generico
      let data;
      try {
        data = await res.json();
      } catch {
        data = { message: "Errore sconosciuto dal server" };
      }

      if (!res.ok) {
        setError(data.message || "Errore nella creazione del cliente");
        return;
      }

      // Reindirizza alla pagina cliente
      router.push(`/cliente?clienteId=${data.id}`);
    } catch (err) {
      console.error(err);
      setError("Errore di rete. Riprova.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="sm" style={{ marginTop: "2rem" }}>
      <Title order={2} mb="md">
        Benvenuto! Inserisci i tuoi dati
      </Title>

      {error && (
        <Notification color="red" mb="md">
          {error}
        </Notification>
      )}

      <TextInput label="Nome" placeholder="Inserisci il tuo nome" value={nome} onChange={(e) => setNome(e.target.value)} mb="sm" />

      <TextInput
        label="Telefono"
        placeholder="Inserisci il tuo numero di telefono"
        value={telefono}
        onChange={(e) => setTelefono(e.target.value)}
        mb="sm"
      />

      <Button fullWidth onClick={handleCreaCliente} loading={loading}>
        Continua
      </Button>
    </Container>
  );
}
