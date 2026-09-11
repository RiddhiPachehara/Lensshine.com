// Supabase client configuration
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Load Supabase environment variables dynamically from Vite env, with fallback for backward compatibility
const envUrl = import.meta.env.VITE_SUPABASE_URL;
const envKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

const SUPABASE_URL = envUrl || "https://lkrmmmfglubxgmoxphjb.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = envKey || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxrcm1tbWZnbHVieGdtb3hwaGpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0NTM2MzksImV4cCI6MjA3NDAyOTYzOX0.7NRyr6qNlMeZSdj3fUBXJKiiIr0279_4o2DnrIz4wdI";

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});