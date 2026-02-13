"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { Container, Card, Form, Button, Alert } from "react-bootstrap";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"coach" | "client">("client");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role })
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data?.message ?? "Error registrando");

      setToken(data.token);
      router.push("/");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error haciendo login";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container style={{ maxWidth: 520 }}>
      <Card>
        <Card.Body>
          <Card.Title className="fw-bold">Registro</Card.Title>

          {error ? <Alert variant="danger">{error}</Alert> : null}

          <Form onSubmit={onSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                minLength={6}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Rol</Form.Label>
              <Form.Select value={role}onChange={(e) => setRole(e.target.value === "coach" ? "coach" : "client")}required>   

                <option value="client">Cliente</option>
                <option value="coach">Entrenador</option>
              </Form.Select>
            </Form.Group>

            <Button type="submit" disabled={loading}>
              {loading ? "Creando..." : "Crear cuenta"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}
