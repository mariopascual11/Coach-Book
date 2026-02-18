"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Container, Spinner } from "react-bootstrap";
import { fetchMe, type MeUser } from "@/lib/me";
import ServicesManager from "@/components/ServicesManager";
import AvailabilityManager from "@/components/AvailabilityManager";
import CoachProfileManager from "@/components/CoachProfileManager";
import CoachAgenda from "@/components/CoachAgenda";

export default function CoachDashboardPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const user = await fetchMe();
      setMe(user);
      setLoading(false);

      if (!user) router.push("/auth/login");
      else if (user.role !== "coach") router.push("/");
    }
    load();
  }, [router]);

  if (loading) {
    return (
      <Container className="py-4 text-secondary d-flex gap-2 align-items-center">
        <Spinner size="sm" /> Cargando...
      </Container>
    );
  }

  if (!me) return null;

  return (
  <Container className="py-3">
    <h1 className="h3 fw-bold">Panel Coach</h1>
    <div className="text-secondary mb-3">{me.email}</div>
    <CoachProfileManager />
    <ServicesManager />
    <AvailabilityManager />
    <CoachAgenda />
  </Container>
    );
}
