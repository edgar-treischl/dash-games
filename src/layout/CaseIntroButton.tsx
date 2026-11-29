
import React from "react";
import { ArrowBigRight } from "lucide-react";

interface CaseIntroButtonProps {
  onClick: () => void;
  children: React.ReactNode;
}

const CaseIntroButton: React.FC<CaseIntroButtonProps> = ({
  onClick,
  children,
}) => {
  return (
    <button
      className="case-intro-cta"
      onClick={onClick}
      type="button"
    >
      {children}
      <ArrowBigRight size={22} />
    </button>
  );
};

export default CaseIntroButton;
