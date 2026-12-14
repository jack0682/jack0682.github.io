"use client";

import { createContext, useContext, type ReactNode } from "react";

const Labels = createContext({
  lang: "en",
  copyLink: "Copy link to this section",
  copyCode: "Copy code",
  copy: "copy",
  copied: "Copied",
  open: "Open figure in fullscreen",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  reset: "Reset zoom",
  fit: "fit",
  close: "Close fullscreen",
});

export function useReadingLabels() {
  return useContext(Labels);
}

export function ReadingLabels({ value, children }: {
  value: ReturnType<typeof useReadingLabels>;
  children: ReactNode;
}) {
  return <Labels.Provider value={value}>{children}</Labels.Provider>;
}
