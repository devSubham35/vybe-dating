"use client";
import { Fragment, useEffect, useRef } from "react";
import { format, isSameDay, isToday, isYesterday } from "date-fns";
import { Check, CheckCheck, Expand, Send, Sparkles, X } from "lucide-react";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { Results, Pager } from "@/components/shared/Results";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Upload } from "@/features/profile/components/Upload";
import { useMatch } from "@/features/matches/hooks/useMatches";
import { ChatHeader } from "../components/ChatHeader";
import { useChat } from "../hooks/useChat";
import { Inbox } from "./Messages";

function Attachment({ src }: { src: string }) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label="View photo"
        className="group relative block w-full overflow-hidden rounded-xl"
      >
        <img
          className="mx-auto max-h-60 rounded-xl object-contain"
          src={src}
          alt="Attachment"
        />
        <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Expand size={15} />
        </span>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="rounded-2xl bg-card p-2 sm:max-w-3xl [&>button]:grid [&>button]:size-9 [&>button]:place-items-center [&>button]:rounded-full [&>button]:bg-black/70 [&>button]:text-white"
      >
        <DialogTitle className="sr-only">Shared photo</DialogTitle>
        <img
          className="mx-auto max-h-[85dvh] rounded-xl object-contain"
          src={src}
          alt="Shared photo"
        />
      </DialogContent>
    </Dialog>
  );
}

export default function Chat({ matchId }: { matchId: string }) {
  const c = useChat(matchId);
  const member = useMatch(matchId).data?.[0]?.person;
  const list = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const last = c.query.data?.messages.at(-1)?.id;
  function followLatest() {
    if (atBottom.current && list.current)
      list.current.scrollTop = list.current.scrollHeight;
  }
  useEffect(() => {
    if (!list.current) return;
    atBottom.current = true;
    followLatest();
    const resize = new ResizeObserver(followLatest);
    resize.observe(list.current);
    return () => resize.disconnect();
  }, [last]);
  return (
    <Inbox active={matchId}>
      <div className="flex min-h-0 min-w-0 flex-col bg-background/70 [&>div.row]:px-3">
        <ChatHeader matchId={matchId} />
        <Results query={c.query} layout="chat">
          {({ messages }) => (
            <>
              <Pager
                page={c.page}
                setPage={c.setPage}
                count={messages.length}
              />
              <div
                ref={list}
                onLoadCapture={followLatest}
                onScroll={({ currentTarget: el }) => {
                  atBottom.current =
                    el.scrollHeight - el.scrollTop - el.clientHeight < 32;
                }}
                role="log"
                aria-label="Chat history"
                className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto px-3 py-5 sm:px-6 xl:px-8"
              >
                {!c.page && !messages.length && (
                  <div className="m-auto grid justify-items-center gap-2 text-center">
                    <img
                      src="/assets/mascots/duo.webp"
                      alt=""
                      className="size-28"
                    />
                    <h2>You matched!</h2>
                    <p className="text-sm">
                      Say hello or try a suggested opener.
                    </p>
                  </div>
                )}
                {messages.map((m, i) => {
                  const mine = m.sender === c.viewer.id;
                  const Receipt = m.readAt ? CheckCheck : Check;
                  return (
                    <Fragment key={m.id}>
                      {(!i ||
                        !isSameDay(m.createdAt, messages[i - 1].createdAt)) && (
                        <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground before:h-px before:flex-1 before:bg-border/60 after:h-px after:flex-1 after:bg-border/60">
                          {isToday(m.createdAt)
                            ? "Today"
                            : isYesterday(m.createdAt)
                              ? "Yesterday"
                              : format(m.createdAt, "MMM d, yyyy")}
                        </div>
                      )}
                      <article
                        aria-label={mine ? "You" : member?.name}
                        className={
                          "flex max-w-[88%] shrink-0 items-end gap-2.5 sm:max-w-[75%] xl:max-w-[65%] " +
                          (mine ? "self-end" : "self-start")
                        }
                      >
                        {!mine && member && (
                          <img
                            src={member.images[0]}
                            alt=""
                            className="mb-6 hidden size-8 shrink-0 rounded-full object-cover sm:block"
                          />
                        )}
                        <div className="min-w-0">
                          <div
                            className={
                              "rounded-[20px] text-[15px] leading-relaxed wrap-anywhere " +
                              (mine
                                ? "rounded-br-md bg-primary text-black "
                                : "rounded-bl-md bg-secondary text-secondary-foreground ") +
                              (m.image ? "p-1.5" : "px-4 py-2.5")
                            }
                          >
                            {m.image && <Attachment src={m.image} />}
                            {m.body && (
                              <div
                                className={
                                  m.image ? "px-2.5 pt-2 pb-1" : undefined
                                }
                              >
                                {m.body}
                              </div>
                            )}
                          </div>
                          <div
                            className={
                              "mt-1 flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground " +
                              (mine ? "justify-end" : "")
                            }
                          >
                            <time dateTime={m.createdAt}>
                              {format(m.createdAt, "p")}
                            </time>
                            {mine && (
                              <Receipt
                                size={15}
                                aria-label={m.readAt ? "Read" : "Sent"}
                                className={
                                  m.readAt
                                    ? "text-accent-foreground"
                                    : undefined
                                }
                              />
                            )}
                          </div>
                        </div>
                      </article>
                    </Fragment>
                  );
                })}
              </div>
              {c.typing && <small className="px-5 pb-1">Typing…</small>}
              <SubmitForm
                className="shrink-0 grid-cols-1 gap-2 p-2.5 sm:p-5 sm:pt-2"
                pending={c.busy}
                onSubmit={c.submit}
              >
                {c.photo && (
                  <button
                    className="flex items-center gap-2 justify-self-start rounded-xl bg-card p-2 text-xs"
                    type="button"
                    onClick={() => c.attach(undefined)}
                  >
                    <img
                      src={c.preview}
                      alt=""
                      className="size-11 rounded-lg object-cover"
                    />
                    Remove image <X size={14} />
                  </button>
                )}
                <div className="relative flex items-center gap-0.5 rounded-[26px] border border-input bg-card p-1.5 focus-within:border-ring/70 sm:gap-2 sm:pl-3">
                  <Upload iconOnly label="Attach photo" done={c.attach} />
                  <input
                    className="h-10 min-w-0 flex-1 px-1 outline-none placeholder:text-muted-foreground sm:text-[15px]"
                    placeholder="Write a message"
                    aria-label="Write a message"
                    {...c.input}
                  />
                  <button
                    type="button"
                    aria-label="Suggest an opener"
                    disabled={!!c.text.trim() || c.suggesting}
                    className="flex shrink-0 items-center gap-2 rounded-full p-2 text-sm font-medium text-accent-foreground hover:bg-accent-foreground/10 disabled:hidden xl:px-3"
                    onClick={c.suggest}
                  >
                    <Sparkles size={18} />
                    <span className="hidden xl:inline">Suggest an opener</span>
                  </button>
                  <Button
                    aria-label="Send"
                    size="icon"
                    className="size-10 !rounded-full disabled:bg-foreground/10 disabled:text-muted-foreground disabled:opacity-100 sm:size-11"
                    disabled={c.busy || (!c.text.trim() && !c.photo)}
                  >
                    <Send className="size-[18px]" />
                  </Button>
                </div>
                {c.error("body")}
                {c.error("image")}
              </SubmitForm>
            </>
          )}
        </Results>
      </div>
    </Inbox>
  );
}
