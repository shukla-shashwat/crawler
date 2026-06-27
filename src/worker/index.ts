import { Hono } from "hono";
import axios from "axios";

const app = new Hono<{ Bindings: Env }>();

app.get("/api/", (c) => c.json({ name: "Cloudflare" }));

app.post("/api/run", async (c) => {
	try {
		const { accountId, token, type, url, options } = await c.req.json();

		if (!accountId || !token || !type || !url) {
			return c.json({ error: "Missing required fields" }, 400);
		}

		const endpoint = getEndpoint(type);
		const body = buildRequestBody(type, url, options);

		const response = await axios({
			method: "POST",
			url: `https://api.cloudflare.com/client/v4/accounts/${accountId}${endpoint}`,
			headers: {
				Authorization: `Bearer ${token}`,
				"Content-Type": "application/json",
			},
			data: body,
		});

		return c.json(response.data);
	} catch (err: any) {
		console.error("API Error:", err);
		const errorMessage = err.response?.data?.errors?.[0]?.message 
			|| err.response?.data?.error 
			|| err.response?.data?.message
			|| err.message 
			|| "Unknown error";
		return c.json({ error: errorMessage }, err.response?.status || 500);
	}
});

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
			
		default:
			return baseBody;
	}
}

export default app;
