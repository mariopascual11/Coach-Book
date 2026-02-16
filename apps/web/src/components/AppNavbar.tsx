"use client";

import { useEffect, useState } from "react";
import { clearToken, getToken } from "@/lib/auth";
import Link from "next/link";
import { Container, Nav, Navbar } from "react-bootstrap";
import { fetchMe, type MeUser } from "@/lib/me";

export default function AppNavbar() {
   const [me, setMe] = useState<MeUser | null>(null);
   const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
  async function sync() {
  const token = getToken();
  setHasToken(!!token);

  if (!token) {
    setMe(null);
    return;
  }

  const user = await fetchMe();
  setMe(user);
  }

    sync();
    window.addEventListener("auth-changed", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("auth-changed", sync);
      window.removeEventListener("storage", sync);
    };
    }, []);


  return (
    <Navbar expand="lg" bg="dark" data-bs-theme="dark">
      <Container>
        <Navbar.Brand as={Link} href="/">
          CoachBook
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            {me?.role !== "coach" ? (
                <Nav.Link as={Link} href="/coaches">
                Entrenadores
                </Nav.Link>
            ) : null}

            {me?.role === "coach" ? (
                <Nav.Link as={Link} href="/dashboard/coach">
                Panel Coach
                </Nav.Link>
            ) : null}

            {me?.role === "client" ? (
                <Nav.Link as={Link} href="/dashboard/client">
                Mis reservas
                </Nav.Link>
            ) : null}
            </Nav>
          <Nav>
            {me ? (
            <span className="navbar-text text-light me-3">
                {me.email} · {me.role}
            </span>
            ) : null}
            {hasToken ? (
              <Nav.Link
                    href="#"
                    onClick={(e) => {
                        e.preventDefault();
                        clearToken();
                        window.location.href = "/";
                    }}
                    >
                    Cerrar sesión
                </Nav.Link>
            ) : (
              <>
                <Nav.Link as={Link} href="/auth/login">
                  Login
                </Nav.Link>
                <Nav.Link as={Link} href="/auth/register">
                  Registro
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
