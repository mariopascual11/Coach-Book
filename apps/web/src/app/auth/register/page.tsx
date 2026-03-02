"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { Container, Card, Form, Button, Alert, Row, Col } from "react-bootstrap";

type AuthResponse = {
  token: string;
  user: { id: string; email: string; role: "coach" | "client" };
};

type ErrorResponse = {
  message?: string;
};

type CoachProfilePayload = {
  displayName: string;
  bio?: string;
  location?: string;
  languages?: string[];
};

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"coach" | "client">("client");

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [languages, setLanguages] = useState("es,en");

  const [remember, setRemember] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden");
        setLoading(false);
        return;
      }

      const body: {
        email: string;
        password: string;
        role: "coach" | "client";
        coachProfile?: CoachProfilePayload;
      } = { email, password, role };

      if (role === "coach") {
        if (!displayName.trim()) {
          setError("El nombre público es obligatorio para entrenador");
          setLoading(false);
          return;
        }

        body.coachProfile = {
          displayName: displayName.trim(),
          bio,
          location,
          languages: languages
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
        };
      }

      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = (await res.json().catch(() => ({}))) as Partial<AuthResponse> & ErrorResponse;

      if (!res.ok) throw new Error(data.message ?? "Error registrando");
      if (!data.token) throw new Error("Respuesta inválida del servidor (token)");

      setToken(data.token, remember);
      router.push("/");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error registrando";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container style={{ maxWidth: 720 }} className="py-3">
      <Card>
        <Card.Body>
          <Card.Title className="fw-bold">Registro</Card.Title>

          {error ? <Alert variant="danger">{error}</Alert> : null}

          <Form onSubmit={onSubmit}>
            <Row className="g-2">
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Rol</Form.Label>
                  <Form.Select
                    value={role}
                    onChange={(e) => setRole(e.target.value === "coach" ? "coach" : "client")}
                    required
                  >
                    <option value="client">Cliente</option>
                    <option value="coach">Entrenador</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6}>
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
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Repite password</Form.Label>
                  <Form.Control
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    type="password"
                    required
                    minLength={6}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Check
              className="mb-3"
              type="checkbox"
              label="Recuérdame"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />

            {role === "coach" ? (
              <>
                <hr />
                <div className="fw-semibold mb-2">Perfil público del entrenador</div>

                <Row className="g-2">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Nombre público</Form.Label>
                      <Form.Control value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Ubicación</Form.Label>
                      <Form.Control value={location} onChange={(e) => setLocation(e.target.value)} />
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group className="mb-3">
                      <Form.Label>Bio</Form.Label>
                      <Form.Control as="textarea" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group className="mb-3">
                      <Form.Label>Idiomas (separados por coma)</Form.Label>
                      <Form.Control value={languages} onChange={(e) => setLanguages(e.target.value)} />
                    </Form.Group>
                  </Col>
                </Row>
              </>
            ) : null}

            <Button type="submit" disabled={loading}>
              {loading ? "Creando..." : "Crear cuenta"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}