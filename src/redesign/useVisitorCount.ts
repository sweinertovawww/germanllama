import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";

/** Today's visitor count (same tracking as the original Layout). */
export function useVisitorCount() {
  const { lang } = useLanguage();
  const [visitorCount, setVisitorCount] = useState<number | null>(null);
  const [visitDate, setVisitDate] = useState<string>("");

  useEffect(() => {
    const trackVisit = async () => {
      // 1. Get or create visitor_id from cookie (30-day expiry)
      let visitorId = document.cookie.match(/(?:^|; )gl_visitor_id=([^;]*)/)?.[1];
      if (!visitorId) {
        // Migrate from old localStorage key if present
        visitorId = localStorage.getItem("gl_visitor_id") || crypto.randomUUID();
        localStorage.removeItem("gl_visitor_id");
      }
      // Set/refresh cookie for 30 days
      const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toUTCString();
      document.cookie = `gl_visitor_id=${visitorId}; expires=${expires}; path=/; SameSite=Lax`;

      // 2. Client-side dedup: skip API call if already tracked today
      const today = new Date().toISOString().slice(0, 10);
      const lastTracked = localStorage.getItem("gl_visit_date");
      if (lastTracked === today) {
        // Still fetch the count without inserting
        try {
          const { data, error } = await supabase.functions.invoke("track-visit", {
            body: { visitor_id: visitorId },
          });
          if (!error && data) {
            setVisitorCount(data.count);
            setVisitDate(data.date);
          }
        } catch (e) {
          console.error("Visit tracking error:", e);
        }
        return;
      }

      // 3. First visit today — track it
      try {
        const { data, error } = await supabase.functions.invoke("track-visit", {
          body: { visitor_id: visitorId },
        });
        if (!error && data) {
          setVisitorCount(data.count);
          setVisitDate(data.date);
          localStorage.setItem("gl_visit_date", today);
        }
      } catch (e) {
        console.error("Visit tracking error:", e);
      }
    };
    trackVisit();
  }, []);

  const locale = lang === "en" ? "en-GB" : lang;
  const formattedDate = visitDate
    ? new Date(visitDate + "T00:00:00").toLocaleDateString(locale, { day: "numeric", month: "numeric", year: "numeric" })
    : "";

  return { visitorCount, visitDate: formattedDate };
}
