import { motion } from "motion/react";
import { Search, FolderOpen, Archive, Trash2 } from "lucide-react";
import { useState } from "react";

import { useGameStore } from "../store/gameStore";
import Topbar from "../layout/Topbar";

export default function LandingPage() {
  const openCaseFiles = useGameStore((state) => state.openCaseFiles);
  const clearCache = useGameStore((state) => state.clearCache);
  const [showClearSuccess, setShowClearSuccess] = useState(false);

  const handleClearCache = () => {
    clearCache();
    useGameStore.persist.clearStorage();
    setShowClearSuccess(true);
    setTimeout(() => setShowClearSuccess(false), 3000);
  };

  return (
    <motion.main
      className="headquarters"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <Topbar />
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">THE D-FILES</span>
          <h1>The truth is<br /><em>in the data.</em></h1>
          <p>
            Suspicious news. Hidden connections. Your mission: find out
            what the data is really telling us.
          </p>
          <button className="cta-button" onClick={openCaseFiles}>
            Start Investigation
          </button>
        </div>
        <div className="hero-stamp">
          <Search size={32} />
          <span>Data Literacy</span>
          <span>by Use Cases</span>
        </div>
      </section>

      <footer className="bottom-nav">
        <button onClick={openCaseFiles}><FolderOpen size={15} /> CASE FILES</button>
        <span><Search size={15} /> INVESTIGATIONS</span>
        <span><Archive size={15} /> ARCHIVE</span>
        <button onClick={handleClearCache} title="Clear browser cache and reset game"><Trash2 size={15} /> CLEAR</button>
      </footer>

      {showClearSuccess && (
        <motion.div
          className="toast-notification"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.3 }}
        >
          ✓ Cache cleared. Game reset to default.
        </motion.div>
      )}
    </motion.main>
  );
}
