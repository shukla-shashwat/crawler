import axios from "axios";

export interface RunCrawlerPayload {
  accountId: string;
  token: string;
  type: string;
  url: string;
  options: Record<string, any>;
}

export async function runCrawler(payload: RunCrawlerPayload) {
  const response = await axios.post("/api/run", payload);
  return response.data;
}
