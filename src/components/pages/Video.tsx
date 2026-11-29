import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import CharacterAvatar from "../atoms/character/Avatar";
import Loading from "../atoms/Loading";
import useModalStore from "../../store/useModalStore";
import useCheckStore from "../../store/useCheckStore";
import useConfigStore from "../../store/useConfigStore";
import { ModalType } from "../../constants/enum";
import { fetchAPI } from "../../util/api";
import { getNumber } from "../../util/func";
import { Calendar, Info, Play } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type BossVideo = {
  id: string;
  title: string;
  publishedAt: string;
  party: string[];
  note: string | null;
};

export const watchURL = (videoID: string) =>
  `https://www.youtube.com/watch?v=${videoID}`;

// The bosses and every character by id, which both the hall and its editor need.
export function useHallData() {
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
  if (bosses.isPending || characters.isPending) return null;
  return {
    bossIDs: (bosses.data as APIResponse<{ id: string }[]>).data.map(
      (boss) => boss.id,
    ),
    characters: new Map(
      (characters.data as APIResponse<CharacterSummary[]>).data.map((c) => [
        c.id,
        c,
      ]),
    ),
  };
}

export function BossSelect({
  bossIDs,
  value,
  onChange,
}: {
  bossIDs: string[];
  value: string;
  onChange: (bossID: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex w-full items-center gap-3 sm:w-auto">
      <Label htmlFor="video-boss" className="shrink-0">
        {t("video.boss")}
      </Label>
      <Select value={value} onValueChange={onChange}>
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
  );
}

// Largest first. A size the video lacks loads as a 120x90 placeholder rather than failing.
const thumbnailSizes = ["maxresdefault", "sddefault", "hqdefault"];

function Thumbnail({ video }: { video: BossVideo }) {
  const [size, setSize] = useState(0);
  return (
    <img
      src={`https://i.ytimg.com/vi/${video.id}/${thumbnailSizes[size]}.jpg`}
      alt={video.title}
      className="aspect-video w-full object-cover"
      onLoad={(event) => {
        if (
          event.currentTarget.naturalWidth <= 120 &&
          size < thumbnailSizes.length - 1
        ) {
          setSize(size + 1);
        }
      }}
    />
  );
}

function VideoCard({
  video,
  characters,
  showOwned,
}: {
  video: BossVideo;
  characters: Map<string, CharacterSummary>;
  showOwned: boolean;
}) {
  const { i18n } = useTranslation();
  const setModal = useModalStore((state) => state.setModal);
  return (
    <Card className="group relative overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative">
        <Thumbnail video={video} />
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
          <Play className="h-10 w-10 fill-white text-white" />
        </div>
      </div>
      <CardContent className="space-y-3 p-3">
        <div className="space-y-1">
          {/* The link's ::after covers the whole card; only the avatars sit above it. */}
          <a
            href={watchURL(video.id)}
            target="_blank"
            rel="noreferrer"
            className="line-clamp-2 text-sm leading-snug font-semibold group-hover:text-primary after:absolute after:inset-0"
          >
            {video.title}
          </a>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {new Date(video.publishedAt).toLocaleDateString(i18n.language)}
          </p>
        </div>
        {video.note && (
          <p className="flex gap-1.5 rounded-md border border-amber-300/60 bg-amber-50 px-2.5 py-2 text-xs whitespace-pre-line text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-100">
            <Info className="mt-px h-3.5 w-3.5 shrink-0" />
            {video.note}
          </p>
        )}
        <div className="grid grid-cols-3 justify-items-center gap-x-2 gap-y-4 rounded-md bg-muted/60 px-2 py-4">
          {video.party.map((id) => {
            const info = characters.get(id);
            return info ? (
              <div key={id} className="relative z-10">
                <CharacterAvatar
                  info={info}
                  disableShadow
                  disableGray={!showOwned}
                  disableTierRing
                  onClick={() => setModal(ModalType.character, id)}
                />
              </div>
            ) : null;
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function BossVideos({
  bossID,
  characters,
  showOwned,
  clearableOnly,
}: {
  bossID: string;
  characters: Map<string, CharacterSummary>;
  showOwned: boolean;
  clearableOnly: boolean;
}) {
  const { t } = useTranslation();
  const inven = useCheckStore((state) => state.inven);
  const { isPending, data } = useQuery({
    queryKey: ["getBossVideos", bossID],
    queryFn: () => fetchAPI(`boss/${bossID}/video`),
    throwOnError: true,
  });

  if (isPending) return <Loading />;

  const owned = (id: string) => {
    const info = characters.get(id);
    return info !== undefined && inven.includes(getNumber(info));
  };
  // The API leaves out data when the boss has no videos.
  const videos = ((data as APIResponse<BossVideo[]>).data ?? []).filter(
    (video) => !clearableOnly || video.party.every(owned),
  );
  if (videos.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        {t(clearableOnly ? "video.noneClearable" : "video.empty")}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-4">
      {videos.map((video) => (
        <VideoCard
          key={video.id}
          video={video}
          characters={characters}
          showOwned={showOwned}
        />
      ))}
    </div>
  );
}

function Option({
  id,
  checked,
  onChange,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onChange(value === true)}
      />
      <Label htmlFor={id} className="cursor-pointer text-sm">
        {t(`video.${id}`)}
      </Label>
    </div>
  );
}

function VideoPage() {
  const { t } = useTranslation();
  const {
    lastVideoBoss,
    videoShowOwned: showOwned,
    videoClearableOnly: clearableOnly,
    updateLastVideoBoss: setBossID,
    setVideoShowOwned: setShowOwned,
    setVideoClearableOnly: setClearableOnly,
  } = useConfigStore();
  const hall = useHallData();

  if (!hall) return <Loading />;

  // A remembered boss can since have left the list.
  const selected =
    hall.bossIDs.find((id) => id === lastVideoBoss) ?? hall.bossIDs[0];

  return (
    <div className="flex-grow space-y-4 bg-background px-4 py-6">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">{t("frontend.menu.video")}</h2>
        <p className="text-sm text-muted-foreground">
          {t("video.description")}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <BossSelect
          bossIDs={hall.bossIDs}
          value={selected}
          onChange={setBossID}
        />
        <Option id="showOwned" checked={showOwned} onChange={setShowOwned} />
        <Option
          id="clearableOnly"
          checked={clearableOnly}
          onChange={setClearableOnly}
        />
      </div>
      {selected && (
        <BossVideos
          bossID={selected}
          characters={hall.characters}
          showOwned={showOwned}
          clearableOnly={clearableOnly}
        />
      )}
    </div>
  );
}

export default VideoPage;
