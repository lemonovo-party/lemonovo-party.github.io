// =====================================================================
//  Lemonovo · configuration
//  Remplace les deux valeurs ci-dessous par celles de ton projet Supabase :
//  Supabase > Project Settings > API (ou Data API)
//    · Project URL           → supabaseUrl
//    · anon / public key     → supabaseAnonKey
//  La clé « anon » est faite pour être publique : les règles de sécurité
//  (fichier supabase/schema.sql) protègent les données. Ne mets JAMAIS ici
//  la clé « service_role ».
// =====================================================================
window.LEMONOVO_CONFIG = {
  supabaseUrl: "https://pftvgvpgsufnfrolqgxu.supabase.co",
  // adresse de l’envoi des mails (Google Apps Script, voir email/apps-script.gs) ; vide = pas de mail
  mailUrl: "https://script.google.com/macros/s/AKfycbwteQIk_Wi0zVSUB4C7IR4Xf7rJjw9iEyiOFSXyo5FTc59jS8JtPND8NpdRqcnW46MW/exec",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBmdHZndnBnc3VmbmZyb2xxZ3h1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDUyNTIsImV4cCI6MjExMTk4MTI1Mn0.Djm-m-MdNKpRYIo9EJto1riLD7W6IYWnUFiKNfUScPQ"
};
