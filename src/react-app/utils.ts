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

  const curl = `curl -X POST '${baseUrl}' \\
  -H 'Authorization: Bearer ${token}' \\
  -H 'Content-Type: application/json' \\
  -d '${JSON.stringify(body, null, 2)}'`;

  return curl;
}

function getEndpoint(type: string): string {
  const endpoints: Record<string, string> = {
    content: "/browser-rendering/content",
    screenshot: "/browser-rendering/screenshot",
    markdown: "/browser-rendering/markdown",
    pdf: "/browser-rendering/pdf",
  };
  return endpoints[type] || "/browser-rendering/content";
}

function buildRequestBody(type: string, url: string, options: Record<string, any>): Record<string, any> {
  const baseBody = { url };

  switch (type) {
    case "content":
      return baseBody;
      
    case "screenshot":
      return {
        url,
        screenshotOptions: {
          ...(options.omitBackground !== undefined && { omitBackground: options.omitBackground }),
          ...(options.width && { width: options.width }),
          ...(options.height && { height: options.height }),
        },
      };
      
    case "pdf":
      return {
        url,
        ...(options.landscape && { landscape: options.landscape }),
        ...(options.printBackground && { printBackground: options.printBackground }),
      };
      
    case "markdown":
      return baseBody;

    case "snapshot":
      return {
        url,
        ...(options || {}),
      };

    case "scrape":
      return {
        url,
        ...(options || {}),
      };

    case "json":
      return {
        url,
        ...(options || {}),
      };

    case "links":
      return baseBody;

    case "crawl":
      return baseBody;
      
    default:
      return baseBody;
  }
}
