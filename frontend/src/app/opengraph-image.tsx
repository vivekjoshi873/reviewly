import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "ReviewRadar — reviews that stay quiet until the diff is wrong";

export default function Og() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 72,
          background: "#0c0e12",
          color: "#ececec",
        }}
      >
        <div style={{ color: "#3DDC97", fontSize: 20, letterSpacing: 4 }}>REVIEWRADAR</div>
        <div style={{ marginTop: 24, fontSize: 56, lineHeight: 1.1, maxWidth: 900 }}>
          Reviews that stay quiet until a real added line is wrong.
        </div>
      </div>
    ),
    size,
  );
}
