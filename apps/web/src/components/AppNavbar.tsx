"use client";

import { useMemo } from "react";
import { clearToken, getToken } from "@/lib/auth";
import Link from "next/link";
import { Container, Nav, Navbar } from "react-bootstrap";

export default function AppNavbar() {
 const hasToken = useMemo(() => !!getToken(), []);

  return (
    <Navbar expand="lg" bg="dark" data-bs-theme="dark">
      <Container>
        <Navbar.Brand as={Link} href="/">
          CoachBook
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} href="/coaches">
              Entrenadores
            </Nav.Link>
          </Nav>

          <Nav>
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
