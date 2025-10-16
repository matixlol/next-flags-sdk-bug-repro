"use client";

import { useEffect, useState } from "react";

export default function OgImageDisplay() {
  const [ogImageUrl, setOgImageUrl] = useState<string>("Loading...");

  useEffect(() => {
    // Parse the og:image meta tag and display it
    const ogImageMeta = document.querySelector('meta[property="og:image"]');
    const url = ogImageMeta ? ogImageMeta.getAttribute("content") : "Not found";
    setOgImageUrl(url || "Not found");
  }, []);

  return (
    <div
      style={{
        padding: "1rem",
        backgroundColor: "#f5f5f5",
        border: "1px solid #ddd",
        borderRadius: "4px",
        fontFamily: "monospace",
        wordBreak: "break-all",
      }}
    >
      {ogImageUrl}
    </div>
  );
}
