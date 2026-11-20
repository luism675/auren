import { PortalClientePage } from "@/modules/portal/ui";

export default async function PortalTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <PortalClientePage token={token} />;
}
