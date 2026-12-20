import { backend } from "@/lib/api";

type Context = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, { params }: Context) {
  const path = (await params).path.map(encodeURIComponent).join("/");
  const url = new URL(request.url);
  const isCatalog =
    /^(health|stats|categories|states|offices\/nearby|schemes(?:\/[a-z0-9-]+)?|voice\/capabilities)$/.test(
      path
    );
  const isProfile =
    path === "eligibility/check" && request.method === "POST";
  const isVoicePost =
    /^voice\/(converse|speak|transcribe)$/.test(path) &&
    request.method === "POST";

  if (!(isCatalog && request.method === "GET") && !isProfile && !isVoicePost) {
    return Response.json({ detail: "Endpoint not found." }, { status: 404 });
  }

  try {
    const isMultipart = path === "voice/transcribe";
    const headers: Record<string, string> = {};
    const forwardedFor =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip");
    if (forwardedFor) {
      headers["x-forwarded-for"] = forwardedFor;
    }
    let body: BodyInit | undefined;

    if (isProfile || (isVoicePost && !isMultipart)) {
      headers["Content-Type"] = "application/json";
      body = await request.text();
    } else if (isMultipart) {
      const contentType = request.headers.get("content-type");
      if (contentType) headers["Content-Type"] = contentType;
      body = await request.arrayBuffer();
    }

    const timeoutMs =
      isVoicePost || path === "offices/nearby" ? 25000 : 10000;
    const response = await fetch(backend() + "/api/" + path + url.search, {
      method: request.method,
      body,
      headers: Object.keys(headers).length ? headers : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });

    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return Response.json(
      { detail: "The scheme service is unavailable. Please try again." },
      { status: 503 }
    );
  }
}

export { proxy as GET, proxy as POST };
