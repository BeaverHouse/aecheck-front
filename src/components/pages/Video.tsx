import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import CharacterAvatar from "../atoms/character/Avatar";
import Loading from "../atoms/Loading";
import useModalStore from "../../store/useModalStore";
import { ModalType } from "../../constants/enum";
import { fetchAPI } from "../../util/api";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type BossVideo = {
  id: string;
  title: string;
  channel: string;
  publishedAt: string;
  party: string[];
};

const watchURL = (videoID: string) =>
  `https://www.youtube.com/watch?v=${videoID}`;

function BossVideos({
  bossID,
  characters,
}: {
  bossID: string;
  characters: Map<string, CharacterSummary>;
}) {
  const { t, i18n } = useTranslation();
  const setModal = useModalStore((state) => state.setModal);
  const { isPending, data } = useQuery({
    queryKey: ["getBossVideos", bossID],
    queryFn: () => fetchAPI(`boss/${bossID}/video`),
    throwOnError: true,
  });

  if (isPending) return <Loading />;

  const videos = (data as APIResponse<BossVideo[]>).data;
  if (videos.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        {t("video.empty")}
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {videos.map((video) => (
        <Card key={video.id} className="overflow-hidden">
          <a href={watchURL(video.id)} target="_blank" rel="noreferrer">
            <img
              src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
              alt={video.title}
              className="aspect-video w-full object-cover"
            />
          </a>
          <CardContent className="space-y-3 p-3">
            <div>
              <a
                href={watchURL(video.id)}
                target="_blank"
                rel="noreferrer"
                className="line-clamp-2 text-sm font-semibold hover:underline"
              >
                {video.title}
              </a>
              <p className="mt-1 text-xs text-muted-foreground">
                {video.channel} ·{" "}
                {new Date(video.publishedAt).toLocaleDateString(i18n.language)}
              </p>
            </div>
            <div>
              <p className="mb-3 text-xs font-medium text-muted-foreground">
                {t("video.party")}
              </p>
              <div className="grid grid-cols-3 justify-items-center gap-4">
                {video.party.map((id) => {
                  const info = characters.get(id);
                  return info ? (
                    <CharacterAvatar
                      key={id}
                      info={info}
                      disableShadow
                      disableGray
                      disableTierRing
                      onClick={() => setModal(ModalType.character, id)}
                    />
                  ) : null;
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function VideoPage() {
  const { t } = useTranslation();
  const [bossID, setBossID] = useState<string>();
  const bosses = useQuery({
    queryKey: ["getBosses"],
    queryFn: () => fetchAPI("boss"),
    throwOnError: true,
  });
  const characters = useQuery({
    queryKey: ["getCharacters"],
    queryFn: () => fetchAPI("character"),
    throwOnError: true,
  });

  if (bosses.isPending || characters.isPending) return <Loading />;

  const bossIDs = (bosses.data as APIResponse<{ id: string }[]>).data.map(
    (boss) => boss.id,
  );
  const byID = new Map(
    (characters.data as APIResponse<CharacterSummary[]>).data.map((c) => [
      c.id,
      c,
    ]),
  );
  const selected = bossID ?? bossIDs[0];

  return (
    <div className="flex-grow space-y-4 bg-background px-4 py-6">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">{t("frontend.menu.video")}</h2>
        <p className="text-sm text-muted-foreground">
          {t("video.description")}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Label htmlFor="video-boss" className="shrink-0">
          {t("video.boss")}
        </Label>
        <Select value={selected} onValueChange={setBossID}>
          <SelectTrigger id="video-boss" className="w-full sm:w-72">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {bossIDs.map((id) => (
              <SelectItem key={id} value={id}>
                {t(id)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {selected && <BossVideos bossID={selected} characters={byID} />}
    </div>
  );
}

export default VideoPage;
