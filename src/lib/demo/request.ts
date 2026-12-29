import { API_ENDPOINTS as E } from "@/api/endpoints";
import { price } from "@/lib/constants";
import { purchase } from "@/features/subscription/schemas/payment";
import { demoViewer, storageKey } from "./mode";
import { ago, seed } from "./seed";

type State = ReturnType<typeof seed>;
type Input = {
  proof: string;
  id: string;
  target: string;
  matchId: string;
  kind: string;
  body: string;
  image?: string;
  action: string;
  reason: string;
  op: string;
  data: object;
  email: string;
};

// Keep six local previews within the browser's session storage quota.
async function demoPreview(file: File) {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 640 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw Error("Cannot create a photo preview.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.78);
  } finally {
    image.close();
  }
}

export async function demoRequest(url: string, method: string, body: unknown) {
  const path = new URL(url, location.origin);
  if (path.pathname === E.PROFILE.UPLOAD) {
    const file = (body as FormData).get("file");
    if (!(file instanceof File)) throw Error("Choose a photo");
    body = await demoPreview(file);
  }
  const saved = sessionStorage.getItem(storageKey);
  const state: State = saved ? JSON.parse(saved) : seed();
  const result = handle(state, path, method, body);
  if (!saved || method !== "GET") {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      throw Error(
        "Demo storage is full. Try a smaller photo or reset the demo.",
      );
    }
  }
  return structuredClone(result);
}

function handle(
  s: State,
  { pathname: path, searchParams: q }: URL,
  method: string,
  body: unknown,
) {
  const input = (body ?? {}) as Input;
  const { people, self, settings, threads, notifications, history, media } = s;
  const get = method === "GET";
  const person = people.find((p) => p.id === input.target);
  const available = people.filter(
    (p) =>
      !settings.blocked.some((b) => b.target === p.id) &&
      !s.members.some((m) => m.id === p.id && m.banned),
  );
  switch (path) {
    case E.PROFILE.SELF:
    case E.ONBOARDING.DRAFT:
      if (!get) {
        Object.assign(self, path === E.ONBOARDING.DRAFT ? input.data : input);
        self.urls = self.photos.map((k) => media[k]);
        settings.visible = self.visible;
      }
      return path === E.ONBOARDING.DRAFT
        ? { data: self, urls: self.urls }
        : {
            ...self,
            selfieUrl:
              self.verification === "pending" ? media[s.selfieKey] : null,
          };
    case E.PROFILE.UPLOAD: {
      const key = demoViewer.id + "/" + crypto.randomUUID() + ".webp";
      media[key] = String(body);
      return { key, url: media[key] };
    }
    case E.PROFILE.VERIFY:
      s.selfieKey = input.proof;
      self.verification = "pending";
      return true;
    case E.SETTINGS.SELF:
      if (!get) {
        Object.assign(settings, input);
        self.visible = settings.visible ?? true;
      }
      return settings;
    case E.SETTINGS.BLOCK:
      settings.blocked = settings.blocked.filter(
        (b) => b.target !== input.target,
      );
      if (method === "POST" && person) {
        settings.blocked.push({ name: person.name, target: person.id });
        s.threads = threads.filter((t) => t.person.id !== person.id);
      }
      return true;
    case E.SETTINGS.REPORT:
      s.flags.push({
        sender: demoViewer.id,
        target: input.target,
        reason: input.reason,
      });
      return true;
    case E.EXPLORE.LIST:
    case E.DISCOVER.LIST: {
      const term = (q.get("q") || "").toLowerCase();
      const interest = q.get("interest") ?? self.preferredInterest ?? "Any";
      const result = available.filter(
        (p) =>
          !threads.some((t) => t.person.id === p.id) &&
          !s.passed.includes(p.id) &&
          !s.sent.includes(p.id) &&
          p.age >= Number(q.get("min") || self.minAge) &&
          p.age <= Number(q.get("max") || self.maxAge) &&
          p.distance <= Number(q.get("km") || self.km) &&
          (q.has("gender")
            ? p.gender === q.get("gender")
            : self.genders.some((g) => g === p.gender)) &&
          (!q.has("goal") || q.get("goal") === p.goal) &&
          (!q.has("online") || p.online) &&
          (!q.has("verified") || p.verified) &&
          (interest === "Any" || p.interests.includes(interest)) &&
          [p.name, p.city, p.profession, ...p.interests]
            .join(" ")
            .toLowerCase()
            .includes(term),
      );
      if (q.get("sort") === "Nearby")
        result.sort((a, b) => a.distance - b.distance);
      if (q.get("sort") === "Recently active")
        result.sort((a, b) => Number(b.online) - Number(a.online));
      return result;
    }
    case E.LIKES.LIST: {
      if (get) {
        const sent = q.get("view") === "sent";
        const rows = available
          .filter((p) => (sent ? s.sent : s.incoming).includes(p.id))
          .map((p) => ({
            ...p,
            kind: p.id === people[0].id ? "super" : "like",
          }));
        const locked = !sent && (!history.active || history.plan !== "Pro");
        return {
          people: locked ? [] : rows,
          count: rows.length,
          locked,
        };
      }
      if (method === "DELETE") {
        s.passed = [];
        return true;
      }
      if (!person) throw Error("Profile unavailable");
      const mutual = s.incoming.includes(person.id);
      s.incoming = s.incoming.filter((id) => id !== person.id);
      if (input.kind === "pass") s.passed.push(person.id);
      else if (mutual) {
        const matchId = crypto.randomUUID();
        threads.unshift({ matchId, person, date: ago(0), messages: [] });
        return { matched: true, matchId };
      } else s.sent.push(person.id);
      return { matched: false };
    }
    case E.MATCHES.LIST:
      if (method === "DELETE") {
        s.threads = threads.filter((t) => t.matchId !== input.matchId);
        return true;
      }
      return threads
        .filter((t) => !q.has("matchId") || t.matchId === q.get("matchId"))
        .filter((t) =>
          t.person.name
            .toLowerCase()
            .includes((q.get("q") || "").toLowerCase()),
        )
        .map(({ messages, ...match }) => {
          const last = messages.at(-1);
          return {
            ...match,
            preview: last
              ? {
                  text: last.body || "Photo",
                  sentAt: last.createdAt,
                  unreadId:
                    last.sender !== demoViewer.id && !last.readAt
                      ? last.id
                      : null,
                }
              : null,
          };
        });
    case E.MESSAGES.STARTER:
      return {
        prompt: "What's your favourite place to spend a Sunday morning?",
      };
    case E.MESSAGES.TYPING:
      return true;
    case E.MESSAGES.CHAT: {
      const thread = threads.find(
        (t) => t.matchId === (q.get("matchId") || input.matchId),
      );
      if (!thread) throw Error("Conversation unavailable");
      if (get)
        return {
          messages: thread.messages
            .slice()
            .reverse()
            .slice(Number(q.get("page")) * 20, Number(q.get("page")) * 20 + 20)
            .reverse(),
          typingAt: null,
        };
      if (method === "PATCH") {
        for (const m of thread.messages)
          if (m.sender !== demoViewer.id && !m.readAt) m.readAt = ago(0);
      } else {
        thread.messages.push({
          id: input.id,
          sender: demoViewer.id,
          body: input.body,
          image: input.image ? media[input.image] : null,
          createdAt: ago(0),
          readAt: null,
        });
        s.threads = [thread, ...threads.filter((t) => t !== thread)];
      }
      return true;
    }
    case E.NOTIFICATIONS.LIST:
      if (!get) notifications.forEach((n) => (n.seen = true));
      return notifications;
    case E.SUBSCRIPTION.HISTORY:
      if (input.action === "cancel")
        Object.assign(history, { active: false, plan: "Free", expires: null });
      if (input.action === "boost") history.boostedAt = ago(0);
      return history;
    case E.SUBSCRIPTION.CHECKOUT: {
      const { plan, months } = purchase.parse(body);
      const id = "order_demo_" + crypto.randomUUID();
      history.payments.unshift({
        id,
        plan,
        months,
        amount: price(plan, months),
        createdAt: ago(0),
        paidAt: ago(0),
        failedAt: null,
      });
      Object.assign(history, {
        active: true,
        plan,
        expires: ago(-months * 30 * 1440),
      });
      return { order_id: id };
    }
    case E.CONTACT:
      s.inbox.unshift({
        id: crypto.randomUUID(),
        email: input.email,
        body: input.body,
      });
      return true;
    case E.ADMIN.DASHBOARD: {
      const m = s.members.find((m) => m.id === input.id);
      if (input.op === "Resolve")
        s.flags = s.flags.filter((f) => f.target !== input.id);
      if (m) {
        if (input.op === "Suspend" || input.op === "Restore")
          m.banned = input.op === "Suspend";
        if (input.op === "Expire membership") {
          m.expires = null;
          m.plan = "Free";
        }
        if (input.op === "Verify" || input.op === "Reject") {
          m.verification = input.op === "Verify" ? "verified" : "rejected";
          m.proof = null;
        }
      }
      return {
        total: people.length + 1,
        pairs: threads.length,
        pro: s.members.filter((m) => m.expires).length + Number(history.active),
        members: s.members,
        flags: s.flags,
        orders: history.payments.map((p) => ({ ...p, userId: demoViewer.id })),
        inbox: s.inbox,
      };
    }
    default:
      throw Error("This action isn't available in the demo.");
  }
}
