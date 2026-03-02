"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { Container, Card, Form, Button, Alert } from "react-bootstrap";

type AuthResponse = {
  token: string;
  user: { id: string; email: string; role: "coach" | "client" };
};

type ErrorResponse = {
  message?: string;
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = (await res.json().catch(() => ({}))) as Partial<AuthResponse> & ErrorResponse;

      if (!res.ok) throw new Error(data.message ?? "Error haciendo login");
      if (!data.token) throw new Error("Respuesta inválida del servidor (token) ");

      setToken(data.token, remember);
      router.push("/");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error haciendo login";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container style={{ maxWidth: 520 }} className="py-3">
      <Card>
        <Card.Body>
          <Card.Title className="fw-bold">Login</Card.Title>

          {error ? <Alert variant="danger">{error}</Alert> : null}

          <Form onSubmit={onSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
            </Form.Group>

            <Form.Check
              className="mb-3"
              type="checkbox"
              label="Recuérdame"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />

            <Button type="submit" disabled={loading}>
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}