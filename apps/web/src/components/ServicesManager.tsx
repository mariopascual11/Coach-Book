"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Card, Col, Form, ListGroup, Row, Spinner } from "react-bootstrap";
import { apiAuthDelete, apiAuthGet, apiAuthPost } from "@/lib/apiAuth";

type Service = {
  _id: string;
  title: string;
  description?: string;
  durationMinutes: number;
  priceEUR: number;
};

export default function ServicesManager() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [priceEUR, setPriceEUR] = useState(35);

  async function load() {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const data = await apiAuthGet<{ services: Service[] }>("/coach/services");
      setServices(data.services ?? []);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Error cargando servicios";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createService() {
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("El título es obligatorio");
      return;
    }

    setSaving(true);
    try {
      await apiAuthPost("/coach/services", {
        title,
        description,
        durationMinutes,
        priceEUR
      });

      setTitle("");
      setDescription("");
      setDurationMinutes(60);
      setPriceEUR(35);

      setSuccess("Servicio creado");
      await load();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Error creando servicio";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  async function removeService(id: string) {
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await apiAuthDelete(`/coach/services/${id}`);
      setSuccess("Servicio eliminado");
      await load();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Error eliminando servicio";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="mb-3">
      <Card.Body>
        <Card.Title className="fw-bold">Servicios</Card.Title>

        {error ? <Alert variant="danger">{error}</Alert> : null}
        {success ? <Alert variant="success">{success}</Alert> : null}

        <Row className="g-2">
          <Col md={6}>
            <Form.Group className="mb-2">
              <Form.Label>Título</Form.Label>
              <Form.Control value={title} onChange={(e) => setTitle(e.target.value)} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Duración (min)</Form.Label>
              <Form.Control
                type="number"
                min={15}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
              />
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group className="mb-2">
              <Form.Label>Precio (€)</Form.Label>
              <Form.Control
                type="number"
                min={0}
                value={priceEUR}
                onChange={(e) => setPriceEUR(Number(e.target.value))}
              />
            </Form.Group>
          </Col>
        </Row>

        <div className="mt-2">
          <Button onClick={createService} disabled={saving}>
            {saving ? "Guardando..." : "Crear servicio"}
          </Button>
        </div>

        <hr />

        {loading ? (
          <div className="text-secondary d-flex align-items-center gap-2">
            <Spinner size="sm" /> Cargando...
          </div>
        ) : null}

        <ListGroup>
          {services.map((s) => (
            <ListGroup.Item key={s._id} className="d-flex justify-content-between align-items-start">
              <div>
                <div className="fw-semibold">{s.title}</div>
                <div className="text-secondary small">
                  {s.durationMinutes} min · {s.priceEUR} €
                </div>
                {s.description ? <div className="text-secondary mt-1">{s.description}</div> : null}
              </div>

              <Button variant="outline-danger" size="sm" onClick={() => removeService(s._id)} disabled={saving}>
                Borrar
              </Button>
            </ListGroup.Item>
          ))}
        </ListGroup>

        {!loading && services.length === 0 ? <div className="text-secondary mt-2">No hay servicios.</div> : null}
      </Card.Body>
    </Card>
  );
}
