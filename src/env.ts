import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
  PUBLIC_SUPABASE_URL: { public: true, static: true },
  PUBLIC_SUPABASE_ANON_KEY: { public: true, static: true },
  PATH_UPLOAD_BUCKET: { static: true },
  PUBLIC_DEFAULT_KICKTABLE: { public: true, static: true },
  PUBLIC_DEFAULT_HOLDTYPE: { public: true, static: true },
  SUPABASE_SERVICE_ROLE_KEY: { static: true }
});
