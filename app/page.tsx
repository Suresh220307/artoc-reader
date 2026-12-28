import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LibraryView from "@/components/LibraryView";

export default function HomePage() {
  return (
    <div className="page">
      <SiteHeader />

      <main className="container">
        <LibraryView />
      </main>

      <SiteFooter />
    </div>
  );
}
