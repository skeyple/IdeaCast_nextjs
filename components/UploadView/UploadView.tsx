"use client";

import { useEffect, useRef, useState } from "react";
import cn from "clsx";
import Nav from "@/components/Nav/Nav";
import Footer from "@/components/Footer/Footer";
import Button from "@/components/Button/Button";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { api, ApiError, errorMessage } from "@/lib/api";
import { LEVELS, TOPICS, type Level, type Podcast, type Tone, type Topic } from "@/lib/data";
import s from "./UploadView.module.scss";

const TONES: Tone[] = ["tomato", "coral", "sun", "pink", "wine", "ink"];
const MAX_MB = 60;

const formatSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

interface VocabRow {
  word: string;
  ru: string;
  definition: string;
  ipa: string;
}
const EMPTY_ROW: VocabRow = { word: "", ru: "", definition: "", ipa: "" };

const MAX_COVER_MB = 5;
const IMAGE_MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

// Обложка уходит отдельным запросом: тело — сам файл, как и у аудио
const uploadCover = async (id: number, file: File) => {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const res = await fetch(`/api/podcasts/${id}/cover`, {
    method: "PUT",
    headers: { "X-Requested-With": "fetch", "Content-Type": IMAGE_MIME[ext] ?? file.type },
    body: file,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? "Cover upload failed");
  }
};

const MIME: Record<string, string> = { mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4" };

// Длительность берём из самого файла: сервер не умеет её определять
const readDuration = (file: File) =>
  new Promise<number>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const done = (fn: () => void) => {
      URL.revokeObjectURL(url);
      fn();
    };
    audio.preload = "metadata";
    audio.onloadedmetadata = () => done(() => (Number.isFinite(audio.duration) ? resolve(Math.round(audio.duration)) : reject(new Error("length"))));
    audio.onerror = () => done(() => reject(new Error("decode")));
    audio.src = url;
  });

// fetch не умеет сообщать прогресс отправки, поэтому файл уходит через XHR
const uploadAudio = (id: number, file: File, type: string, onProgress: (pct: number) => void) =>
  new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `/api/podcasts/${id}/audio`);
    xhr.setRequestHeader("X-Requested-With", "fetch");
    xhr.setRequestHeader("Content-Type", type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress((e.loaded / e.total) * 100);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let message = "Upload failed";
      try {
        message = JSON.parse(xhr.responseText).error ?? message;
      } catch {}
      reject(new Error(message));
    };
    xhr.onerror = () => reject(new Error("Can't reach the server. Please try again in a moment."));
    xhr.send(file);
  });

// Ответ GET /podcasts/:id/edit: выпуск и тексты в том виде, в каком их вводят
interface EditData {
  podcast: Podcast;
  transcript: string;
  translation: string;
  vocab: VocabRow[];
}

type SubmitKind = "draft" | "published" | "saved";

const formatClock = (t: number) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, "0")}`;

// editId задан — редактируем существующий выпуск (черновик, на модерации или опубликованный)
export default function UploadView({ editId }: { editId?: number }) {
  const { user } = useAuth();
  const editing = editId !== undefined;
  const [existing, setExisting] = useState<Podcast | null>(null);
  const [loadError, setLoadError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const fileCardRef = useRef<HTMLDivElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [progress, setProgress] = useState(0);
  const [drag, setDrag] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState<Level>("B1");
  const [topic, setTopic] = useState<Topic>("Study");
  const [tone, setTone] = useState<Tone>("tomato");
  const [withTranscript, setWithTranscript] = useState(true);
  const [transcript, setTranscript] = useState("");
  const [translation, setTranslation] = useState("");
  const [vocab, setVocab] = useState<VocabRow[]>([]);
  const [serverFields, setServerFields] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<{ file?: string; title?: string }>({});
  const [done, setDone] = useState<{ kind: SubmitKind; id: number } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  // Обложка: либо своя картинка, либо цвет. removeCover — убрать уже загруженную при сохранении
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [coverError, setCoverError] = useState("");
  const coverSrc = coverPreview ?? (!removeCover ? existing?.cover ?? null : null);

  useEffect(() => {
    if (editId === undefined || !user) return;
    let cancelled = false;
    api<EditData>(`/podcasts/${editId}/edit`)
      .then((d) => {
        if (cancelled) return;
        const p = d.podcast;
        setExisting(p);
        setTitle(p.title);
        setDescription(p.description);
        setLevel(p.level);
        setTopic(p.topic);
        setTone(p.tone);
        setSeconds(p.seconds);
        setTranscript(d.transcript);
        setTranslation(d.translation);
        setVocab(d.vocab);
        setWithTranscript(!!d.transcript || d.vocab.length > 0);
      })
      .catch((e) => !cancelled && setLoadError(errorMessage(e)));
    return () => {
      cancelled = true;
    };
  }, [editId, user]);

  useEffect(() => () => { if (coverPreview) URL.revokeObjectURL(coverPreview); }, [coverPreview]);

  const pickCover = (f: File | undefined) => {
    if (!f) return;
    if (!IMAGE_MIME[f.name.split(".").pop()?.toLowerCase() ?? ""] && !/^image\/(jpeg|png|webp)$/.test(f.type)) {
      setCoverError("Please choose a JPG, PNG or WebP image.");
      return;
    }
    if (f.size > MAX_COVER_MB * 1024 * 1024) {
      setCoverError(`The image is larger than ${MAX_COVER_MB} MB.`);
      return;
    }
    setCoverError("");
    setRemoveCover(false);
    setCoverFile(f);
    setCoverPreview(URL.createObjectURL(f));
  };

  // Выбор цвета отменяет картинку
  const clearCover = () => {
    setCoverFile(null);
    setCoverPreview(null);
    setCoverError("");
    if (existing?.cover) setRemoveCover(true);
  };

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (!/^audio\//.test(f.type) && !/\.(mp3|wav|m4a)$/i.test(f.name)) {
      setFileError("Please choose an MP3, WAV or M4A file.");
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setFileError(`The file is larger than ${MAX_MB} MB.`);
      return;
    }
    setFileError("");
    setErrors((e) => ({ ...e, file: undefined }));
    setProgress(0);
    setSeconds(0);
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    readDuration(f)
      .then(setSeconds)
      .catch(() => {
        setFile(null);
        setFileError("We couldn't read this audio file. Try another one.");
      });
  };

  const submit = async (kind: SubmitKind) => {
    const er: typeof errors = {};
    const hasAudio = !!file || !!existing?.hasAudio;
    if (!hasAudio) er.file = "Upload an audio file first.";
    else if (file && !seconds) er.file = "Wait a moment, we are reading the file.";
    if (title.trim().length < 3) er.title = "Add a title (at least 3 characters).";
    setErrors(er);
    setFormError("");
    setServerFields({});
    if (Object.keys(er).length) return;

    const body = {
      title: title.trim(),
      description: description.trim(),
      level,
      topic,
      tone,
      seconds,
      transcript: withTranscript ? transcript : "",
      translation: withTranscript ? translation : "",
      vocab: withTranscript ? vocab : [],
    };
    const ext = file?.name.split(".").pop()?.toLowerCase() ?? "";
    const type = MIME[ext] ?? (file?.type || "audio/mpeg");
    setBusy(true);
    setProgress(0);
    // Кнопка «Publish» внизу формы, а полоса загрузки наверху — показываем её
    fileCardRef.current?.scrollIntoView({ block: "center" });
    try {
      if (editing) {
        // Новое аудио загружаем первым: длина в body уже от него
        if (file) await uploadAudio(editId, file, type, setProgress);
        if (coverFile) await uploadCover(editId, coverFile);
        else if (removeCover && existing?.cover) await api(`/podcasts/${editId}/cover`, { method: "DELETE" });
        await api(`/podcasts/${editId}`, { method: "PATCH", body: { ...body, ...(kind === "published" ? { publish: true } : {}) } });
        setProgress(100);
        setDone({ kind, id: editId });
        return;
      }
      const created = await api<Podcast>("/podcasts", { method: "POST", body });
      try {
        await uploadAudio(created.id, file!, type, setProgress);
        if (coverFile) await uploadCover(created.id, coverFile);
        if (kind === "published") await api(`/podcasts/${created.id}`, { method: "PATCH", body: { publish: true } });
      } catch (e) {
        // Не оставляем пустой черновик без звука
        await api(`/podcasts/${created.id}`, { method: "DELETE" }).catch(() => {});
        throw e;
      }
      setProgress(100);
      await new Promise((r) => setTimeout(r, 700));
      setDone({ kind, id: created.id });
    } catch (e) {
      if (e instanceof ApiError && e.fields) setServerFields(e.fields);
      // Ошибки XHR приходят как Error с готовым текстом, ошибки api() — как ApiError
      setFormError(e instanceof Error ? e.message : errorMessage(e));
      setProgress(0);
    } finally {
      setBusy(false);
    }
  };

  const step = done ? 3 : file || existing ? 2 : 1;

  if (user === null) {
    return (
      <>
        <Nav variant="app" />
        <main className={s.main}>
          <div className={s.success}>
            <span className={s.hand}>one step first ✎</span>
            <h1>Log in to upload</h1>
            <p>Only signed-in students can share episodes. It takes about a minute to sign up.</p>
            <div className={s.successActions}>
              <Button href="/login?next=/upload">Log in</Button>
              <Button variant="paper" href="/register">
                Sign up
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (user && !user.university) {
    return (
      <>
        <Nav variant="app" />
        <main className={s.main}>
          <div className={s.success}>
            <span className={s.hand}>one more thing ✎</span>
            <h1>Choose your university</h1>
            <p>It shows next to your name on every episode you publish.</p>
            <div className={s.successActions}>
              <Button href="/welcome?next=/upload">Finish profile</Button>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (editing && loadError) {
    return (
      <>
        <Nav variant="app" />
        <main className={s.main}>
          <div className={s.success}>
            <h1>Can’t open this episode</h1>
            <p>{loadError}</p>
            <div className={s.successActions}>
              <Button href="/library">Back to library</Button>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (done) {
    return (
      <>
        <Nav variant="app" />
        <main className={s.main}>
          <div className={s.success}>
            <span className={s.hand}>{done.kind === "published" ? "you did it ♥" : "saved for later"}</span>
            <h1>{done.kind === "published" ? "Your episode is on its way!" : done.kind === "saved" ? "Changes saved" : "Draft saved"}</h1>
            <p>
              {done.kind === "published"
                ? "Our editors will check the audio and publish it in the catalog within a day."
                : "You can come back and finish it any time from your library."}
            </p>
            <div className={s.successActions}>
              <Button href={`/podcasts/${done.id}`}>Open episode</Button>
              {editing ? (
                <Button variant="paper" href="/library">
                  Back to library
                </Button>
              ) : (
                <Button variant="paper" onClick={() => location.reload()}>
                  Upload another
                </Button>
              )}
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Nav variant="app" />
      <main className={s.main}>
        <div className={s.head}>
          <h1 className={s.h1}>{editing ? "Edit your episode" : "Upload your episode"}</h1>
          <span className={s.hand}>{editing ? (existing?.status === "draft" ? "this one is a draft" : "make it even better ♥") : "we will prepare everything ♥"}</span>
        </div>

        <ol className={s.steps} aria-label="Progress">
          {["File", "Details", "Publish"].map((t, i) => (
            <li key={t} className={cn(s.stepChip, i + 1 <= step && s.stepOn, i + 1 === step && s.stepNow)}>
              {i + 1} {t}
            </li>
          ))}
        </ol>

        <div className={s.layout}>
          <div className={s.left}>
            <div
              className={cn(s.drop, drag && s.dragging)}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                pick(e.dataTransfer.files[0]);
              }}
            >
              <span className={s.arrow} aria-hidden="true">
                ↑
              </span>
              <h2>{existing?.hasAudio ? "Replace the audio (optional)" : "Drop your audio here"}</h2>
              <p>MP3, WAV or M4A · up to {MAX_MB} MB</p>
              <Button variant="sun" onClick={() => inputRef.current?.click()}>
                Choose a file
              </Button>
              <input ref={inputRef} type="file" accept="audio/*,.mp3,.wav,.m4a" hidden onChange={(e) => pick(e.target.files?.[0])} />
            </div>
            {(fileError || errors.file) && (
              <p className={s.error} role="alert">
                {fileError || errors.file}
              </p>
            )}

            {editing && existing?.hasAudio && !file && (
              <div className={s.file}>
                <div className={s.fileTop}>
                  <span className={s.note} aria-hidden="true">
                    ♪
                  </span>
                  <div className={s.fileInfo}>
                    <b>Current audio</b>
                    <span>{formatClock(existing.seconds)} · uploaded</span>
                  </div>
                </div>
              </div>
            )}

            {file && (
              <div className={s.file} ref={fileCardRef}>
                <div className={s.fileTop}>
                  <span className={s.note} aria-hidden="true">
                    ♪
                  </span>
                  <div className={s.fileInfo}>
                    <b>{file.name}</b>
                    <span>{formatSize(file.size)}</span>
                  </div>
                  <b className={s.percent}>{busy ? `${Math.round(progress)}%` : seconds ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` : "…"}</b>
                  <button type="button" className={s.remove} aria-label="Remove file" disabled={busy} onClick={() => { setFile(null); setProgress(0); }}>
                    ✕
                  </button>
                </div>
                <div className={cn(s.bar, busy && s.barBusy)} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
                  <i style={{ width: `${progress}%` }} />
                </div>
                {busy && (
                  <p className={s.status} aria-live="polite">
                    {progress < 100
                      ? `Uploading to the server… ${formatSize((file.size * progress) / 100)} of ${formatSize(file.size)}`
                      : "Uploaded — saving your episode…"}
                  </p>
                )}
              </div>
            )}

            <aside className={s.tips}>
              <span className={s.hand}>tips from the guys ✎</span>
              <ul>
                <li>Record in a quiet room — headphones with a mic are enough.</li>
                <li>A short, clear title gets more clicks than a long one.</li>
                <li>Add a transcript: learners love reading along.</li>
              </ul>
            </aside>
          </div>

          <form className={s.form} onSubmit={(e) => e.preventDefault()} noValidate>
            <div className={cn(s.field, errors.title && s.invalid)}>
              <label htmlFor="title">Episode title</label>
              <input id="title" placeholder="For example: How I survived exam season" value={title} onChange={(e) => { setTitle(e.target.value); setErrors((er) => ({ ...er, title: undefined })); }} />
              {errors.title && <p className={s.error}>{errors.title}</p>}
            </div>
            <div className={s.field}>
              <label htmlFor="desc">Description</label>
              <textarea id="desc" rows={4} placeholder="What is the episode about and who is it for?" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            <fieldset className={s.group}>
              <legend>English level</legend>
              <div className={s.chips}>
                {LEVELS.map((l) => (
                  <button key={l} type="button" className={cn(s.chip, level === l && s.chipOn)} aria-pressed={level === l} onClick={() => setLevel(l)}>
                    {l}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className={s.group}>
              <legend>Topic</legend>
              <div className={s.chips}>
                {TOPICS.map((t) => (
                  <button key={t} type="button" className={cn(s.chip, topic === t && s.chipOn)} aria-pressed={topic === t} onClick={() => setTopic(t)}>
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className={s.group}>
              <legend>Cover</legend>
              <div className={s.covers}>
                <button
                  type="button"
                  className={cn(s.coverUpload, coverSrc && s.swatchOn)}
                  aria-label={coverSrc ? "Change cover image" : "Upload your own cover image"}
                  onClick={() => coverInputRef.current?.click()}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {coverSrc ? <img src={coverSrc} alt="" className={s.coverPreview} /> : "+"}
                </button>
                <input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" hidden onChange={(e) => { pickCover(e.target.files?.[0]); e.target.value = ""; }} />
                {TONES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={cn(s.swatch, s[t], !coverSrc && tone === t && s.swatchOn)}
                    aria-pressed={!coverSrc && tone === t}
                    aria-label={`${t} cover`}
                    onClick={() => {
                      clearCover();
                      setTone(t);
                    }}
                  />
                ))}
              </div>
              <p className={s.hint}>Use your own image (JPG, PNG or WebP, up to {MAX_COVER_MB} MB) or pick a color. A square picture works best.</p>
              {coverError && (
                <p className={s.error} role="alert">
                  {coverError}
                </p>
              )}
            </fieldset>

            <div className={s.toggle}>
              <div>
                <b>Add a transcript</b>
                <p>Listeners can read along and save words.</p>
              </div>
              <button type="button" role="switch" aria-checked={withTranscript} aria-label="Add a transcript" className={cn(s.switch, withTranscript && s.switchOn)} onClick={() => setWithTranscript((v) => !v)}>
                <i />
              </button>
            </div>
            {withTranscript && (
              <div className={s.field}>
                <label htmlFor="tr">Transcript (optional)</label>
                <textarea id="tr" rows={4} placeholder={"Paste the text of your episode here…\nor add a time to every phrase:\n[00:00-00:06] Hi everyone, and welcome to IdeaCast.\n[00:06-00:14] My name is Anna and today we talk about exams."} value={transcript} onChange={(e) => setTranscript(e.target.value)} />
                <p className={s.hint}>Optional timestamps: [mm:ss-mm:ss] at the start of a line. Without them, sentences are spread evenly across the audio.</p>
                {serverFields.transcript && <p className={s.error}>{serverFields.transcript}</p>}
              </div>
            )}
            {withTranscript && (
              <div className={cn(s.field, serverFields.translation && s.invalid)}>
                <label htmlFor="tl">Translation into Russian (optional)</label>
                <textarea
                  id="tl"
                  rows={4}
                  placeholder="One line for each phrase of the transcript, in the same order"
                  value={translation}
                  onChange={(e) => setTranslation(e.target.value)}
                />
                <p className={s.hint}>Listeners switch between English and Русский. Sentences are matched by order.</p>
                {serverFields.translation && <p className={s.error}>{serverFields.translation}</p>}
              </div>
            )}
            {withTranscript && (
              <fieldset className={s.group}>
                <legend>Words to learn (optional)</legend>
                <p className={s.hint}>Add a word exactly as it appears in the text: it gets highlighted, and a tap shows the translation.</p>
                {vocab.map((v, i) => (
                  <div key={i} className={s.vocabRow}>
                    <input aria-label="Word" placeholder="word" value={v.word} onChange={(e) => setVocab((vs) => vs.map((x, k) => (k === i ? { ...x, word: e.target.value } : x)))} />
                    <input aria-label="Translation" placeholder="перевод" value={v.ru} onChange={(e) => setVocab((vs) => vs.map((x, k) => (k === i ? { ...x, ru: e.target.value } : x)))} />
                    <input aria-label="Definition" placeholder="meaning in English" value={v.definition} onChange={(e) => setVocab((vs) => vs.map((x, k) => (k === i ? { ...x, definition: e.target.value } : x)))} />
                    <input aria-label="Pronunciation" placeholder="/pronunciation/" value={v.ipa} onChange={(e) => setVocab((vs) => vs.map((x, k) => (k === i ? { ...x, ipa: e.target.value } : x)))} />
                    <button type="button" className={s.rowRemove} aria-label="Remove word" onClick={() => setVocab((vs) => vs.filter((_, k) => k !== i))}>
                      ✕
                    </button>
                  </div>
                ))}
                {serverFields.vocab && <p className={s.error}>{serverFields.vocab}</p>}
                <button type="button" className={s.addWord} disabled={vocab.length >= 60} onClick={() => setVocab((vs) => [...vs, { ...EMPTY_ROW }])}>
                  + Add a word
                </button>
              </fieldset>
            )}

            {formError && (
              <p className={s.error} role="alert">
                {formError}
              </p>
            )}
            <div className={s.actions}>
              {editing ? (
                <>
                  <Button variant="paper" disabled={busy || !existing} onClick={() => submit("saved")}>
                    {busy ? "Saving…" : "Save changes"}
                  </Button>
                  {existing?.status === "draft" && (
                    <Button disabled={busy} onClick={() => submit("published")}>
                      Publish
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <Button variant="paper" disabled={busy} onClick={() => submit("draft")}>
                    Save draft
                  </Button>
                  <Button disabled={busy} onClick={() => submit("published")}>
                    {busy ? (file ? `Uploading ${Math.round(progress)}%` : "Saving…") : "Publish"}
                  </Button>
                </>
              )}
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}
