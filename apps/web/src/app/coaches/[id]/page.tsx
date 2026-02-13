import { Container, Row, Col, Card, ListGroup, Badge } from "react-bootstrap";
import { apiGet } from "@/lib/api";
import SlotsPicker from "@/components/SlotsPicker";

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

export default async function CoachDetailPage({ params }: { params: { id: string } }) {
  const data = await apiGet<{ coach: Coach; services: Service[] }>(`/coaches/${params.id}`);
  const coach = data.coach;
  const services = data.services ?? [];
  const firstService = services[0];

  return (
    <Container>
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

          {firstService ? <SlotsPicker coachUserId={coach.userId} serviceId={firstService._id} /> : null}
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
                {services.length === 0 ? <div className="text-secondary">Sin servicios todavía.</div> : null}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
