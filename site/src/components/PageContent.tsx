"use client";

import { useState } from "react";
import Nav from "./Nav";
import Hero from "./Hero";
import VideoDeck from "./VideoDeck";
import Pillars from "./Pillars";
import PainSection from "./PainSection";
import Features from "./Features";
import MiniLibrarySection from "./MiniLibrarySection";
import Pricing from "./Pricing";
import Comparison from "./Comparison";
import Roadmap from "./Roadmap";
import FAQ from "./FAQ";
import FinalCTA from "./FinalCTA";
import Footer from "./Footer";
import EmailModal from "./EmailModal";

export default function PageContent() {
  const [modalOpen, setModalOpen] = useState(false);
  const openTrialModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  return (
    <>
      <Nav onCtaClick={openTrialModal} />
      <main id="main-content">
        <Hero onCtaClick={openTrialModal} />
        <VideoDeck />
        <Pillars />
        <PainSection />
        <Features />
        <MiniLibrarySection />
        <Comparison />
        <Pricing onCtaClick={openTrialModal} />
        <Roadmap />
        <FAQ />
        <FinalCTA onCtaClick={openTrialModal} />
      </main>
      <Footer />
      <EmailModal
        open={modalOpen}
        onClose={closeModal}
      />
    </>
  );
}
