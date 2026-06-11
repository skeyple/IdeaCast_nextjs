import Nav from "@/components/Nav";
import Home from "@/components/Home";
import TheIdea from "@/components/TheIdea";
import AboutUs from "@/components/AboutUs";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition/PageTransition";

export default function HomePage() {
  return (
    <div style={{ background: "#fff" }}>
      <Nav />
      <PageTransition>
        <main>
          <Home />
          <TheIdea />
          <AboutUs />
        </main>
      </PageTransition>
      <Footer />
    </div>
  );
}