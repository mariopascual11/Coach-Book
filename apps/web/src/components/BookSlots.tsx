"use client";

import { useMemo, useState } from "react";
import { API_URL } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { Alert, Button, Card, Form, ListGroup, Spinner } from "react-bootstrap";

type Slot = { start: string; end: string };

type Service = {
  _id: string;
  title: string;
  description?: string;
  durationMinutes: number;
  priceEUR: number;
};

export default function BookSlots({
  coachUserId,
  services
}: {
  coachUserId: string;
  services: Service[];
}) {
  const [serviceId, setServiceId] = useState<string>(services[0]?._id ?? "");
  const [date, setDate] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const selectedService = useMemo(() => services.find((s) => s._id === serviceId), [services, serviceId]);

  async function loadSlots() {
    setError("");
    setSuccess("");
    setSlots([]);

    if (!serviceId) {
      setError("Selecciona un servicio");
      return;
    }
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

      if (!res.ok) throw new Error("No se pudieron cargar los huecos");
      const data = (await res.json()) as { slots: Slot[] };
      setSlots(data.slots ?? []);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Error cargando huecos";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function book(start: string) {
    setError("");
    setSuccess("");

    const token = getToken();
    if (!token) {
      setError("Inicia sesión como cliente para reservar");
      return;
    }
    if (!date || !serviceId) {
      setError("Selecciona fecha y servicio");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ coachUserId, serviceId, date, start })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) throw new Error(data?.message ?? "No se pudo reservar");

      setSuccess(`Reserva confirmada a las ${start}`);
      await loadSlots();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Error reservando";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mt-3">
      <Card.Body>
        <Card.Title className="fw-semibold">Reservar</Card.Title>

        {error ? <Alert variant="danger">{error}</Alert> : null}
        {success ? <Alert variant="success">{success}</Alert> : null}

        <Form className="d-flex gap-2 align-items-end flex-wrap">
          <Form.Group style={{ minWidth: 260 }}>
            <Form.Label>Servicio</Form.Label>
            <Form.Select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.title} · {s.durationMinutes} min · {s.priceEUR} €
                </option>
              ))}
            </Form.Select>
            {selectedService?.description ? (
              <div className="text-secondary small mt-1">{selectedService.description}</div>
            ) : null}
          </Form.Group>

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
              "Cargar huecos"
            )}
          </Button>
        </Form>

        <ListGroup className="mt-3">
          {slots.map((s) => (
            <ListGroup.Item key={`${s.start}-${s.end}`} className="d-flex justify-content-between align-items-center">
              <div>
                {s.start} - {s.end}
              </div>
              <Button size="sm" variant="success" onClick={() => book(s.start)} disabled={loading}>
                Reservar
              </Button>
            </ListGroup.Item>
          ))}
        </ListGroup>

        {!loading && slots.length === 0 && date ? (
          <div className="text-secondary mt-2">No hay huecos disponibles.</div>
        ) : null}
      </Card.Body>
    </Card>
  );
}
