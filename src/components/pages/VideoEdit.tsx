import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import Loading from "../atoms/Loading";
import CharacterAvatar from "../atoms/character/Avatar";
import { fetchAPI } from "../../util/api";
import { getCharacterName } from "../../util/func";
import { BossSelect, BossVideo, useHallData, watchURL } from "./Video";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type EditableVideo = BossVideo & { status: string };

const slots = 6;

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
  const [note, setNote] = useState(video.note ?? "");
  const [failed, setFailed] = useState(false);

  const setSlot = (slot: number, id: string) =>
    setParty(party.map((old, i) => (i === slot ? id : old)));
  const chosen = party.filter((id) => id !== "");
  const valid = chosen.length > 0 && chosen.every((id) => characters.has(id));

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
    <Card>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-baseline justify-between gap-3">
          <a
            href={watchURL(video.id)}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-semibold hover:text-primary"
          >
            {video.title}
          </a>
          <span className="shrink-0 text-xs text-muted-foreground">
            {video.status}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {party.map((id, i) => {
            const info = characters.get(id);
            return (
              <div key={i} className="flex flex-col items-center gap-2">
                <Input
                  list="video-edit-characters"
                  value={id}
                  onChange={(event) => setSlot(i, event.target.value.trim())}
                  className="h-8 text-xs"
                />
                {info && (
                  <CharacterAvatar
                    info={info}
                    disableShadow
                    disableGray
                    disableTierRing
                    onClick={() => setSlot(i, "")}
                  />
                )}
              </div>
            );
          })}
        </div>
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
          <Button size="sm" onClick={save} disabled={!valid}>
            {t("video.edit.save")}
          </Button>
        </div>
      </CardContent>
    </Card>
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
  const { isPending, data } = useQuery({
    queryKey: ["getBossVideosForEdit", bossID],
    queryFn: () => fetchAPI(`boss/${bossID}/video/edit`),
    throwOnError: true,
  });

  if (isPending) return <Loading />;

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["getBossVideosForEdit"] });
  return (
    <div className="space-y-3">
      {(data as APIResponse<EditableVideo[]>).data.map((video) => (
        // A discard clears the party, so a new status opens the editor afresh.
        <VideoEditor
          key={`${video.id}/${video.status}`}
          video={video}
          characters={characters}
          onDone={refresh}
        />
      ))}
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
    <div className="mx-auto w-full max-w-5xl flex-grow space-y-4 bg-background px-4 py-6">
      <h2 className="text-lg font-semibold">{t("video.edit.title")}</h2>
      <BossSelect
        bossIDs={hall.bossIDs}
        value={selected}
        onChange={setBossID}
      />
      <datalist id="video-edit-characters">
        {[...hall.characters.values()].map((c) => (
          <option key={c.id} value={c.id}>
            {`${getCharacterName(c, t)} ${c.style}`}
          </option>
        ))}
      </datalist>
      {selected && (
        <BossVideoEditors bossID={selected} characters={hall.characters} />
      )}
    </div>
  );
}

export default VideoEditPage;
