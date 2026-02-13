"use client";

import { Container, Button, Row, Col, Card } from "react-bootstrap";

export default function HomePage() {
  return (
    <Container>
      <Row className="align-items-center py-5">
        <Col lg={7}>
          <h1 className="display-5 fw-bold">Reserva sesiones con tu entrenador</h1>
          <p className="lead text-secondary mt-3">
            Encuentra entrenadores, elige un servicio y reserva un hueco disponible en segundos.
          </p>
         <div className="d-flex gap-2 mt-4">
            <Button variant="primary" href="/coaches">
              Ver entrenadores
            </Button>
            <Button variant="outline-secondary" href="/auth/register">
              Crear cuenta
            </Button>
          </div>
        </Col>

        <Col lg={5} className="mt-4 mt-lg-0">
          <Card>
            <Card.Body>
              <Card.Title className="fw-semibold">Demo</Card.Title>
              <Card.Text className="text-secondary mb-0">
                Próximo paso: listado real de entrenadores desde la API.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-3 pb-5">
        <Col md={4}>
          <Card className="h-100">
            <Card.Body>
              <Card.Title>Servicios</Card.Title>
              <Card.Text className="text-secondary">
                Sesiones de 30–90 min, precios y descripción.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="h-100">
            <Card.Body>
              <Card.Title>Disponibilidad</Card.Title>
              <Card.Text className="text-secondary">
                Horarios semanales y slots generados automáticamente.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="h-100">
            <Card.Body>
              <Card.Title>Reservas</Card.Title>
              <Card.Text className="text-secondary">
                Reserva, evita solapes y cancela cuando lo necesites.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
