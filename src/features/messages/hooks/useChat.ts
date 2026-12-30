import { skipToken, useQuery } from "@tanstack/react-query";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { composer } from "../schemas/message";
import { useState, useEffect, useRef } from "react";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import { useAction, useData } from "@/hooks/useApi";
import type { Chat } from "../types";
import type { Photo } from "@/features/profile/types";
import { useViewer } from "@/providers/auth-provider";
const { CHAT, STARTER, TYPING } = E.MESSAGES;
export function useChat(matchId: string) {
  const [page, setPage] = useState(0),
    [typing, show] = useState(false);
  const [preview, setPreview] = useState<string>();
  const { field, watch, handleSubmit, setValue, getValues, reset, error } =
    useValidatedForm(composer, { defaultValues: { body: "" } });
  const text = watch("body"),
    photo = watch("image");
  function attach(file?: Photo) {
    setPreview(file?.url);
    setValue("image", file?.key, { shouldValidate: true });
  }
  const last = useRef(0),
    viewer = useViewer();
  const query = useData<Chat>(CHAT, `?matchId=${matchId}&page=${page}`);
  const send = useAction<{
    matchId: string;
    id: string;
    body: string;
    image?: string;
  }>(CHAT, "POST", [CHAT, E.MATCHES.LIST]);
  const { mutate: read } = useAction<{ matchId: string }>(CHAT, "PATCH", []);
  const ping = useAction<{ matchId: string }>(TYPING, "POST", []);
  const starter = useData<{ prompt: string }>(STARTER, "", false);
  const { data: liveTyping } = useQuery<string>({
    queryKey: [TYPING, matchId],
    queryFn: skipToken,
  });
  const time = Math.max(
    Date.parse(liveTyping ?? "") || 0,
    Date.parse(query.data?.typingAt ?? "") || 0,
  );
  useEffect(() => {
    const remaining = time + 4000 - Date.now();
    show(remaining > 0);
    const timer = setTimeout(() => show(false), Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [time]);
  useEffect(() => {
    const latest = query.data?.messages.at(-1);
    if (page === 0 && latest && latest.sender !== viewer.id) {
      // Read receipts may be off. Keep only the last viewed ID on this device.
      try {
        localStorage.setItem("vybe:seen:" + matchId, latest.id);
      } catch {
        // Storage is optional.
      }
    }
    if (query.data?.messages.some((m) => m.sender !== viewer.id && !m.readAt))
      read({ matchId });
  }, [query.data, matchId, read, viewer.id, page]);
  function notifyTyping() {
    if (Date.now() - last.current > 2500) {
      ping.mutate({ matchId });
      last.current = Date.now();
    }
  }
  const submit = handleSubmit(({ body, image }) => {
    send.mutate(
      { matchId, id: crypto.randomUUID(), body, image },
      {
        onSuccess: () => {
          reset();
          setPreview(undefined);
          setPage(0);
        },
      },
    );
  });
  async function suggest() {
    const response = await starter.refetch();
    if (response.isSuccess && !getValues("body").trim())
      setValue("body", response.data.prompt, { shouldValidate: true });
  }
  return {
    query,
    typing,
    page,
    setPage,
    photo,
    preview,
    suggesting: starter.isFetching,
    attach,
    submit,
    input: field("body", { onChange: notifyTyping }),
    error,
    text,
    suggest,
    busy: send.isPending,
    viewer,
  };
}
