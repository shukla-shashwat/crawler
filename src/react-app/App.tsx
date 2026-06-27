import { useStore } from "./store";
import { apiTemplates, featureList } from "./config";
import { buildCurl } from "./utils";
import { runCrawler } from "./api";
import DOMPurify from "dompurify";
import { marked } from "marked";
import "./App.css";

function App() {
	const store = useStore();

	const handleRun = async () => {
		if (!store.accountId || !store.token || !store.url) {
			store.setError("Please fill in Account ID, Token, and URL");
			return;
		}

		store.setLoading(true);
		store.setError(null);

		try {
			const response = await runCrawler({
				accountId: store.accountId,
				token: store.token,
				type: store.featureType,
				url: store.url,
				options: store.options,
			});

			store.setResponse(response);
			const curl = buildCurl({
				accountId: store.accountId,
				token: store.token,
				type: store.featureType,
				url: store.url,
				options: store.options,
			});
			store.setCurl(curl);
		} catch (err: any) {
			const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || "Unknown error";
			store.setError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
		}finally {
			store.setLoading(false);
		}
	};

	const template = apiTemplates[store.featureType];

	return (
		<div className="app-container">
			<div className="header">
				<h1>🚀 Cloudflare Crawler API Playground</h1>
				<p>Test and explore Cloudflare Crawler API endpoints</p>
			</div>

			<div className="main-content">
				<div className="input-section">
					<div className="form-group">
						<label>Account ID</label>
						<input
							type="password"
							placeholder="Your Cloudflare Account ID"
							value={store.accountId}
							onChange={(e) => store.setAccountId(e.target.value)}
						/>
					</div>

					<div className="form-group">
						<label>API Token</label>
						<input
							type="password"
							placeholder="Your Cloudflare API Token"
							value={store.token}
							onChange={(e) => store.setToken(e.target.value)}
						/>
					</div>

					<div className="form-group">
						<label>Target URL</label>
						<input
							type="url"
							placeholder="https://example.com"
							value={store.url}
							onChange={(e) => store.setUrl(e.target.value)}
						/>
					</div>

					<div className="form-group">
						<label>Feature</label>
						<select
							value={store.featureType}
							onChange={(e) => store.setFeatureType(e.target.value)}
						>
							{featureList.map((feature) => (
								<option key={feature.id} value={feature.id}>
									{feature.label} - {feature.description}
								</option>
							))}
						</select>
					</div>

					{template?.options && (
						<div className="options-panel">
							<h4>Options</h4>
							{Object.entries(template.options).map(([key, config]) => (
								<div key={key} className="option-item">
									<label>{config.label}</label>
									{config.type === "boolean" ? (
										<input
											type="checkbox"
											checked={store.options[key] ?? false}
											onChange={(e) => store.setOption(key, e.target.checked)}
										/>
									) : config.type === "number" ? (
										<input
											type="number"
											value={store.options[key] ?? ""}
											onChange={(e) => store.setOption(key, e.target.value ? parseInt(e.target.value) : "")}
											placeholder={config.label}
										/>
									) : (
										<input
											type="text"
											value={store.options[key] ?? ""}
											onChange={(e) => store.setOption(key, e.target.value)}
											placeholder={config.label}
										/>
									)}
								</div>
							))}
						</div>
					)}

					<button
						className="run-button"
						onClick={handleRun}
						disabled={store.loading}
					>
						{store.loading ? "Running..." : "Run"}
					</button>
				</div>

				<div className="output-section">
					{store.error && <div className="error-message">{store.error}</div>}

					{store.response && (
						<div className="tabs">
							<div className="tab-content">
								<h3>Response</h3>
								{renderResponse(store.featureType, store.response)}
							</div>

							<div className="tab-content">
								<h3>cURL</h3>
								<pre>{store.curl}</pre>
								<button
									className="copy-button"
									onClick={() => {
										navigator.clipboard.writeText(store.curl);
										alert("cURL copied to clipboard!");
									}}
								>
									Copy cURL
								</button>
							</div>
						</div>
					)}

					{!store.response && !store.error && (
						<div className="placeholder">
							<p>Fill in your credentials and click "Run" to see results</p>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

export default App;

function renderResponse(type: string, response: any) {
	// Normalize common shapes: response may be { success, result } or raw result
	const result = response && response.result !== undefined ? response.result : response;

	switch (type) {
		case "content": {
			const html = typeof result === "string" ? result : result?.content || result;
			const safeHtml = html ? DOMPurify.sanitize(html) : "";

			return (
				<div className="response-content">
					<h4>Rendered Page</h4>
					<div className="rendered-html" dangerouslySetInnerHTML={{ __html: safeHtml }} />

					<h4>HTML (pretty)</h4>
					<pre className="html-pre">{html}</pre>
				</div>
			);
		}

		case "markdown": {
			const md = typeof result === "string" ? result : result;
			const html = md ? marked.parse(md) : "";
			const safeHtml = DOMPurify.sanitize(html);
			return (
				<div className="response-markdown">
					<h4>Rendered Markdown</h4>
					<div dangerouslySetInnerHTML={{ __html: safeHtml }} />

					<h4>Markdown Source</h4>
					<pre>{md}</pre>
				</div>
			);
		}

		case "screenshot":
		case "snapshot": {
			// snapshot may include result.screenshot (base64) and result.content
			const b64 = result?.screenshot || (typeof result === "string" ? result : null);
			const html = result?.content || null;

			const imgSrc = b64 ? `data:image/png;base64,${b64}` : null;

			return (
				<div className="response-image">
					{imgSrc && (
						<>
							<h4>Screenshot</h4>
							<img src={imgSrc} alt="screenshot" style={{ maxWidth: "100%", border: "1px solid #ddd" }} />
							<p>
								<a href={imgSrc} download="screenshot.png">Download PNG</a>
							</p>
						</>
					)}

					{html && (
						<>
							<h4>Snapshot HTML</h4>
							<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />
						</>
					)}
				</div>
			);
		}

		case "pdf": {
			// result may be base64 PDF
			const b64 = typeof result === "string" ? result : result?.pdf || null;
			const dataUrl = b64 ? `data:application/pdf;base64,${b64}` : null;

			return (
				<div className="response-pdf">
					{dataUrl ? (
						<>
							<h4>PDF Preview</h4>
							<embed src={dataUrl} type="application/pdf" width="100%" height={600} />
							<p>
								<a href={dataUrl} download="output.pdf">Download PDF</a>
							</p>
						</>
					) : (
						<pre>{JSON.stringify(result, null, 2)}</pre>
					)}
				</div>
			);
		}

		case "json": {
			// result is structured json
			return (
				<div className="response-json">
					<h4>JSON Result</h4>
					<pre className="json-pre">{JSON.stringify(result, null, 2)}</pre>
				</div>
			);
		}

		case "links": {
			const links: string[] = Array.isArray(result) ? result : [];
			return (
				<div className="response-links">
					<h4>Links</h4>
					<table>
						<thead>
							<tr>
								<th>#</th>
								<th>URL</th>
								<th>Actions</th>
							</tr>
						</thead>
						<tbody>
							{links.map((l, i) => (
								<tr key={i}>
									<td>{i + 1}</td>
									<td>{l}</td>
									<td>
										<button onClick={() => navigator.clipboard.writeText(l)}>Copy</button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			);
		}

		case "scrape": {
			// result is array of { selector, results: [...] }
			const scraped = Array.isArray(result) ? result : [];
			return (
				<div className="response-scrape">
					<h4>Scrape Results</h4>
					{scraped.map((s: any, idx: number) => (
						<div key={idx} className="scrape-block">
							<h5>Selector: {s.selector}</h5>
							<table>
								<thead>
									<tr>
										<th>#</th>
										<th>Text / HTML</th>
										<th>Attributes</th>
										<th>Box</th>
									</tr>
								</thead>
								<tbody>
									{s.results.map((r: any, i: number) => (
										<tr key={i}>
											<td>{i + 1}</td>
											<td>{r.text || r.html}</td>
											<td>{(r.attributes || []).map((a: any) => `${a.name}=${a.value}`).join(", ")}</td>
											<td>{r.width}x{r.height} @ {r.left},{r.top}</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					))}
				</div>
			);
		}

		case "crawl": {
			// If crawl returned an id, show it and provide sample GET command
			if (typeof result === "string") {
				return (
					<div>
						<h4>Crawl Job ID</h4>
						<p>{result}</p>
						<p>Use GET /browser-rendering/crawl/{result} to fetch status/result</p>
					</div>
				);
			}

			return <pre>{JSON.stringify(result, null, 2)}</pre>;
		}

		default:
			return <pre>{JSON.stringify(result, null, 2)}</pre>;
	}
}
