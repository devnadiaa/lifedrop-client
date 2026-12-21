import Hero from "@/components/home/Hero";
import FeaturedSection from "@/components/home/FeaturedSection";
import HowItWorks from "@/components/home/HowItWorks";
import CallToAction from "@/components/home/CallToAction";
import ContactSection from "@/components/home/ContactSection";

export default function Home() {
  return (
    <main>
      <Hero />
      <FeaturedSection />
      <HowItWorks />
      <CallToAction />
      <ContactSection />
    </main>
  );
}