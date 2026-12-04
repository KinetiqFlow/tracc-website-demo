import React from "react";
import { notFound } from "next/navigation";
import { GateRemoteForm } from "@/components/forms/GateRemoteForm";
import { GateAccessForm } from "@/components/forms/GateAccessForm";
import { HomeownerInfoForm } from "@/components/forms/HomeownerInfoForm";
import { PoolCardForm } from "@/components/forms/PoolCardForm";
import { PoolReservationForm } from "@/components/forms/PoolReservationForm";
import { ArcModificationForm } from "@/components/forms/ArcModificationForm";

const VALID_SLUGS = [
  "gate-remote",
  "gate-access",
  "pool-card",
  "pool-reservation",
  "arc-modification",
  "homeowner-info",
] as const;

export function generateStaticParams() {
  return VALID_SLUGS.map((slug) => ({ slug }));
}

export default async function ResidentServiceFormPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  switch (slug) {
    case "gate-remote":
      return <GateRemoteForm />;
    case "gate-access":
      return <GateAccessForm />;
    case "pool-card":
      return <PoolCardForm />;
    case "pool-reservation":
      return <PoolReservationForm />;
    case "arc-modification":
      return <ArcModificationForm />;
    case "homeowner-info":
      return <HomeownerInfoForm />;
    default:
      notFound();
  }
}
