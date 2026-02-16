"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Card, Form, Row, Col, Spinner } from "react-bootstrap";
import { apiAuthGet, apiAuthPut } from "@/lib/apiAuth";

type Profile = {
  displayName: string;
  bio?: string;
  location?: string;
  languages?: string[];
};

export default function CoachProfileManager() {
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [languages, setLanguages] = useState("es,en");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      setSuccess("");
      setLoading(true);
      try {
        const data = await apiAuthGet<{ profile: Profile }>("/coach/profile");
        const p = data.profile;
        setDisplayName(p.displayName ?? "");
        setBio(p.bio ?? "");
        setLocation(p.location ?? "");
        setLanguages((p.languages ?? []).join(","));
      } catch {
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function save() {
    setError("");
    setSuccess("");

    if (!displayName.trim()) {
      setError("El nombre público es obligatorio");
      return;
    }

    setSaving(true);
    try {
      await apiAuthPut("/coach/profile", {
        displayName: displayName.trim(),
        bio,
        location,
        languages: languages
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
      });

      setSuccess("Perfil guardado");
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Error guardando perfil";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="mb-3">
      <Card.Body>
        <Card.Title className="fw-bold">Perfil público</Card.Title>

        {loading ? (
          <div className="text-secondary d-flex align-items-center gap-2">
            <Spinner size="sm" /> Cargando...
          </div>
        ) : null}

        {error ? <Alert variant="danger">{error}</Alert> : null}
        {success ? <Alert variant="success">{success}</Alert> : null}

        <Row className="g-2">
          <Col md={6}>
            <Form.Group className="mb-2">
              <Form.Label>Nombre público</Form.Label>
              <Form.Control value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group className="mb-2">
              <Form.Label>Ubicación</Form.Label>
              <Form.Control value={location} onChange={(e) => setLocation(e.target.value)} />
            </Form.Group>
          </Col>

          <Col md={12}>
            <Form.Group className="mb-2">
              <Form.Label>Bio</Form.Label>
              <Form.Control as="textarea" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
            </Form.Group>
          </Col>

          <Col md={12}>
            <Form.Group className="mb-2">
              <Form.Label>Idiomas (coma)</Form.Label>
              <Form.Control value={languages} onChange={(e) => setLanguages(e.target.value)} />
            </Form.Group>
          </Col>
        </Row>

        <Button onClick={save} disabled={saving}>
          {saving ? "Guardando..." : "Guardar perfil"}
        </Button>
      </Card.Body>
    </Card>
  );
}
