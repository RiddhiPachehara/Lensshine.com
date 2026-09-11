// Supabase client configuration
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Helper to sanitize URL inputs (strip quotes, whitespace, trailing slash)
export const sanitizeSupabaseUrl = (url?: string): string => {
  if (!url) return '';
  return url.trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
};

// Helper to sanitize key inputs (strip quotes, whitespace)
export const sanitizeSupabaseKey = (key?: string): string => {
  if (!key) return '';
  return key.trim().replace(/^["']|["']$/g, '');
};

// Load Supabase environment variables dynamically from Vite env, with fallback for backward compatibility
const rawEnvUrl = import.meta.env.VITE_SUPABASE_URL;
const rawEnvKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const defaultUrl = "https://lkrmmmfglubxgmoxphjb.supabase.co";
const defaultKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxrcm1tbWZnbHVieGdtb3hwaGpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0NTM2MzksImV4cCI6MjA3NDAyOTYzOX0.7NRyr6qNlMeZSdj3fUBXJKiiIr0279_4o2DnrIz4wdI";

export const SUPABASE_URL = sanitizeSupabaseUrl(rawEnvUrl) || defaultUrl;
export const SUPABASE_PUBLISHABLE_KEY = sanitizeSupabaseKey(rawEnvKey) || defaultKey;

// Helper to determine if the configured URL is the inactive Lovable placeholder
export const isPlaceholderSupabaseUrl = (url: string = SUPABASE_URL): boolean => {
  return (
    url.includes("lkrmmmfglubxgmoxphjb.supabase.co") ||
    url.includes("your-project-id.supabase.co") ||
    url.includes("[supabase-project]")
  );
};

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  }
});