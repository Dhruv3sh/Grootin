import { useEffect, useMemo, useState } from "react";
import { SiApplemusic, SiSpotify, SiYoutubemusic } from "react-icons/si";
import { FaAmazon, FaMusic } from "react-icons/fa";
import "./NewReleasePage.css";

type Track = {
  audioName: string;
  title: string;
  explicit: boolean;
  isrc: string;
  language: string;
  genre: string;
  subGenre: string;
  productionYear: string;
};
type Draft = {
  title: string;
  artist: string;
  genre: string;
  type: "Single" | "EP";
  date: string;
  tracks: Track[];
  stores: string[];
};
type Release = {
  id: string;
  title: string;
  type: string;
  date: string;
  artist: string;
  status: "Submitted";
};
const stores = [
  "Spotify",
  "Apple Music",
  "JioSaavn",
  "YouTube Music",
  "Amazon Music",
];
const storeIcons = {
  Spotify: SiSpotify,
  "Apple Music": SiApplemusic,
  JioSaavn: FaMusic,
  "YouTube Music": SiYoutubemusic,
  "Amazon Music": FaAmazon,
};
const genres = [
  "Pop",
  "Hip-hop / Rap",
  "Electronic",
  "Rock",
  "R&B / Soul",
  "Indie",
  "Jazz",
  "Classical",
  "Folk",
  "Other",
];
const languages = [
  "English",
  "Hindi",
  "Spanish",
  "French",
  "Portuguese",
  "Other",
];
const subGenres = [
  "Dance Pop",
  "Alternative",
  "Acoustic",
  "Trap",
  "House",
  "Other",
];
const newTrack = (): Track => ({
  audioName: "",
  title: "",
  explicit: false,
  isrc: "",
  language: "",
  genre: "",
  subGenre: "",
  productionYear: String(new Date().getFullYear()),
});
const blank: Draft = {
  title: "",
  artist: "",
  genre: "",
  type: "Single",
  date: "",
  tracks: [newTrack()],
  stores: [],
};
const todayPlusSeven = () => {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().slice(0, 10);
};
const displayDate = (value: string) => {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};
const read = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};
function StoreIcon({ name }: { name: string }) {
  const Icon = storeIcons[name as keyof typeof storeIcons];
  return <Icon aria-hidden="true" />;
}

function NewReleasePage() {
  const [form, setForm] = useState<Draft>(() => ({
    ...blank,
    ...read<Draft>("grootin-draft", blank),
  }));
  const [releases, setReleases] = useState<Release[]>(() =>
    read("grootin-releases", []),
  );
  const [art, setArt] = useState<string | null>(null);
  const [artError, setArtError] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState("");
  const [openTracks, setOpenTracks] = useState<number[]>([0]);

  useEffect(() => {
    localStorage.setItem("grootin-draft", JSON.stringify(form));
  }, [form]);
  useEffect(() => {
    localStorage.setItem("grootin-releases", JSON.stringify(releases));
  }, [releases]);
  const update = (key: keyof Draft, value: Draft[keyof Draft]) =>
    setForm((current) => ({ ...current, [key]: value }));
  const mark = (key: string) =>
    setTouched((current) => ({ ...current, [key]: true }));
  const trackCount = form.type === "Single" ? 1 : form.tracks.length;

  const errors = useMemo(
    () => ({
      title: form.title.trim() ? "" : "Enter a release title.",
      artist: form.artist.trim() ? "" : "Enter the primary artist.",
      genre: form.genre ? "" : "Choose a genre.",
      date:
        form.date && form.date >= todayPlusSeven()
          ? ""
          : "Choose a date at least 7 days from today.",
      tracks: form.tracks.map((track) => ({
        audioName: track.audioName ? "" : " Upload an audio track",
        title: track.title.trim() ? "" : "Enter a track title.",
        isrc:
          !track.isrc ||
          /^[A-Z]{2}[A-Z0-9]{3}\d{7}$/.test(track.isrc.toUpperCase())
            ? ""
            : "Use 12 characters: 2 letters, 3 letters or digits, then 7 digits.",
      })),
      stores: form.stores.length ? "" : "Select at least one store.",
      cover: artError || (!art ? "Upload a JPG or PNG cover art." : ""),
    }),
    [form, art, artError],
  );

  const trackCountValid =
    form.type === "Single"
      ? form.tracks.length === 1
      : form.tracks.length >= 2 && form.tracks.length <= 6;
  const valid =
    trackCountValid &&
    !errors.title &&
    !errors.artist &&
    !errors.genre &&
    !errors.date &&
    !errors.tracks.every((track) => track.audioName || track.title) &&
    !errors.stores &&
    !errors.cover;
    
  const showError = (key: string, message: string) =>
    (touched[key] || touched.submit) && message ? (
      <small className="error">{message}</small>
    ) : null;
  const setTrack = (index: number, key: keyof Track, value: string | boolean) =>
    update(
      "tracks",
      form.tracks.map((track, i) =>
        i === index ? { ...track, [key]: value } : track,
      ),
    );
  const toggleTrack = (index: number) =>
    setOpenTracks((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index],
    );
  const uploadArt = async (file?: File) => {
    setArtError("");
    setArt(null);
    mark("cover");
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setArtError("Upload a JPG or PNG image.");
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    await new Promise<void>((resolve) => {
      image.onload = () => resolve();
      image.onerror = () => resolve();
    });
    URL.revokeObjectURL(url);
    if (image.width !== image.height) {
      setArtError("Cover art must be square.");
      return;
    }
    if (image.width < 3000 || image.height < 3000) {
      setArtError("Cover art must be at least 3000 × 3000 px.");
      return;
    }
    setArt(URL.createObjectURL(file));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTouched({
      submit: true,
      title: true,
      artist: true,
      genre: true,
      date: true,
      cover: true,
      stores: true,
      ...Object.fromEntries(
        form.tracks.flatMap((_, index) => [
          [`track-${index}-audioName`, true],
          [`track-${index}-isrc`, true],
        ]),
      ),
    });
    if (!valid) {
      document
        .querySelector<HTMLElement>('[data-invalid="true"]')
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setReleases((current) => [
      {
        id: crypto.randomUUID(),
        title: form.title.trim(),
        type: form.type,
        date: form.date,
        artist: form.artist.trim(),
        status: "Submitted",
      },
      ...current,
    ]);
    setForm(blank);
    setArt(null);
    setTouched({});
    setNotice("Release submitted successfully.");
    setOpenTracks([0]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <div className="app-shell release-page">
      <main id="top">
        <div className="heading release-page__heading">
          <div>
            <p className="eyebrow release-page__eyebrow">RELEASE MANAGER</p>
            <h1 className="release-page__title">
              New{" "}
              <span className="heading-gradient release-page__title-accent">
                release
              </span>
            </h1>
            <p className="subheading release-page__subtitle">
              Get your music ready for the world.
            </p>
          </div>
        </div>
        {notice && (
          <div role="status" className="success">
            ✓ {notice}
            <button onClick={() => setNotice("")} aria-label="Dismiss">
              ×
            </button>
          </div>
        )}

        <form onSubmit={submit} noValidate>
          <section className="panel release-page__section">
            <div className="section-head release-page__section-head">
              <span className="step release-page__step">01</span>
              <div>
                <h2>Release details</h2>
                <p>Tell us the essentials about your release.</p>
              </div>
            </div>
            <div className="fields">
              <label className="wide">
                <span>
                  Release title <em>*</em>
                </span>
                <input
                  data-invalid={Boolean(
                    errors.title && (touched.title || touched.submit),
                  )}
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  onBlur={() => mark("title")}
                  placeholder="e.g. A new beginning"
                  maxLength={50}
                />
                {showError("title", errors.title)}
              </label>
              <label>
                <span>
                  Primary artist <em>*</em>
                </span>
                <input
                  data-invalid={Boolean(
                    errors.artist && (touched.artist || touched.submit),
                  )}
                  value={form.artist}
                  onChange={(e) => update("artist", e.target.value)}
                  onBlur={() => mark("artist")}
                  placeholder="Artist or band name"
                  maxLength={20}
                />
                {showError("artist", errors.artist)}
              </label>
              <label>
                <span>
                  Genre <em>*</em>
                </span>
                <select
                  data-invalid={Boolean(
                    errors.genre && (touched.genre || touched.submit),
                  )}
                  value={form.genre}
                  onChange={(e) => update("genre", e.target.value)}
                  onBlur={() => mark("genre")}
                >
                  <option value="">Select a genre</option>
                  {genres.map((genre) => (
                    <option key={genre}>{genre}</option>
                  ))}
                </select>
                {showError("genre", errors.genre)}
              </label>
              <label>
                Release type
                <select
                  value={form.type}
                  onChange={(e) => {
                    const type = e.target.value as Draft["type"];
                    update("type", type);
                    update(
                      "tracks",
                      type === "Single"
                        ? [form.tracks[0] ?? newTrack()]
                        : form.tracks.length < 2
                          ? [...form.tracks, newTrack()]
                          : form.tracks,
                    );
                  }}
                >
                  {["Single", "EP"].map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="panel cover-art">
            <div className="section-head">
              <span className="step release-page__step">02</span>
              <div>
                <h2>
                  Cover art <em>*</em>
                </h2>
                <p>Square JPG or PNG · at least 3000 × 3000 px</p>
              </div>
            </div>
            <label
              className="upload"
              data-invalid={Boolean(
                errors.cover && (touched.cover || touched.submit),
              )}
            >
              {art ? (
                <img src={art} alt="Cover art preview" />
              ) : (
                <span className="upload-icon">↥</span>
              )}
              <strong>{art ? "Cover art ready" : "Choose cover art"}</strong>
              <span>
                {art
                  ? "Click to replace image"
                  : "JPG or PNG · 3000 × 3000 px minimum"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={(e) => void uploadArt(e.target.files?.[0])}
              />
            </label>
            {showError("cover", errors.cover)}
          </section>

          <section className="panel tracks-panel">
            <div className="section-head">
              <span className="step release-page__step">03</span>
              <div>
                <h2>
                  Tracks <span className="count">{trackCount}</span>
                </h2>
                <p>Add the tracks included in this release.</p>
              </div>
            </div>
            <div className="track-cards">
              {form.tracks.map((track, index) => (
                <article className="track-card" key={index}>
                  <button
                    type="button"
                    className="track-card-head"
                    onClick={() => toggleTrack(index)}
                    aria-expanded={openTracks.includes(index)}
                  >
                    <span className="track-card-number">{index + 1}</span>
                    <strong>Track {index + 1}</strong>
                    {track.audioName || ""}
                    {form.type === "EP" && form.tracks.length > 2 && (
                      <span
                        role="button"
                        tabIndex={0}
                        className="remove-track"
                        onClick={(event) => {
                          event.stopPropagation();
                          update(
                            "tracks",
                            form.tracks.filter((_, item) => item !== index),
                          );
                          setOpenTracks((current) =>
                            current
                              .filter((item) => item !== index)
                              .map((item) => (item > index ? item - 1 : item)),
                          );
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            event.stopPropagation();
                            update(
                              "tracks",
                              form.tracks.filter((_, item) => item !== index),
                            );
                          }
                        }}
                      >
                        Remove
                      </span>
                    )}
                    <svg
                      className={`chevron${openTracks.includes(index) ? " is-open" : ""}`}
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                    >
                      <path d="m5 7.5 5 5 5-5" />
                    </svg>
                  </button>
                  {openTracks.includes(index) && (
                    <div className="track-card-body">
                      <label className="audio-label">
                        <span>
                          Audio file<em> *</em>
                        </span>
                        <div className="audio-drop">
                          <span className="upload-icon">↥</span>
                          <strong>
                            {track.audioName || "Drop WAV or click to browse"}
                          </strong>
                          <span>
                            WAV · 16-bit or 24-bit · Stereo · 44.1–96 kHz · max
                            200 MB
                          </span>
                          <input
                            type="file"
                            accept="audio/wav,audio/x-wav"
                            data-invalid={Boolean(
                              errors.tracks[index]?.audioName &&
                              (touched[`track-${index}-title`] ||
                                touched.submit),
                            )}
                            onChange={(e) =>
                              setTrack(
                                index,
                                "audioName",
                                e.target.files?.[0]?.name ?? "",
                              )
                            }
                          />
                          {showError(
                            `track-${index}-title`,
                            errors.tracks[index]?.audioName,
                          )}
                        </div>
                      </label>
                      <div className="track-fields">
                        <label>
                          <span>
                            Track title <em>*</em>
                          </span>
                          <input
                            data-invalid={Boolean(
                              errors.tracks[index]?.title &&
                              (touched[`track-${index}-title`] ||
                                touched.submit),
                            )}
                            value={track.title}
                            onChange={(e) =>
                              setTrack(index, "title", e.target.value)
                            }
                            onBlur={() => mark(`track-${index}-title`)}
                            placeholder="Track title"
                            maxLength={50}
                          />
                          {showError(
                            `track-${index}-title`,
                            errors.tracks[index]?.title,
                          )}
                        </label>
                        <label>
                          <span>
                            Language{" "}
                            <span className="optional">(optional)</span>
                          </span>
                          <select
                            value={track.language}
                            onChange={(e) =>
                              setTrack(index, "language", e.target.value)
                            }
                          >
                            <option value="">Select language</option>
                            {languages.map((language) => (
                              <option key={language}>{language}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Genre
                          <select
                            value={track.genre}
                            onChange={(e) =>
                              setTrack(index, "genre", e.target.value)
                            }
                          >
                            <option value="">Select genre</option>
                            {genres.map((genre) => (
                              <option key={genre}>{genre}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          <span>
                            Sub-genre{" "}
                            <span className="optional">(optional)</span>
                          </span>
                          <select
                            value={track.subGenre}
                            onChange={(e) =>
                              setTrack(index, "subGenre", e.target.value)
                            }
                          >
                            <option value="">Select sub-genre</option>
                            {subGenres.map((genre) => (
                              <option key={genre}>{genre}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          <span>
                            Production year
                            <span className="optional">(optional)</span>
                          </span>
                          <input
                            inputMode="numeric"
                            value={track.productionYear}
                            onChange={(e) =>
                              setTrack(index, "productionYear", e.target.value)
                            }
                            placeholder={String(new Date().getFullYear())}
                            maxLength={4}
                          />
                        </label>
                        <label>
                          Explicit content
                          <select
                            value={track.explicit ? "Explicit" : "None (Clean)"}
                            onChange={(e) =>
                              setTrack(
                                index,
                                "explicit",
                                e.target.value === "Explicit",
                              )
                            }
                          >
                            <option>None (Clean)</option>
                            <option>Explicit</option>
                          </select>
                        </label>
                        <label>
                          <span>
                            ISRC <span className="optional">(optional)</span>
                          </span>
                          <input
                            data-invalid={Boolean(
                              errors.tracks[index]?.isrc &&
                              (touched[`track-${index}-isrc`] ||
                                touched.submit),
                            )}
                            value={track.isrc}
                            onChange={(e) =>
                              setTrack(
                                index,
                                "isrc",
                                e.target.value.toUpperCase(),
                              )
                            }
                            onBlur={() => mark(`track-${index}-isrc`)}
                            placeholder="Leave blank — auto-assigned after submission"
                            maxLength={12}
                          />
                          {showError(
                            `track-${index}-isrc`,
                            errors.tracks[index]?.isrc,
                          )}
                        </label>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
            {form.type === "EP" && (
              <button
                type="button"
                className="text-button"
                disabled={form.tracks.length >= 6}
                onClick={() => {
                  update("tracks", [...form.tracks, newTrack()]);
                  setOpenTracks((current) => [...current, form.tracks.length]);
                }}
              >
                ＋ Add track
              </button>
            )}
          </section>

          <section className="panel store-panel">
            <div className="section-head">
              <span className="step release-page__step">04</span>
              <div>
                <h2>Stores</h2>
                <p>Choose where listeners can find your music.</p>
              </div>
            </div>
            <label className="select-all">
              <input
                type="checkbox"
                checked={form.stores.length === stores.length}
                onChange={(e) => {
                  update("stores", e.target.checked ? stores : []);
                  mark("stores");
                }}
              />{" "}
              Select all stores
            </label>
            <div className="store-grid">
              {stores.map((store) => (
                <label
                  className={`store${form.stores.includes(store) ? " is-selected" : ""}`}
                  key={store}
                >
                  <input
                    className="store-checkbox"
                    type="checkbox"
                    checked={form.stores.includes(store)}
                    onChange={(e) => {
                      update(
                        "stores",
                        e.target.checked
                          ? [...form.stores, store]
                          : form.stores.filter((item) => item !== store),
                      );
                      mark("stores");
                    }}
                  />
                  <span className="store-logo">
                    <span
                      className={`store-icon store-icon-${store.toLowerCase().replaceAll(" ", "-")}`}
                    >
                      <StoreIcon name={store} />
                    </span>
                  </span>
                  {store}
                </label>
              ))}
            </div>
            {showError("stores", errors.stores)}
          </section>

          <section className="panel release-date-panel release-page__section release-page__section--date">
            <div className="section-head release-page__section-head">
              <span className="step release-page__step">05</span>
              <div>
                <h2>Release date</h2>
                <p>Pick a date that gives stores time to prepare.</p>
              </div>
            </div>
            <label className="date-label">
              <span className="date-label-text">
                Select date <em>*</em>
              </span>
              <input
                type="date"
                min={todayPlusSeven()}
                data-invalid={Boolean(
                  errors.date && (touched.date || touched.submit),
                )}
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
                onBlur={() => mark("date")}
              />
            </label>
            <p className="date-hint">
              Earliest available: <strong>7 days</strong> from today — stores
              need that runway to schedule a release properly.
            </p>
            <div className="date-callout">
              <span className="date-info-icon">i</span>
              <p>
                We recommend scheduling at least <strong>7 days</strong> from
                today for stores to review. A <strong>Friday release</strong>{" "}
                typically performs best.
              </p>
            </div>
            <button
              type="button"
              className="recommended-date"
              onClick={() => {
                update("date", todayPlusSeven());
                mark("date");
              }}
            >
              Use recommended date ({displayDate(todayPlusSeven())})
            </button>
            {showError("date", errors.date)}
          </section>

          <div className="submit-row">
            <span>
              {valid
                ? "Everything looks good."
                : "Complete the required fields to submit."}
            </span>
            <button
              className="submit"
              type="submit"
              disabled={!valid}
              aria-disabled={!valid}
            >
              Submit Release<span>→</span>
            </button>
          </div>
        </form>
      </main>
      <footer>
        © 2025 Grootin Studio <span>Made for independent artists</span>
      </footer>
    </div>
  );
}
export default NewReleasePage;
