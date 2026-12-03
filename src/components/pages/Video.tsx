import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import CharacterAvatar from "../atoms/character/Avatar";
import Loading from "../atoms/Loading";
import SelectValueStack from "../atoms/SelectValueStack";
import useCheckStore from "../../store/useCheckStore";
import useConfigStore from "../../store/useConfigStore";
import { fetchAPI } from "../../util/api";
import { getNumber } from "../../util/func";
import { Calendar, Info } from "lucide-react";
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
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValueStack
          title={t("video.boss")}
          rows={bossIDs.map((id) => t(id))}
        >
          <SelectValue />
        </SelectValueStack>
      </SelectTrigger>
      <SelectContent>
        {bossIDs.map((id) => (
          <SelectItem key={id} value={id}>
            {t(id)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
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
      className="ae-shot"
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
  return (
    <a
      className="ae-video"
      href={watchURL(video.id)}
      target="_blank"
      rel="noreferrer"
    >
      <Thumbnail video={video} />
      <b>{video.title}</b>
      <span className="ae-label">
        <Calendar />
        {new Date(video.publishedAt).toLocaleDateString(i18n.language)}
      </span>
      {video.note && (
        <span className="ae-label whitespace-pre-line">
          <Info />
          {video.note}
        </span>
      )}
      <div className="ae-tiles">
        {video.party.map((id) => {
          const info = characters.get(id);
          return info ? (
            <CharacterAvatar
              key={id}
              info={info}
              disableShadow
              disableGray={!showOwned}
              disableTierRing
            />
          ) : null;
        })}
      </div>
    </a>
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
      <p className="ae-dim py-10 text-center">
        {t(clearableOnly ? "video.noneClearable" : "video.empty")}
      </p>
    );
  }

  return (
    <div className="ae-videos">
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
    <label className="ae-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {t(`video.${id}`)}
    </label>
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
    <main className="ae-main">
      <h1 className="ae-heading">{t("frontend.menu.video")}</h1>
      <div className="ae-dim">{t("video.description")}</div>
      <div className="ae-bar">
        <BossSelect
          bossIDs={hall.bossIDs}
          value={selected}
          onChange={setBossID}
        />
        <div className="ae-options">
          <Option id="showOwned" checked={showOwned} onChange={setShowOwned} />
          <Option
            id="clearableOnly"
            checked={clearableOnly}
            onChange={setClearableOnly}
          />
        </div>
      </div>
      {selected && (
        <BossVideos
          bossID={selected}
          characters={hall.characters}
          showOwned={showOwned}
          clearableOnly={clearableOnly}
        />
      )}
    </main>
  );
}

export default VideoPage;
