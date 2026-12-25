import type { Release } from "../../pages/MyReleasesPage/MyReleasesPage";
import "./ReleaseList.css";

export default function ReleaseList({ releases }: { releases: Release[] }) {
  if (!releases.length)
    return (
      <div className="release-list__empty">
        <div className="release-list__empty-icon">♫</div>
        <strong>Your releases will show up here</strong>
        <span>Once you submit a release, you can keep track of it here.</span>
      </div>
    );
  return (
    <div className="release-list">
      {releases.map((release) => (
        <article className="release-list__card" key={release.id}>
          <div className="release-list__cover">♫</div>
          <div className="release-list__info">
            <strong>{release.title}</strong>
            <span>
              {release.artist} · {release.type} ·{" "}
              {new Date(`${release.date}T00:00:00`).toLocaleDateString(
                undefined,
                { month: "short", day: "numeric", year: "numeric" },
              )}
            </span>
          </div>
          <span className="release-list__status">
            <i /> {release.status}
          </span>
        </article>
      ))}
    </div>
  );
}
