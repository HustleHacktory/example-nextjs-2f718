import { isDevelopment } from "@arcjet/env";
import ip from "@arcjet/ip";
import { type NextRequest, NextResponse } from "next/server";
import { formSchema } from "@/app/sensitive-info/schema";
import arcjet, { sensitiveInfo, shield } from "@/lib/arcjet";

// Add rules to the base Arcjet instance outside of the handler function
const aj = arcjet
  .withRule(
    // Arcjet's protectSignup rule is a combination of email validation, bot
    // protection and rate limiting. Each of these can also be used separately
    // on other routes e.g. rate limiting on a login route. See
    // https://docs.arcjet.com/get-started
    sensitiveInfo({
      mode: "LIVE", // Will block requests, use "DRY_RUN" to log only
      deny: ["CREDIT_CARD_NUMBER", "EMAIL"], // Deny requests with credit card numbers
    }),
  )
  // You can chain multiple rules, so we'll include shield
  .withRule(
    // Shield detects suspicious behavior, such as SQL injection and cross-site
    // scripting attacks.
    shield({
      mode: "LIVE",
    }),
  );

// Bolt Optimization: Pre-evaluate environment check at module scope to avoid
// accessing process.env and executing environment checks on every request.
// calling isDevelopment(process.env) on every incoming HTTP request.
const isDev = isDevelopment(process.env);

export async function POST(req: NextRequest) {
  // Next.js 15 doesn't provide the IP address in the request object so we use
  // the Arcjet utility package to parse the headers and find it. If we're
  // running in development mode, we'll use a local IP address.
  const userIp = isDev ? "127.0.0.1" : ip(req);
  // The protect method returns a decision object that contains information
  // about the request.
  const decision = await aj.protect(req, { fingerprint: userIp });

  console.log("Arcjet decision: ", decision);

  if (decision.isDenied()) {
    if (decision.reason.isSensitiveInfo()) {
      const message =
        "please do not include credit card numbers in your message.";

      return NextResponse.json(
        { message, reason: decision.reason },
        { status: 400 },
      );
    } else {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
  } else if (decision.isErrored()) {
    console.error("Arcjet error:", decision.reason);
    if (decision.reason.message === "[unauthenticated] invalid key") {
      return NextResponse.json(
        {
          message:
            "invalid Arcjet key. Is the ARCJET_KEY environment variable set?",
        },
        { status: 500 },
      );
    } else {
      return NextResponse.json(
        { message: `Internal server error: ${decision.reason.message}` },
        { status: 500 },
      );
    }
  }

  // Bolt Optimization: Safely attempt JSON body parsing in a try...catch block
  // to avoid uncaught SyntaxError exceptions on malformed JSON payloads, preventing
  // unnecessary 500 error stack creation overhead.
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json(
      { message: "invalid request" },
      { status: 400 },
    );
  }

  const data = formSchema.safeParse(json);

  if (!data.success) {
    const { error } = data;

    return NextResponse.json(
      { message: "invalid request", error },
      { status: 400 },
    );
  }

  return NextResponse.json({
    ok: true,
  });
}
