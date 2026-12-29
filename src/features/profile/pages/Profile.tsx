"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Results } from "@/components/shared/Results";
import { Screen } from "@/components/shared/Screen";
import { useProfile, useVerification } from "../hooks/useProfile";
import { Upload } from "../components/Upload";
import { useViewer } from "@/providers/auth-provider";
export default function Profile() {
  const query = useProfile(),
    verify = useVerification(),
    user = useViewer();
  return (
    <Screen title="My profile" mascot="nori">
      <Results query={query}>
        {(data) => (
          <div className="stack">
            {data && (
              <>
                <div className="row">
                  {data.urls.map((src) => (
                    <img
                      className="w-36 rounded-2xl aspect-[3/4] object-cover"
                      key={src}
                      src={src}
                      alt={data.name}
                    />
                  ))}
                </div>
                <h2>
                  {data.name} · {data.city}
                </h2>
                <p>{data.profession}</p>
                <div>{data.bio}</div>
                <p>{data.goal}</p>
                {data.prompt && <div>My ideal Sunday · {data.prompt}</div>}
                <div className="row">
                  <Link href="/profile/photos" className="menu-link">
                    Manage photos
                  </Link>
                  <Link href="/profile/edit-interests" className="menu-link">
                    Edit interests
                  </Link>
                  <Link href="/settings/prefs" className="menu-link">
                    Preferences
                  </Link>
                </div>
                <p>{data.interests.join(" · ")}</p>
                <div>Profile verification · {data.verification}</div>
                {["none", "rejected"].includes(data.verification) && (
                  <Upload
                    label="Submit a private selfie for review"
                    done={(v) => verify.mutate({ proof: v.key })}
                  />
                )}
              </>
            )}
            <Button asChild>
              <Link href={data ? "/profile/edit" : "/onboarding"}>
                {data ? "Edit profile" : "Create profile"}
              </Link>
            </Button>
            {!user.emailVerified && <Link href="/verify">Verify email</Link>}
          </div>
        )}
      </Results>
    </Screen>
  );
}
