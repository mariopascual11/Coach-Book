"use client";

import Link from "next/link";
import { Container, Nav, Navbar } from "react-bootstrap";

export default function AppNavbar() {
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
            <Nav.Link as={Link} href="/auth/login">
              Login
            </Nav.Link>
            <Nav.Link as={Link} href="/auth/register">
              Registro
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
