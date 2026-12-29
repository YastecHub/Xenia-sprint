"use client";
import { useEffect, useState } from "react";
import { Model3D } from "@/components/Model3D";
import { supabaseBrowser } from "@/lib/supabase/client";

/** The 3D model a question talks about, for screens that only receive the question's text. */
export function QuestionModel({ id, stem }: { id?: string; stem: string }) {
  const [m, setM] = useState<{ key: string; focus?: string[] } | null>(null);
  useEffect(() => {
    if (!id || !/3D model/i.test(stem)) return;
    let on = true;
    supabaseBrowser().from("questions").select("model3d").eq("id", id).maybeSingle().then(({ data }) => { if (on) setM((data?.model3d as { key: string; focus?: string[] } | null) ?? null); });
    return () => { on = false; };
  }, [id, stem]);
  return m ? <Model3D modelKey={m.key} focus={m.focus} auto /> : null;
}
