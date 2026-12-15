import { isDevelopment } from "@arcjet/env";
import * as nosecone from "@nosecone/next";

const noseconeConfig: nosecone.NoseconeOptions = {
  ...nosecone.defaults,
  contentSecurityPolicy: {
    ...nosecone.defaults.contentSecurityPolicy,
    directives: {
      ...nosecone.defaults.contentSecurityPolicy.directives,
      imgSrc: [
        ...nosecone.defaults.contentSecurityPolicy.directives.imgSrc,
        "https://vercel.com", // Deploy button
        "https://www.netlify.com", // Deploy button
      ],
      scriptSrc: [
        // We have to use unsafe-inline because next-themes and Vercel Analytics
        // do not support nonce
        // https://github.com/pacocoursey/next-themes/issues/106
        // https://github.com/vercel/analytics/issues/122
        //...nosecone.defaults.contentSecurityPolicy.directives.scriptSrc,
        "'self'",
        "'unsafe-inline'",
        "'unsafe-eval'",
        "https://plausible.io", // Analytics
      ],
      connectSrc: [
        ...nosecone.defaults.contentSecurityPolicy.directives.connectSrc,
        "https://plausible.io", // Analytics
      ],
      // We only set this in production because the server may be started
      // without HTTPS
      upgradeInsecureRequests: !isDevelopment(process.env),
    },
  },
  crossOriginEmbedderPolicy: {
    policy: "credentialless", // Allows embedding the deploy buttons
  },
} as const;

const noseconeMiddleware = nosecone.createMiddleware(
  process.env.VERCEL_ENV === "preview"
    ? nosecone.withVercelToolbar(noseconeConfig)
    : noseconeConfig,
);

// Skip security middleware for static assets and image optimization requests.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|favicon\\.png|favicon-light\\.png|.*\\.(?:css|js|svg|png|jpg|jpeg|gif|webp|avif|ico|woff|woff2|ttf)).*)",
  ],
};

export default noseconeMiddleware;
