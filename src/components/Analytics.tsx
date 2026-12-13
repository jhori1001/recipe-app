"use client";

import { useEffect } from "react";
import { captureUtm } from "@/lib/analytics";

/** 流入元（UTM）の記録。GA4 のタグ本体は layout.tsx の <head> に GoogleTag として置く */
export function Analytics() {
  useEffect(() => {
    captureUtm();
  }, []);
  return null;
}

