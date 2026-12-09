import { connection } from "next/server";
import Nav from "@/components/Nav";
import { getOpenRounds, getTracks } from "@/lib/api";

/**
 * Nav with Tracks and Join only while there is something behind them: a shown track, an open round.
 * An API error hides the tab; the rest of the page still renders.
 * Per request: builds have no API_URL, and a round opens by date, with nothing written.
 */
export default async function SiteNav() {
  await connection();
  const [tracks, rounds] = await Promise.all([hasAny(getTracks), hasAny(getOpenRounds)]);
  return <Nav hidden={[...(tracks ? [] : ["/tracks"]), ...(rounds ? [] : ["/join"])]} />;
}

function hasAny(get: () => Promise<unknown[]>): Promise<boolean> {
  return get().then(
    (list) => list.length > 0,
    (error) => {
      // Without this, a broken API looks the same as "nothing to show".
      console.error("SiteNav: tab hidden", error);
      return false;
    },
  );
}
