import Link from "next/link";
import { Container, Row, Col, Card, Badge } from "react-bootstrap";
import { apiGet } from "@/lib/api";

type Coach = {
  userId: string;
  displayName: string;
  bio?: string;
  location?: string;
  languages?: string[];
};

export default async function CoachesPage() {
  const data = await apiGet<{ coaches: Coach[] }>("/coaches");
  const coaches = data.coaches ?? [];

  return (
    <Container>
      <h1 className="h3 fw-bold mb-3">Entrenadores</h1>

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
                <Link href={`/coaches/${c.userId}`} className="text-decoration-none">
                  Ver perfil →
                </Link>
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}
