import axios, { AxiosError } from "axios";

export interface RunCrawlerPayload {
  accountId: string;
  token: string;
  type: string;
  url: string;
  options: Record<string, any>;
}

export async function runCrawler(payload: RunCrawlerPayload) {
  try {
    const response = await axios.post("/api/run", payload);
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<any>;
    const errorData = axiosError.response?.data;
    
    if (axiosError.response?.status === 400) {
      throw new Error(errorData?.error || "Bad request");
    }
    
    if (axiosError.response?.status === 401) {
      throw new Error(errorData?.error || "Unauthorized - check your credentials");
    }
    
    if (axiosError.response?.status === 403) {
      throw new Error(errorData?.error || "Forbidden - check your permissions");
    }
    
    if (axiosError.response?.status === 404) {
      throw new Error(errorData?.error || "Not found - check the URL");
    }
    
    if (axiosError.response) {
      throw new Error(errorData?.error || `API Error: ${axiosError.response.statusText}`);
    }
    
    throw new Error(axiosError.message || "Network error");
  }
}
