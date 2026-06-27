export function buildCurl({
  accountId,
  token,
  type,
  url,
  options,
}: {
  accountId: string;
  token: string;
  type: string;
  url: string;
  options: Record<string, any>;
}): string {
  const baseUrl = `https://api.cloudflare.com/client/v4/accounts/${accountId}${getEndpoint(type)}`;
  const body = buildRequestBody(type, url, options);

  const curl = `curl -X POST "${baseUrl}" \\
  -H "Authorization: Bearer ${token}" \\
  -H "Content-Type: application/json" \\
  --data '${JSON.stringify(body, null, 2)}'`;

  return curl;
}

function getEndpoint(type: string): string {
  const endpoints: Record<string, string> = {
    content: "/content",
    screenshot: "/screenshot",
    markdown: "/markdown",
    pdf: "/pdf",
    crawl: "/crawl",
  };
  return endpoints[type] || "/content";
}

function buildRequestBody(type: string, url: string, options: Record<string, any>): Record<string, any> {
  const baseBody = { url };

  switch (type) {
    case "content":
      return {
        ...baseBody,
        ...(options.includeHtml !== undefined && { includeHtml: options.includeHtml }),
        ...(options.includeLinks !== undefined && { includeLinks: options.includeLinks }),
      };
    case "screenshot":
      return {
        ...baseBody,
        fullPage: options.fullPage ?? false,
        ...(options.width && { width: options.width }),
        ...(options.height && { height: options.height }),
      };
    case "crawl":
      return {
        ...baseBody,
        ...(options.depth && { depth: options.depth }),
        ...(options.maxPages && { maxPages: options.maxPages }),
      };
    default:
      return baseBody;
  }
}
