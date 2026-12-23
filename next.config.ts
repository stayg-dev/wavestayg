import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  // 한달살기 프로모션은 public/monthly 의 정적 페이지다. /monthly/ 로 열리게 한다.
  async rewrites() {
    return { beforeFiles: [{ source: "/monthly/", destination: "/monthly/index.html" }], afterFiles: [], fallback: [] };
  },
};

export default nextConfig;
