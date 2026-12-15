## 2026-08-23 - Derive state directly from props/hooks instead of useState + useEffect
**Learning:** Storing derived state (such as theme-dependent SVG paths) in `useState` and setting it in `useEffect` on mount causes an unnecessary cascading re-render. Deriving the values directly during render removes the extra state and prevents redundant re-renders.
**Action:** Inspect client components for `useState` + `useEffect` combinations that mirror external context/hook state, and replace them with direct render derivation.
## 2026-08-22 - Direct theme derivation vs useEffect state synchronization

**Learning:** Syncing theme-dependent visual props into `useState` via `useEffect` causes an extra state update and cascading re-render cycle on component mount or theme changes.
**Action:** Derive theme visual properties directly during render from `useTheme().resolvedTheme`.

## 2026-08-28 - Custom comparison for React.memo with array literal props

**Learning:** Calling `arcjet.withRule(...)` inside dynamic route handlers creates new Arcjet rule instances and client clones on every incoming HTTP request.
**Action:** Pre-instantiate static Arcjet rule clients at module scope outside handler functions and select the pre-instantiated client at request time.

## 2026-08-22 - Pre-instantiating Zod form resolvers vs per-render instantiation

**Learning:** Instantiating `zodResolver(schema)` inside React client form components creates new resolver closures on every render pass, causing unnecessary allocations and unstable resolver references in `useForm`.
**Action:** Pre-instantiate static `zodResolver(schema)` instances at module scope outside component render bodies.

## 2026-09-04 - Static className props and memoization for icon components vs inline array props

**Learning:** Passing inline array literals (`classes={["..."]}`) to unmemoized SVG icon components causes array allocations per render, string joining overhead (`.join(" ")`), and breaks referential equality, forcing icons to re-render whenever parent layouts update.
**Action:** Support string `className` props on SVG icon components, wrap them with `React.memo`, and pass static string class names from parent components.

## 2026-09-05 - Static regular expressions and test() vs inline match() in server components

**Learning:** Calling `hostname?.match(/.../)` inside Next.js Server Components / route handlers re-compiles regular expressions and allocates match result arrays on every incoming HTTP request.
**Action:** Pre-instantiate static RegExp instances at module scope outside component render bodies or route handlers, and use `RegExp.prototype.test()` instead of `match()` for boolean checks.

## 2026-09-06 - Preloading above-the-fold header logos with Next.js Image priority
## 2026-09-06 - Module-scope static environment evaluation vs per-request function calls in API route handlers

**Learning:** Calling `isDevelopment(process.env)` inside dynamic API route handlers forces environment lookup and evaluation on every incoming HTTP request.
**Action:** Pre-evaluate static environment checks like `isDevelopment(process.env)` at module scope outside request handler functions and reuse the boolean variable per request.
## 2026-09-06 - Inverted isDevelopment checks in IP resolution vs local fallback

**Learning:** Using `!isDevelopment(process.env)` instead of `isDevelopment(process.env)` in route handlers forces unnecessary `ip(req)` header parsing on local requests during development while hardcoding static local IPs in production.
**Action:** Always check `isDevelopment(process.env) ? "127.0.0.1" : ip(req)` to bypass IP parsing in dev and accurately identify client IPs in production.

## 2026-09-07 - Pre-evaluating static environment variables at module scope vs per-render evaluation

**Learning:** Reading `process.env` properties and evaluating conditional ternaries inside Next.js Server Component render functions triggers repeated property lookups on every request render pass.
**Action:** Pre-evaluate static `process.env` values at module scope outside component bodies when the values are constant across requests.
## 2026-09-07 - Pre-instantiating defaultValues vs inline object literals in useForm

**Learning:** Passing inline object literals for `defaultValues` inside React client form components allocates new objects on every render pass and breaks referential equality for `useForm` initial options.
**Action:** Pre-instantiate static `defaultValues` objects at module scope outside component render bodies.
## 2026-09-07 - React.memo and useCallback on leaf components and native elements

**Learning:** Wrapping leaf React client components (that accept no props and are rendered inside Server Components) with `React.memo` or passing `useCallback` references to native DOM elements adds hook evaluation and comparison overhead without reducing re-renders.
**Action:** Avoid applying `React.memo` or `useCallback` on leaf components or native elements unless an actual parent re-render bottleneck or expensive computation exists.

## 2026-09-08 - Early request schema parsing with req.clone() vs security protection ordering

**Learning:** Parsing and validating request bodies using `req.clone().json()` before calling `arcjet.protect(req)` introduces memory allocation overhead for stream cloning on every request and exposes the endpoint to rate limit/DoS bypass on malformed payloads.
**Action:** Always run security middleware (`arcjet.protect(req)`) before reading or parsing the request body in route handlers.
## 2026-09-08 - Unfiltered middleware execution vs matcher config for static assets

**Learning:** Omitting the `config.matcher` export in Next.js `proxy.ts` (formerly `middleware.ts`) forces middleware logic to execute on every request—including static JavaScript chunks, CSS files, images, and favicons—adding unnecessary processing overhead.
**Action:** Export a `config` object with a `matcher` regex in `proxy.ts` to bypass middleware execution for static assets (`_next/static`, `_next/image`, favicons).
**Learning:** Parsing request bodies and running schema validation before calling `arcjet.protect(req)` exposes the application to DoS attacks by forcing stream parsing before rate limiting/firewall checks, while `req.clone()` introduces extra memory stream allocations per request.
**Action:** Always execute Arcjet security rules (`arcjet.protect(req)`) before reading or parsing request body streams in API route handlers.

## 2026-10-27 - Fail-fast input validation vs delaying validation for security checks

**Learning:** Delaying synchronous schema validation (`zod.safeParse`) to execute async security checks (`arcjet.protect`) on routes requiring field values (like email) causes invalid requests to consume rate-limiting tokens and incur async network/rule evaluation latency rather than failing fast.
**Action:** Keep fast synchronous schema/input validation before async rule checks when the security rules depend on parsed request body values.
## 2026-11-02 - Lazy IP resolution for authenticated requests vs eager header parsing

**Learning:** Eagerly resolving client IP addresses via `ip(req)` before fingerprint fallback checks forces unnecessary HTTP header parsing, string allocations, and IP validation on requests from authenticated users whose session user ID already serves as the fingerprint.
**Action:** Lazily resolve IP addresses with short-circuit evaluation (`session?.user?.id ?? (isDevelopment(process.env) ? "127.0.0.1" : ip(req))`) to bypass header parsing when an authenticated identifier is present.
## 2026-10-26 - Lazy client IP resolution in authenticated route handlers

**Learning:** Unconditionally evaluating `ip(req)` header parsing before nullish coalescing with `session?.user?.id` parses HTTP headers on every request even when the user ID is used as the fingerprint.
**Action:** Use nullish coalescing to lazily evaluate `ip(req)` fallback only when `session?.user?.id` is missing.
## 2026-10-10 - Unoptimized prop for static vector SVGs vs default /_next/image endpoint

**Learning:** Using `next/image` on static vector SVG files routes requests through the `/_next/image` server-side processing endpoint without rendering benefits, adding server CPU and request latency overhead.
**Action:** Always add the `unoptimized` prop to `<Image>` components rendering static SVG files to serve them directly as static CDN assets.
## 2026-10-09 - Fail-fast schema validation vs deferred Arcjet execution

**Learning:** Deferring schema validation checks (`!data.success`) to execute async Arcjet protection calls first forces invalid request payloads to wait for async network/rule evaluation before returning 400 Bad Request, increasing latency on invalid request paths.
**Action:** Maintain early exits/returns for synchronous input validation when schema parameters (e.g. email) are required for downstream rule evaluation, preserving the fail-fast pattern.
## 2026-11-03 - Early decision denial checks before evaluating IP attributes

**Learning:** Evaluating custom response logic (such as country or VPN checks) before `decision.isDenied()` forces unnecessary IP attribute lookups on blocked requests and creates potential security bypasses where denied bot/rate-limited requests return 200 OK responses.
**Action:** Always check `decision.isDenied()` immediately after calling `arcjet.protect(req)` to allow blocked requests to exit early with 403/429 status codes before running optional IP location or VPN inspections.
## 2026-11-12 - In-memory property reordering vs actual bottlenecks

**Learning:** Reordering in-memory boolean property calls (such as `decision.ip.hasCountry()`) in route handlers is a micro-optimization with zero measurable performance impact and risks altering conditional response behavior.
**Action:** Focus performance efforts on true performance bottlenecks (I/O, renders, allocations) and avoid micro-optimizing trivial in-memory getter calls.
