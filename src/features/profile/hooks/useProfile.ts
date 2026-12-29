import { API_ENDPOINTS as E } from "@/api/endpoints";
import { useAction, useData } from "@/hooks/useApi";
import type { Profile, Photo, Self } from "../types";
export const useProfile = () => useData<Self | null>(E.PROFILE.SELF);
export const useSave = () =>
  useAction<Profile>(E.PROFILE.SELF, "PUT", [
    E.PROFILE.SELF,
    E.DISCOVER.LIST,
    E.EXPLORE.LIST,
    E.SETTINGS.SELF,
    E.ONBOARDING.DRAFT,
  ]);
export const useVerification = () =>
  useAction<{ proof: string }>(E.PROFILE.VERIFY, "POST", [E.PROFILE.SELF]);
export function useUpload() {
  const mutation = useAction<FormData, Photo>(E.PROFILE.UPLOAD, "POST", []);
  return {
    busy: mutation.isPending,
    upload: (file: File, done: (photo: Photo) => void) => {
      const data = new FormData();
      data.set("file", file);
      mutation.mutate(data, { onSuccess: done });
    },
  };
}
