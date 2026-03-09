"use client";

import { useState } from "react";
import { Alert, Badge, Button, Card, Form, ListGroup, Spinner } from "react-bootstrap";
import { apiAuthGet } from "@/lib/apiAuth";

type Booking = {
  _id: string;
  date: string;
  start: string;
  end: string;
  status: "confirmed" | "cancelled";
  clientUserId: string;
  serviceId: string;
  clientEmail?: string;
  serviceTitle?: string;
};

export default function CoachAgenda() {
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);

  async function load() {
    if (!date) {
      setError("Selecciona una fecha");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const data = await apiAuthGet<{ bookings: Booking[] }>(
        `/coach/bookings?date=${encodeURIComponent(date)}`
      );
      setBookings(data.bookings ?? []);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Error cargando agenda";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mb-3">
      <Card.Body>
        <Card.Title className="fw-bold">Agenda</Card.Title>

        {error ? <Alert variant="danger">{error}</Alert> : null}

        <Form className="d-flex gap-2 align-items-end">
          <Form.Group>
            <Form.Label>Fecha</Form.Label>
            <Form.Control type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Form.Group>

          <Button onClick={load} disabled={loading}>
            {loading ? "Cargando..." : "Ver reservas"}
          </Button>
        </Form>

        <ListGroup className="mt-3">
          {bookings.map((b) => (
            <ListGroup.Item
              key={b._id}
              className="d-flex justify-content-between align-items-start"
            >
              <div>
                <div className="fw-semibold">
                  🕒 {b.start} - {b.end}
                </div>

                <div className="text-secondary small">
                  Cliente: {b.clientEmail ?? b.clientUserId}
                </div>

                <div className="text-secondary small">
                  Servicio: {b.serviceTitle ?? b.serviceId}
                </div>
              </div>

              <Badge bg={b.status === "confirmed" ? "success" : "secondary"}>
                {b.status}
              </Badge>
            </ListGroup.Item>
          ))}
        </ListGroup>

        {!loading && bookings.length === 0 && date ? (
          <div className="text-secondary mt-2">No hay reservas para esta fecha.</div>
        ) : null}

        {loading ? (
          <div className="text-secondary mt-2 d-flex gap-2 align-items-center">
            <Spinner size="sm" /> Cargando...
          </div>
        ) : null}
      </Card.Body>
    </Card>
  );
}