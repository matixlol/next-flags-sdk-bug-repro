import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        backgroundColor: "#f0f0f0",
        fontSize: "48px",
        fontWeight: "bold",
      }}
    >
      <div>Flags SDK + OpenGraph Bug</div>
      <div
        style={{ fontSize: "24px", marginTop: "20px", fontWeight: "normal" }}
      >
        If you can see this image, the bug is NOT present
      </div>
    </div>,
    {
      ...size,
    },
  );
}
