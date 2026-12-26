import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: "#141312",
          color: "#FBF9F5",
          display: "flex",
          fontFamily: "serif",
          fontSize: 42,
          height: "100%",
          justifyContent: "center",
          lineHeight: 1,
          width: "100%",
        }}
      >
        É
      </div>
    ),
    size
  );
}
