import type { settings } from "./service";
export type Settings = Awaited<ReturnType<typeof settings>>;
