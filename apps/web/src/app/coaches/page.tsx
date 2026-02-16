"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Container, Row, Col, Card, Badge, Alert, Spinner } from "react-bootstrap";
import { API_URL } from "@/lib/api";
import { fetchMe } from "@/lib/me";

type Coach = {
  userId: string;
  displayName: string;
  bio?: string;
  location?: string;
  languages?: string[];
};

export default function CoachesPage() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    async function load() {
      setError("");
      setLoading(true);

      try {
        const me = await fetchMe();

        if (me?.role === "coach") {
          setBlocked(true);
          setLoading(false);
          return;
        }

        const res = await fetch(`${API_URL}/coaches`, { cache: "no-store" });
        if (!res.ok) throw new Error(`Error ${res.status}`);

        const data = (await res.json()) as { coaches: Coach[] };
        setCoaches(data.coaches ?? []);
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "Error cargando entrenadores";
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  if (blocked) {
    return (
      <Container>
        <Alert variant="warning">
          Esta sección no está disponible para cuentas de entrenador.
        </Alert>
      </Container>
    );
  }

  return (
    <Container>
      <h1 className="h3 fw-bold mb-3">Entrenadores</h1>

      {loading ? (
        <div className="d-flex align-items-center gap-2 text-secondary">
          <Spinner size="sm" /> Cargando...
        </div>
      ) : null}

      {error ? <Alert variant="danger">{error}</Alert> : null}

      <Row className="g-3">
        {coaches.map((c) => (
          <Col key={c.userId} md={6} lg={4}>
            <Card className="h-100">
              <Card.Body>
                <Card.Title className="fw-semibold">{c.displayName}</Card.Title>
                {c.location ? <div className="text-secondary mb-2">{c.location}</div> : null}
                {c.bio ? <Card.Text className="text-secondary">{c.bio}</Card.Text> : null}

                <div className="d-flex gap-2 flex-wrap">
                  {(c.languages ?? []).map((l) => (
                    <Badge key={l} bg="secondary">
                      {l}
                    </Badge>
                  ))}
                </div>
              </Card.Body>

              <Card.Footer className="bg-white">
                {c.userId ? (
                  <Link href={`/coaches/${c.userId}`} className="text-decoration-none">
                    Ver perfil →
                  </Link>
                ) : (
                  <span className="text-danger">Falta userId</span>
                )}
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>

      {!loading && !error && coaches.length === 0 ? (
        <div className="text-secondary mt-3">No hay entrenadores aún.</div>
      ) : null}
    </Container>
  );
}
