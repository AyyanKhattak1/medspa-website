import Navbar from "@/components/Navbar";
import HeroWalkthrough from "@/sections/HeroWalkthrough";
import Credibility from "@/sections/Credibility";
import TreatmentDiscovery from "@/sections/TreatmentDiscovery";
import RealResults from "@/sections/RealResults";
import Methodology from "@/sections/Methodology";
import Practitioners from "@/sections/Practitioners";
import ClinicSpace from "@/sections/ClinicSpace";
import Testimonials from "@/sections/Testimonials";
import Concerns from "@/sections/Concerns";
import PatientEssentials from "@/sections/PatientEssentials";
import Footer from "@/sections/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="top" className="min-h-screen bg-[#FBF9F5] text-[#141312] selection:bg-[#E7DDD7] selection:text-[#141312]">
        <HeroWalkthrough />
        <Credibility />
        <TreatmentDiscovery />
        <RealResults />
        <Methodology />
        <Practitioners />
        <ClinicSpace />
        <Testimonials />
        <Concerns />
        <PatientEssentials />
      </main>
      <Footer />
    </>
  );
}
