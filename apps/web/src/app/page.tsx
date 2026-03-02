"use client";

import Link from "next/link";
import { Container, Button, Row, Col, Card } from "react-bootstrap";
import { useEffect, useState } from "react";
import { fetchMe, type MeUser } from "@/lib/me";
import FeaturedCoaches from "@/components/FeaturedCoaches";

function LinkButton({
  href,
  variant,
  children
}: {
  href: string;
  variant: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="text-decoration-none">
      <Button variant={variant}>{children}</Button>
    </Link>
  );
}

export default function HomePage() {
  const [me, setMe] = useState<MeUser | null>(null);

  useEffect(() => {
    async function load() {
      const user = await fetchMe();
      setMe(user);
    }
    load();
  }, []);

  return (
    <div>
      <div
        className="py-5"
        style={{
          background:
            "linear-gradient(90deg, rgba(15,23,42,1) 0%, rgba(17,24,39,1) 55%, rgba(2,132,199,1) 100%)"
        }}
      >
        <Container className="py-4">
          <Row className="align-items-center g-4">
            <Col lg={7} className="text-white">
              <div className="text-uppercase small opacity-75 mb-2">CoachBook</div>
              <h1 className="display-5 fw-bold">
                Entrena con profesionales.
                <br />
                Reserva en 30 segundos.
              </h1>
              <p className="lead opacity-75 mt-3">
                Encuentra entrenadores, elige un servicio y reserva un hueco disponible sin llamadas ni mensajes.
              </p>

              <div className="d-flex flex-wrap gap-2 mt-4">
                {!me ? (
                  <>
                    <LinkButton href="/coaches" variant="light">
                      Buscar entrenadores
                    </LinkButton>
                    <LinkButton href="/auth/register" variant="outline-light">
                      Crear cuenta
                    </LinkButton>
                  </>
                ) : me.role === "client" ? (
                  <>
                    <LinkButton href="/coaches" variant="light">
                      Buscar entrenadores
                    </LinkButton>
                    <LinkButton href="/dashboard/client" variant="outline-light">
                      Mis reservas
                    </LinkButton>
                  </>
                ) : (
                  <>
                    <LinkButton href="/dashboard/coach" variant="light">
                      Ir a mi panel
                    </LinkButton>
                    <LinkButton href="/dashboard/coach" variant="outline-light">
                      Gestionar agenda
                    </LinkButton>
                  </>
                )}
              </div>
            </Col>

            <Col lg={5}>
              <Card className="shadow-lg border-0">
                <Card.Body>
                  <Card.Title className="fw-bold">Cómo funciona</Card.Title>
                  <div className="text-secondary mt-3">
                    <div className="mb-2">✅ Elige entrenador y servicio</div>
                    <div className="mb-2">✅ Mira huecos disponibles</div>
                    <div className="mb-2">✅ Reserva y gestiona tus citas</div>
                  </div>

                  <div className="mt-3 d-grid gap-2">
                    <Link href="/coaches" className="text-decoration-none">
                      <Button variant="primary" className="w-100">
                        Ver entrenadores
                      </Button>
                    </Link>

                    {!me ? (
                      <Link href="/auth/register" className="text-decoration-none">
                        <Button variant="outline-secondary" className="w-100">
                          Soy entrenador / crear cuenta
                        </Button>
                      </Link>
                    ) : null}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

      <Container className="py-5">
        <Row className="g-3 mb-4">
          <Col md={4}>
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <Card.Title className="fw-semibold">Servicios claros</Card.Title>
                <Card.Text className="text-secondary">Duración, precio y descripción. Sin sorpresas.</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <Card.Title className="fw-semibold">Disponibilidad real</Card.Title>
                <Card.Text className="text-secondary">
                  Horarios semanales y slots generados automáticamente.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <Card.Title className="fw-semibold">Reservas y cancelaciones</Card.Title>
                <Card.Text className="text-secondary">
                  Evita solapes, cancela y vuelve a liberar huecos.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <div className="d-flex justify-content-between align-items-end mb-3">
          <div>
            <h2 className="h4 fw-bold mb-1">Entrenadores destacados</h2>
            <div className="text-secondary">Perfiles con servicios publicados.</div>
          </div>
          <Link href="/coaches" className="text-decoration-none">
            Ver todos →
          </Link>
        </div>

        <FeaturedCoaches />
      </Container>

      <div className="border-top py-4">
        <Container className="d-flex flex-wrap justify-content-between align-items-center gap-2 text-secondary small">
          <div>© {new Date().getFullYear()} CoachBook</div>
          <div className="d-flex gap-3">
            <span>Privacidad</span>
            <span>Términos</span>
            <span>Contacto</span>
          </div>
        </Container>
      </div>
    </div>
  );
}