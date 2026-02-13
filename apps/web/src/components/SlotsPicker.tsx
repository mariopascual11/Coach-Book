"use client";

import { useState } from "react";
import { API_URL } from "@/lib/api";
import { Button, Card, Form, ListGroup, Spinner } from "react-bootstrap";

type Slot = { start: string; end: string };

export default function SlotsPicker({
  coachUserId,
  serviceId
}: {
  coachUserId: string;
  serviceId: string;
}) {
  const [date, setDate] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [error, setError] = useState<string>("");

  async function loadSlots() {
    setError("");
    setSlots([]);
    if (!date) {
      setError("Selecciona una fecha");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/coach/slots?coachUserId=${encodeURIComponent(coachUserId)}&serviceId=${encodeURIComponent(
          serviceId
        )}&date=${encodeURIComponent(date)}`,
        { cache: "no-store" }
      );

      if (!res.ok) throw new Error(`Error ${res.status}`);
      const data = (await res.json()) as { slots: Slot[] };
      setSlots(data.slots ?? []);
    } catch {
      setError("No se pudieron cargar los huecos");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mt-3">
      <Card.Body>
        <Card.Title className="fw-semibold">Huecos disponibles</Card.Title>

        <Form className="d-flex gap-2 align-items-end flex-wrap">
          <Form.Group>
            <Form.Label>Fecha</Form.Label>
            <Form.Control type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Form.Group>

          <Button variant="primary" onClick={loadSlots} disabled={loading}>
            {loading ? (
              <>
                <Spinner size="sm" /> Cargando...
              </>
            ) : (
              "Cargar"
            )}
          </Button>
        </Form>

        {error ? <div className="text-danger mt-2">{error}</div> : null}

        <ListGroup className="mt-3">
          {slots.map((s) => (
            <ListGroup.Item key={`${s.start}-${s.end}`}>
              {s.start} - {s.end}
            </ListGroup.Item>
          ))}
          {!loading && !error && slots.length === 0 ? (
            <div className="text-secondary mt-2">No hay huecos para esta fecha.</div>
          ) : null}
        </ListGroup>
      </Card.Body>
    </Card>
  );
}
