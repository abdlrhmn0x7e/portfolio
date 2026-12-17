import { defineEnvVars } from "@sveltejs/kit/env";
const optional = (value: string | undefined) => value || undefined;
export const variables = defineEnvVars({
  GITHUB_PERSONAL_ACCESS_TOKEN: { schema: optional },
  GOOGLE_GENERATIVE_AI_API_KEY: { schema: optional },
});
