import { create } from "zustand";

export interface AppState {
  accountId: string;
  token: string;
  url: string;
  featureType: string;
  options: Record<string, any>;
  loading: boolean;
  response: any;
  error: string | null;
  curl: string;

  setAccountId: (id: string) => void;
  setToken: (token: string) => void;
  setUrl: (url: string) => void;
  setFeatureType: (type: string) => void;
  setOption: (key: string, value: any) => void;
  setLoading: (loading: boolean) => void;
  setResponse: (response: any) => void;
  setError: (error: string | null) => void;
  setCurl: (curl: string) => void;
  reset: () => void;
}

const initialState = {
  accountId: "",
  token: "",
  url: "",
  featureType: "content",
  options: {},
  loading: false,
  response: null,
  error: null,
  curl: "",
};

export const useStore = create<AppState>((set) => ({
  ...initialState,

  setAccountId: (accountId) => set({ accountId }),
  setToken: (token) => set({ token }),
  setUrl: (url) => set({ url }),
  setFeatureType: (featureType) => set({ featureType, options: {} }),
  setOption: (key, value) => set((state) => ({ options: { ...state.options, [key]: value } })),
  setLoading: (loading) => set({ loading }),
  setResponse: (response) => set({ response }),
  setError: (error) => set({ error }),
  setCurl: (curl) => set({ curl }),
  reset: () => set(initialState),
}));
