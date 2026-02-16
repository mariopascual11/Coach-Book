"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Card, Col, Form, Row, Spinner } from "react-bootstrap";
import { apiAuthGet, apiAuthPut } from "@/lib/apiAuth";

type Range = { start: string; end: string };
type Weekly = Record<string, Range[]>;

type Availability = {
  weekly: Weekly;
  timezone: string;
};

const DAYS: { key: string; label: string }[] = [
  { key: "1", label: "Lunes" },
  { key: "2", label: "Martes" },
  { key: "3", label: "Miércoles" },
  { key: "4", label: "Jueves" },
  { key: "5", label: "Viernes" },
  { key: "6", label: "Sábado" },
  { key: "0", label: "Domingo" }
];

function defaultWeekly(): Weekly {
  const w: Weekly = {};
  for (const d of DAYS) w[d.key] = [];
  return w;
}

export default function AvailabilityManager() {
  const [weekly, setWeekly] = useState<Weekly>(defaultWeekly());
  const [timezone, setTimezone] = useState("Europe/Madrid");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const data = await apiAuthGet<{ availability: Availability }>("/coach/availability");
      if (data?.availability?.weekly) setWeekly({ ...defaultWeekly(), ...data.availability.weekly });
      if (data?.availability?.timezone) setTimezone(data.availability.timezone);
    } catch {
      setWeekly(defaultWeekly());
      setTimezone("Europe/Madrid");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function updateRange(dayKey: string, idx: number, field: "start" | "end", value: string) {
    setWeekly((prev) => {
      const ranges = [...(prev[dayKey] ?? [])];
      const r = { ...ranges[idx], [field]: value };
      ranges[idx] = r;
      return { ...prev, [dayKey]: ranges };
    });
  }

  function addRange(dayKey: string) {
    setWeekly((prev) => {
      const ranges = [...(prev[dayKey] ?? [])];
      ranges.push({ start: "09:00", end: "13:00" });
      return { ...prev, [dayKey]: ranges };
    });
  }

  function removeRange(dayKey: string, idx: number) {
    setWeekly((prev) => {
      const ranges = [...(prev[dayKey] ?? [])];
      ranges.splice(idx, 1);
      return { ...prev, [dayKey]: ranges };
    });
  }

  async function save() {
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await apiAuthPut("/coach/availability", { timezone, weekly });
      setSuccess("Disponibilidad guardada");
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Error guardando disponibilidad";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="mb-3">
      <Card.Body>
        <Card.Title className="fw-bold">Disponibilidad</Card.Title>

        {error ? <Alert variant="danger">{error}</Alert> : null}
        {success ? <Alert variant="success">{success}</Alert> : null}

        <Row className="g-2 align-items-end">
          <Col md={4}>
            <Form.Group>
              <Form.Label>Zona horaria</Form.Label>
              <Form.Control value={timezone} onChange={(e) => setTimezone(e.target.value)} />
            </Form.Group>
          </Col>
          <Col md={8} className="text-secondary small">
            Formato: rangos por día (HH:mm). Ej: 09:00–13:00 y 16:00–19:00.
          </Col>
        </Row>

        <hr />

        {loading ? (
          <div className="text-secondary d-flex align-items-center gap-2">
            <Spinner size="sm" /> Cargando...
          </div>
        ) : null}

        {!loading ? (
          <div className="d-flex flex-column gap-3">
            {DAYS.map((d) => (
              <div key={d.key}>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="fw-semibold">{d.label}</div>
                  <Button variant="outline-primary" size="sm" onClick={() => addRange(d.key)}>
                    + Añadir rango
                  </Button>
                </div>

                <div className="mt-2 d-flex flex-column gap-2">
                  {(weekly[d.key] ?? []).map((r, idx) => (
                    <Row className="g-2" key={`${d.key}-${idx}`}>
                      <Col xs={5} md={3}>
                        <Form.Control
                          type="time"
                          value={r.start}
                          onChange={(e) => updateRange(d.key, idx, "start", e.target.value)}
                        />
                      </Col>
                      <Col xs={5} md={3}>
                        <Form.Control
                          type="time"
                          value={r.end}
                          onChange={(e) => updateRange(d.key, idx, "end", e.target.value)}
                        />
                      </Col>
                      <Col xs={2} md={2}>
                        <Button variant="outline-danger" size="sm" onClick={() => removeRange(d.key, idx)}>
                          X
                        </Button>
                      </Col>
                    </Row>
                  ))}

                  {(weekly[d.key] ?? []).length === 0 ? (
                    <div className="text-secondary small">Sin rangos</div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-3">
          <Button onClick={save} disabled={saving}>
            {saving ? "Guardando..." : "Guardar disponibilidad"}
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}
