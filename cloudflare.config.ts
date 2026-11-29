import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.tsx" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "textmatchcut",
		compatibilityDate: "2026-11-29",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint,
		domains: ["textmatchcut.uesd.io"],
		assets: {
			notFoundHandling: "none",
		},
		observability: {
			enabled: true,
			logs: {
				enabled: true,
				invocationLogs: true,
			},
		},
	},
});
