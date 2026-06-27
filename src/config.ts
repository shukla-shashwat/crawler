export interface ApiTemplate {
  endpoint: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  description: string;
  options?: Record<string, { label: string; type: "boolean" | "string" | "number" }>;
  buildBody?: (url: string, options: Record<string, any>) => Record<string, any>;
}

export const apiTemplates: Record<string, ApiTemplate> = {
  content: {
    endpoint: "/content",
    method: "POST",
    description: "Extract content from a webpage",
    options: {
      includeHtml: { label: "Include HTML", type: "boolean" },
      includeLinks: { label: "Include Links", type: "boolean" },
    },
    buildBody: (url: string, options: Record<string, any>) => ({
      url,
      ...(options.includeHtml !== undefined && { includeHtml: options.includeHtml }),
      ...(options.includeLinks !== undefined && { includeLinks: options.includeLinks }),
    }),
  },

  screenshot: {
    endpoint: "/screenshot",
    method: "POST",
    description: "Take a screenshot of a webpage",
    options: {
      fullPage: { label: "Full Page", type: "boolean" },
      width: { label: "Width (px)", type: "number" },
      height: { label: "Height (px)", type: "number" },
    },
    buildBody: (url: string, options: Record<string, any>) => ({
      url,
      fullPage: options.fullPage ?? false,
      ...(options.width && { width: options.width }),
      ...(options.height && { height: options.height }),
    }),
  },

  markdown: {
    endpoint: "/markdown",
    method: "POST",
    description: "Convert webpage content to markdown",
    buildBody: (url: string) => ({ url }),
  },

  pdf: {
    endpoint: "/pdf",
    method: "POST",
    description: "Generate PDF from a webpage",
    buildBody: (url: string) => ({ url }),
  },

  crawl: {
    endpoint: "/crawl",
    method: "POST",
    description: "Crawl a website recursively",
    options: {
      depth: { label: "Depth (levels)", type: "number" },
      maxPages: { label: "Max Pages", type: "number" },
    },
    buildBody: (url: string, options: Record<string, any>) => ({
      url,
      ...(options.depth && { depth: options.depth }),
      ...(options.maxPages && { maxPages: options.maxPages }),
    }),
  },
};

export const featureList = Object.entries(apiTemplates).map(([key, config]) => ({
  id: key,
  label: key.charAt(0).toUpperCase() + key.slice(1),
  description: config.description,
}));
