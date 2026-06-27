export interface ApiTemplate {
  endpoint: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  description: string;
  options?: Record<string, { label: string; type: "boolean" | "string" | "number" }>;
  buildBody?: (url: string, options: Record<string, any>) => Record<string, any>;
}

export const apiTemplates: Record<string, ApiTemplate> = {
  content: {
    endpoint: "/browser-rendering/content",
    method: "POST",
    description: "Extract rendered HTML from a webpage",
    buildBody: (url: string) => ({ url }),
  },

  screenshot: {
    endpoint: "/browser-rendering/screenshot",
    method: "POST",
    description: "Take a screenshot of a webpage or HTML",
    options: {
      omitBackground: { label: "Omit Background", type: "boolean" },
      width: { label: "Width (px)", type: "number" },
      height: { label: "Height (px)", type: "number" },
    },
    buildBody: (url: string, options: Record<string, any>) => ({
      url,
      screenshotOptions: {
        ...(options.omitBackground !== undefined && { omitBackground: options.omitBackground }),
        ...(options.width && { width: options.width }),
        ...(options.height && { height: options.height }),
      },
    }),
  },

  markdown: {
    endpoint: "/browser-rendering/markdown",
    method: "POST",
    description: "Convert webpage content to markdown",
    buildBody: (url: string) => ({ url }),
  },

  pdf: {
    endpoint: "/browser-rendering/pdf",
    method: "POST",
    description: "Generate PDF from a webpage",
    options: {
      landscape: { label: "Landscape", type: "boolean" },
      printBackground: { label: "Print Background", type: "boolean" },
    },
    buildBody: (url: string, options: Record<string, any>) => ({
      url,
      ...(options.landscape && { landscape: options.landscape }),
      ...(options.printBackground && { printBackground: options.printBackground }),
    }),
  },

  snapshot: {
    endpoint: "/browser-rendering/snapshot",
    method: "POST",
    description: "Take a webpage snapshot (screenshot + html)",
    buildBody: (url: string, options: Record<string, any>) => ({ url, ...(options || {}) }),
  },

  scrape: {
    endpoint: "/browser-rendering/scrape",
    method: "POST",
    description: "Scrape specific HTML elements",
    options: {
      // elements should be added via UI if needed
    },
    buildBody: (url: string, options: Record<string, any>) => ({ url, ...(options || {}) }),
  },

  json: {
    endpoint: "/browser-rendering/json",
    method: "POST",
    description: "Ask an AI to return structured JSON about a page (prompt required)",
    options: {
      prompt: { label: "Prompt", type: "string" },
    },
    buildBody: (url: string, options: Record<string, any>) => ({ url, ...(options || {}) }),
  },

  links: {
    endpoint: "/browser-rendering/links",
    method: "POST",
    description: "Retrieve links from a webpage",
    buildBody: (url: string) => ({ url }),
  },

  crawl: {
    endpoint: "/browser-rendering/crawl",
    method: "POST",
    description: "Crawl a website and return results or a crawl id",
    buildBody: (url: string) => ({ url }),
  },
};

export const featureList = Object.entries(apiTemplates).map(([key, config]) => ({
  id: key,
  label: key.charAt(0).toUpperCase() + key.slice(1),
  description: config.description,
}));
