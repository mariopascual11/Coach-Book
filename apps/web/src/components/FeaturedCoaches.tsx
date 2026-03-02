"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Alert, Badge, Card, Col, Row, Spinner } from "react-bootstrap";
import { API_URL } from "@/lib/api";

type Coach = {
  userId: string;
  displayName: string;
  bio?: string;
  location?: string;
  languages?: string[];
  servicesCount?: number;
};

export default function FeaturedCoaches() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/coaches`, { cache: "no-store" });
        const data = (await res.json().catch(() => ({}))) as { coaches?: Coach[]; message?: string };
        if (!res.ok) throw new Error(data.message ?? `Error ${res.status}`);

        setCoaches((data.coaches ?? []).slice(0, 6));
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Error cargando entrenadores");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="text-secondary d-flex align-items-center gap-2">
        <Spinner size="sm" /> Cargando entrenadores...
      </div>
    );
  }

  if (error) return <Alert variant="danger">{error}</Alert>;
  if (coaches.length === 0) return <div className="text-secondary">Aún no hay entrenadores publicados.</div>;

  return (
    <Row className="g-3">
      {coaches.map((c) => (
        <Col key={c.userId} md={6} lg={4}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <Card.Title className="fw-semibold d-flex justify-content-between align-items-start">
                <span>{c.displayName}</span>
                {typeof c.servicesCount === "number" ? (
                  <Badge bg="primary">{c.servicesCount} servicios</Badge>
                ) : null}
              </Card.Title>

              {c.location ? <div className="text-secondary mb-2">{c.location}</div> : null}
              {c.bio ? <Card.Text className="text-secondary">{c.bio}</Card.Text> : null}

              <div className="d-flex gap-2 flex-wrap">
                {(c.languages ?? []).slice(0, 3).map((l) => (
                  <Badge key={l} bg="secondary">
                    {l}
                  </Badge>
                ))}
              </div>
            </Card.Body>

            <Card.Footer className="bg-white">
              <Link href={`/coaches/${c.userId}`} className="text-decoration-none">
                Ver perfil →
              </Link>
            </Card.Footer>
          </Card>
        </Col>
      ))}
    </Row>
  );
}