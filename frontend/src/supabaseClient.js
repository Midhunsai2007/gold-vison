import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://excreoytqtoyevrwgtdi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV4Y3Jlb3l0cXRveWV2cndndGRpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1ODQ3MTIsImV4cCI6MjA4NzE2MDcxMn0.vnDT9k1mbLzvnpkQgsd6Spac5sNICMrL-ewednRvz7A';

export const supabase = createClient(supabaseUrl, supabaseKey);
