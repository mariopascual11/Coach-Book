"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { API_URL } from "@/lib/api";
import { Container, Row, Col, Card, Badge, ListGroup, Alert, Spinner } from "react-bootstrap";
import BookSlots from "@/components/BookSlots";

type Coach = {
  userId: string;
  displayName: string;
  bio?: string;
  location?: string;
  languages?: string[];
};

type Service = {
  _id: string;
  title: string;
  description?: string;
  durationMinutes: number;
  priceEUR: number;
};

export default function CoachDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [coach, setCoach] = useState<Coach | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      if (!id) return;

      setError("");
      setLoading(true);

      try {
        const res = await fetch(`${API_URL}/coaches/${id}`, { cache: "no-store" });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) throw new Error(data?.message ?? `Error ${res.status}`);

        setCoach(data.coach as Coach);
        setServices((data.services ?? []) as Service[]);
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "Error cargando entrenador";
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  return (
    <Container>
      {loading ? (
        <div className="d-flex align-items-center gap-2 text-secondary">
          <Spinner size="sm" /> Cargando...
        </div>
      ) : null}

      {error ? <Alert variant="danger">{error}</Alert> : null}

      {!loading && !error && coach ? (
        <Row className="g-3">
          <Col lg={7}>
            <Card>
              <Card.Body>
                <Card.Title className="fw-semibold">{coach.displayName}</Card.Title>
                {coach.location ? <div className="text-secondary mb-2">{coach.location}</div> : null}
                {coach.bio ? <Card.Text className="text-secondary">{coach.bio}</Card.Text> : null}
                <div className="d-flex gap-2 flex-wrap">
                  {(coach.languages ?? []).map((l) => (
                    <Badge key={l} bg="secondary">
                      {l}
                    </Badge>
                  ))}
                </div>
              </Card.Body>
            </Card>

            {services.length > 0 ? <BookSlots coachUserId={coach.userId} services={services} /> : null}
            {services.length === 0 ? <div className="text-secondary mt-3">Este coach aún no tiene servicios.</div> : null}
          </Col>

          <Col lg={5}>
            <Card>
              <Card.Body>
                <Card.Title className="fw-semibold">Servicios</Card.Title>
                <ListGroup className="mt-2">
                  {services.map((s) => (
                    <ListGroup.Item key={s._id}>
                      <div className="fw-semibold">{s.title}</div>
                      <div className="text-secondary small">
                        {s.durationMinutes} min · {s.priceEUR} €
                      </div>
                      {s.description ? <div className="text-secondary mt-1">{s.description}</div> : null}
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : null}
    </Container>
  );
}
