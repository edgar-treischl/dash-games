import { Fingerprint } from "lucide-react";
import { useGameStore } from "../store/gameStore";

export default function Topbar() {
  const goHome = useGameStore((state) => state.goHome);

  return (
    <header className="topbar">
      <button className="brand" onClick={goHome}>
        <Fingerprint size={27} />
        <span>THE D-FILES</span>
      </button>
      <span className="division">ACTIVE INVESTIGATIONS</span>
    </header>
  );
}