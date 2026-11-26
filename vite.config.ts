import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { pagesBase } from "./pages-base.js";

const base = pagesBase(process.env.PAGES_BASE_PATH);
if (base && !base.startsWith("/"))
  throw new Error("PAGES_BASE_PATH must start with /");

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter(),
      paths: { base: base === "" ? "" : `/${base.slice(1)}` },
    }),
  ],
});
