import { VenueDetailClient } from "@/components/VenueDetailClient";

export default async function VenuePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VenueDetailClient venueId={id} />;
}
