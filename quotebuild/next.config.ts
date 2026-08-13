import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The PDF renderer reads font files from disk at request time (see
  // src/lib/pdf/quotation-pdf.tsx); make sure serverless deploys keep them.
  outputFileTracingIncludes: {
    "/quotations/*/pdf": ["src/lib/pdf/fonts/**/*"],
    "/quote/*/pdf": ["src/lib/pdf/fonts/**/*"],
  },
};

export default nextConfig;
