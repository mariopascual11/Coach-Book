"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Card, Form } from "react-bootstrap";

type Msg = { role: "bot" | "user"; text: string };

const FAQ: { q: string; a: string }[] = [
  { q: "¿Cómo reservo una sesión?", a: "Ve a Entrenadores → elige un coach → selecciona un servicio y un horario disponible → Reservar." },
  { q: "¿Cómo cancelo una reserva?", a: "En tu panel de cliente (Mis reservas) puedes cancelar. El hueco vuelve a estar disponible." },
  { q: "Soy entrenador, ¿cómo publico servicios?", a: "En el Panel Coach puedes crear servicios y configurar disponibilidad. Cuando tengas servicios, apareces en el listado." },
  { q: "¿Qué hace CoachBook?", a: "CoachBook es una plataforma para reservar sesiones con entrenadores: servicios, disponibilidad y reservas sin solapes." }
];

function bestMatchAnswer(input: string) {
  const t = input.toLowerCase();
  if (t.includes("reserv")) return FAQ[0].a;
  if (t.includes("cancel")) return FAQ[1].a;
  if (t.includes("entren") || t.includes("coach") || t.includes("servicio")) return FAQ[2].a;
  return FAQ[3].a;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "bot", text: "Hola 👋 Soy CoachBot. ¿En qué puedo ayudarte?" }
  ]);

  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [msgs, open]);

  const quick = useMemo(() => FAQ.map((x) => x.q), []);

  function send() {
    const t = text.trim();
    if (!t) return;

    setMsgs((m) => [...m, { role: "user", text: t }]);
    setText("");

    const answer = bestMatchAnswer(t);
    setTimeout(() => {
      setMsgs((m) => [...m, { role: "bot", text: answer }]);
    }, 250);
  }

  return (
    <div style={{ position: "fixed", right: 20, bottom: 20, zIndex: 1050 }}>
      {open ? (
        <Card style={{ width: 340 }} className="shadow-lg">
          <Card.Header className="d-flex justify-content-between align-items-center">
            <div className="fw-semibold">CoachBot</div>
            <Button size="sm" variant="outline-secondary" onClick={() => setOpen(false)}>
              Cerrar
            </Button>
          </Card.Header>

          <Card.Body>
            <div
              ref={listRef}
              style={{ height: 260, overflowY: "auto" }}
              className="border rounded p-2"
            >
              {msgs.map((m, i) => (
                <div
                  key={i}
                  className={`d-flex mb-2 ${m.role === "user" ? "justify-content-end" : "justify-content-start"}`}
                >
                  <div
                    className={`px-2 py-1 rounded ${
                      m.role === "user" ? "bg-primary text-white" : "bg-light"
                    }`}
                    style={{ maxWidth: 250, whiteSpace: "pre-wrap" }}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-2 d-flex flex-wrap gap-2">
              {quick.slice(0, 3).map((q) => (
                <Button
                  key={q}
                  size="sm"
                  variant="outline-primary"
                  onClick={() => {
                    setText(q);
                    setTimeout(send, 0);
                  }}
                >
                  {q}
                </Button>
              ))}
            </div>

            <Form
              className="mt-3 d-flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <Form.Control
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escribe aquí…"
              />
              <Button type="submit">Enviar</Button>
            </Form>
          </Card.Body>
        </Card>
      ) : null}

      {!open ? (
        <Button className="shadow" onClick={() => setOpen(true)}>
          💬 Chat
        </Button>
      ) : null}
    </div>
  );
}