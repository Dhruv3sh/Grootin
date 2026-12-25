import { FiPlus } from "react-icons/fi";
import { Link } from "react-router-dom";
import ReleaseList from "../../components/ReleaseList/ReleaseList";
import "./MyReleasesPage.css";

export type Release = {
  id: string;
  title: string;
  type: string;
  date: string;
  artist: string;
  status: "Submitted";
};

export default function MyReleasesPage() {
  const releases: Release[] = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("grootin-releases") ?? "[]",
      ) as Release[];
    } catch {
      return [];
    }
  })();
  return (
    <main className="catalog-page catalog-page__layout">
      <div className="heading catalog-page__heading">
        <div>
          <p className="eyebrow">YOUR CATALOG</p>
          <h1>
            My{" "}
            <span className="heading-gradient release-page__title-accent">
              release
            </span>
          </h1>
          <p className="subheading">Your submitted music, all in one place.</p>
        </div>
        <Link className="submit catalog-page__new-release" to="/new-release">
          <FiPlus /> New release
        </Link>
      </div>
      <section className="releases">
        <div className="releases-heading">
          <h2>Submitted releases</h2>
          <span className="count">{releases.length}</span>
        </div>
        <ReleaseList releases={releases} />
      </section>
    </main>
  );
}
