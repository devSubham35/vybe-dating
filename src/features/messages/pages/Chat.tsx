"use client";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { ChatHeader } from "../components/ChatHeader";
import { useEffect, useRef } from "react";
import { Results, Pager } from "@/components/shared/Results";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload } from "@/features/profile/components/Upload";
import { useChat } from "../hooks/useChat";
import { format } from "date-fns";
import Link from "next/link";
import { Conversations } from "./Messages";
export default function Chat({ matchId }: { matchId: string }) {
  const c = useChat(matchId),
    list = useRef<HTMLDivElement>(null);
  const last = c.query.data?.messages.at(-1)?.id;
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [last]);
  return (
    <div className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="hidden xl:block min-w-0">
        <h2 className="mb-4">Messages</h2>
        <Conversations active={matchId} />
      </aside>
      <div className="stack min-w-0">
        <Link href="/messages">← Conversations</Link>
        <ChatHeader matchId={matchId} />
        <Results query={c.query} layout="chat">
          {(data) => (
            <>
              <Pager
                page={c.page}
                setPage={c.setPage}
                count={data.messages.length}
              />
              <div
                ref={list}
                aria-live="polite"
                className="stack overflow-auto h-[44svh]"
              >
                {!c.page && !data.messages.length && (
                  <p className="panel">
                    You matched! Say hello or suggest an opener.
                  </p>
                )}
                {data.messages.map((m) => (
                  <article
                    key={m.id}
                    className={
                      "rounded-2xl p-3 max-w-[84%] break-words " +
                      (m.sender === c.viewer.id
                        ? "self-end bg-primary text-black"
                        : "self-start bg-secondary")
                    }
                  >
                    {m.image && (
                      <img
                        className="max-h-60 rounded-xl"
                        src={m.image}
                        alt="Attachment"
                      />
                    )}
                    {m.body}
                    <div className="text-xs opacity-70">
                      {format(m.createdAt, "p")}{" "}
                      {m.sender === c.viewer.id && (m.readAt ? "Read" : "Sent")}
                    </div>
                  </article>
                ))}
              </div>
              {c.typing && <small>Typing…</small>}
              <SubmitForm pending={c.busy} onSubmit={c.submit}>
                <div className="row">
                  <Upload label="Attach" done={c.attach} />
                  <Button type="button" variant="outline" onClick={c.suggest}>
                    Suggest an opener
                  </Button>
                  {c.photo && (
                    <button type="button" onClick={() => c.attach(undefined)}>
                      Remove image ×
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Write a message"
                    aria-label="Write a message"
                    {...c.input}
                  />
                  <Button disabled={c.busy || (!c.text.trim() && !c.photo)}>
                    Send
                  </Button>
                </div>
                {c.error("body")}
                {c.error("image")}
              </SubmitForm>
            </>
          )}
        </Results>
      </div>
    </div>
  );
}
