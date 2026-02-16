"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Badge, Card, Container, ListGroup, Spinner } from "react-bootstrap";
import { fetchMe, type MeUser } from "@/lib/me";
import { apiAuthDelete, apiAuthGet } from "@/lib/apiAuth";

type Booking = {
  _id: string;
  coachUserId: string;
  serviceId: string;
  date: string;
  start: string;
  end: string;
  status: "confirmed" | "cancelled";
  createdAt: string;
  coachDisplayName?: string;
  serviceTitle?: string;
};

export default function ClientDashboardPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    async function load() {
      setError("");
      setLoading(true);

      const user = await fetchMe();
      setMe(user);

      if (!user) {
        router.push("/auth/login");
        return;
      }
      if (user.role !== "client") {
        router.push("/");
        return;
      }

      try {
        const data = await apiAuthGet<{ bookings: Booking[] }>("/bookings/me");
        setBookings(data.bookings ?? []);
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "Error cargando reservas";
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [router]);

  async function cancelBooking(id: string) {
    setError("");
    try {
      await apiAuthDelete(`/bookings/${id}`);
      const data = await apiAuthGet<{ bookings: Booking[] }>("/bookings/me");
      setBookings(data.bookings ?? []);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Error cancelando";
      setError(message);
    }
  }

  return (
    <Container className="py-3" style={{ maxWidth: 900 }}>
      <h1 className="h3 fw-bold">Mis reservas</h1>
      {me ? <div className="text-secondary mb-3">{me.email}</div> : null}

      {loading ? (
        <div className="text-secondary d-flex gap-2 align-items-center">
          <Spinner size="sm" /> Cargando...
        </div>
      ) : null}

      {error ? <Alert variant="danger">{error}</Alert> : null}

      {!loading && !error ? (
        <Card>
          <Card.Body>
            <Card.Title className="fw-semibold">Últimas reservas</Card.Title>

            <ListGroup className="mt-2">
              {bookings.map((b) => (
                <ListGroup.Item key={b._id} className="d-flex justify-content-between align-items-start">
                  <div>
                    <div className="fw-semibold">
                      {b.date} · {b.start}-{b.end}
                    </div>
                    <div className="text-secondary small">Coach: {b.coachDisplayName ?? b.coachUserId}</div>
                    <div className="text-secondary small">Servicio: {b.serviceTitle ?? b.serviceId}</div>
                  </div>

                  <div className="d-flex flex-column align-items-end gap-2">
                    <Badge bg={b.status === "confirmed" ? "success" : "secondary"}>{b.status}</Badge>

                    {b.status === "confirmed" ? (
                      <button className="btn btn-outline-danger btn-sm" onClick={() => cancelBooking(b._id)}>
                        Cancelar
                      </button>
                    ) : null}
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>

            {bookings.length === 0 ? <div className="text-secondary mt-2">Aún no tienes reservas.</div> : null}
          </Card.Body>
        </Card>
      ) : null}
    </Container>
  );
}
