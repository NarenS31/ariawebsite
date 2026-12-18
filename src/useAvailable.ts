"use client";

import { useEffect, useState } from "react";

/** Asks the route on mount. False only when the route answers { available: false }; a failed check changes nothing. */
export function useAvailable(url: string) {
  const [available, setAvailable] = useState(true);
  useEffect(() => {
    let live = true;
    fetch(url, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (live && data && data.available === false) setAvailable(false); })
      .catch(() => {});
    return () => { live = false; };
  }, [url]);
  return available;
}
