import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Plus, X } from "lucide-react";
import Loading from "../atoms/Loading";
import CharacterAvatar from "../atoms/character/Avatar";
import useConfigStore from "../../store/useConfigStore";
import { AECharacterStyles } from "../../constants/enum";
import { fetchAPI } from "../../util/api";
import { matchesCharacterSearch } from "../../util/func";
import { BossSelect, BossVideo, useHallData } from "./Video";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type EditableVideo = BossVideo & { status: string };

const slots = 6;

// Search results shown at once; a name narrows them down.
const maxResults = 60;

function CharacterSearch({
  characters,
  onPick,
}: {
  characters: Map<string, CharacterSummary>;
  onPick: (id: string) => void;
}) {
  const { t } = useTranslation();
  const showRealName = useConfigStore((state) => state.showRealName);
  const [word, setWord] = useState("");
  // A ☆4 card is read as its NS style, so a party never holds one.
  const found = [...characters.values()]
    .filter(
      (c) =>
        c.style !== AECharacterStyles.four &&
        matchesCharacterSearch(c, t, word, showRealName),
    )
    .slice(0, maxResults);
  return (
    <div className="space-y-3">
      <Input
        value={word}
        onChange={(event) => setWord(event.target.value)}
        placeholder={t("video.edit.search")}
      />
      <div className="grid max-h-80 grid-cols-[repeat(auto-fill,75px)] justify-center gap-3 overflow-y-auto p-2">
        {found.map((c) => (
          <CharacterAvatar
            key={c.id}
            info={c}
            disableShadow
            disableGray
            disableTierRing
            onClick={() => onPick(c.id)}
          />
        ))}
      </div>
    </div>
  );
}

function PartySlots({
  party,
  active,
  characters,
  onSelect,
  onClear,
}: {
  party: string[];
  active: number;
  characters: Map<string, CharacterSummary>;
  onSelect: (slot: number) => void;
  onClear: (slot: number) => void;
}) {
  return (
    <div className="grid grid-cols-3 justify-items-center gap-4 sm:grid-cols-6">
      {party.map((id, i) => {
        const info = characters.get(id);
        return (
          <div
            key={i}
            className={cn(
              "relative rounded-md p-1 ring-2",
              i === active ? "ring-primary" : "ring-transparent",
            )}
          >
            {info ? (
              <>
                <CharacterAvatar
                  info={info}
                  disableShadow
                  disableGray
                  disableTierRing
                  onClick={() => onSelect(i)}
                />
                <button
                  type="button"
                  aria-label="clear"
                  onClick={() => onClear(i)}
                  className="absolute -top-2 -right-2 z-20 rounded-full bg-destructive p-0.5 text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </>
            ) : (
              <button
                type="button"
                aria-label="add"
                onClick={() => onSelect(i)}
                className="flex h-[75px] w-[75px] items-center justify-center rounded-[3px] border-2 border-dashed text-muted-foreground"
              >
                <Plus className="h-6 w-6" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function VideoEditor({
  video,
  characters,
  onDone,
}: {
  video: EditableVideo;
  characters: Map<string, CharacterSummary>;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const [party, setParty] = useState(() =>
    Array.from({ length: slots }, (_, i) => video.party?.[i] ?? ""),
  );
  const [active, setActive] = useState(0);
  const [note, setNote] = useState(video.note ?? "");
  const [failed, setFailed] = useState(false);

  const setSlot = (slot: number, id: string) =>
    setParty(party.map((old, i) => (i === slot ? id : old)));
  const pick = (id: string) => {
    setSlot(active, id);
    setActive(Math.min(active + 1, slots - 1));
  };
  // A slot holding an id AE Check does not know shows empty, so it is not sent either.
  const chosen = party.filter((id) => characters.has(id));

  const send = async (options: RequestInit) => {
    const done = await fetchAPI(`video/${video.id}`, options);
    setFailed(done === null);
    if (done) onDone();
  };
  const save = () =>
    send({
      method: "PUT",
      body: JSON.stringify({ party: chosen, note: note.trim() || null }),
    });
  const discard = () => {
    if (window.confirm(t("video.edit.discardConfirm"))) {
      send({ method: "DELETE" });
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="space-y-2">
        <iframe
          src={`https://www.youtube.com/embed/${video.id}`}
          title={video.title}
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
          className="aspect-video w-full rounded-lg border-0"
        />
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-semibold">{video.title}</h3>
          <span className="shrink-0 text-xs text-muted-foreground">
            {video.status}
          </span>
        </div>
      </div>
      <div className="space-y-4">
        <PartySlots
          party={party}
          active={active}
          characters={characters}
          onSelect={setActive}
          onClear={(slot) => {
            setSlot(slot, "");
            setActive(slot);
          }}
        />
        <CharacterSearch characters={characters} onPick={pick} />
        <Textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={t("video.edit.note")}
          rows={2}
        />
        <div className="flex items-center justify-end gap-2">
          {failed && (
            <span className="text-xs text-destructive">
              {t("video.edit.failed")}
            </span>
          )}
          <Button variant="outline" size="sm" onClick={discard}>
            {t("video.edit.discard")}
          </Button>
          <Button size="sm" onClick={save} disabled={chosen.length === 0}>
            {t("video.edit.save")}
          </Button>
        </div>
      </div>
    </div>
  );
}

function VideoList({
  videos,
  selected,
  onSelect,
}: {
  videos: EditableVideo[];
  selected: string;
  onSelect: (videoID: string) => void;
}) {
  return (
    <ul className="max-h-[70vh] space-y-1 overflow-y-auto">
      {videos.map((video) => (
        <li key={video.id}>
          <button
            type="button"
            onClick={() => onSelect(video.id)}
            className={cn(
              "w-full rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted",
              video.id === selected && "bg-muted font-semibold",
            )}
          >
            <span className="line-clamp-2">{video.title}</span>
            <span
              className={cn(
                "text-[11px]",
                video.status === "analyzed"
                  ? "text-primary"
                  : "text-muted-foreground",
              )}
            >
              {video.status}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function BossVideoEditors({
  bossID,
  characters,
}: {
  bossID: string;
  characters: Map<string, CharacterSummary>;
}) {
  const queryClient = useQueryClient();
  const [videoID, setVideoID] = useState<string>();
  const { isPending, data } = useQuery({
    queryKey: ["getBossVideosForEdit", bossID],
    queryFn: () => fetchAPI(`boss/${bossID}/video/edit`),
    throwOnError: true,
  });

  if (isPending) return <Loading />;

  // The API leaves out data when the boss has no videos.
  const videos = (data as APIResponse<EditableVideo[]>).data ?? [];
  const video = videos.find((v) => v.id === videoID) ?? videos[0];
  if (!video) return null;
  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <VideoList videos={videos} selected={video.id} onSelect={setVideoID} />
      {/* A discard clears the party, so a new status opens the editor afresh. */}
      <VideoEditor
        key={`${video.id}/${video.status}`}
        video={video}
        characters={characters}
        onDone={() =>
          queryClient.invalidateQueries({
            queryKey: ["getBossVideosForEdit"],
          })
        }
      />
    </div>
  );
}

// The local editor: every video of a boss, whatever its status, with its party and note to correct.
function VideoEditPage() {
  const { t } = useTranslation();
  const [bossID, setBossID] = useState<string>();
  const hall = useHallData();

  if (!hall) return <Loading />;

  const selected = bossID ?? hall.bossIDs[0];
  return (
    <div className="w-full flex-grow space-y-4 bg-background px-4 py-6">
      <h2 className="text-lg font-semibold">{t("video.edit.title")}</h2>
      <BossSelect
        bossIDs={hall.bossIDs}
        value={selected}
        onChange={setBossID}
      />
      {selected && (
        <BossVideoEditors bossID={selected} characters={hall.characters} />
      )}
    </div>
  );
}

export default VideoEditPage;
