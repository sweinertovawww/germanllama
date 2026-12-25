import ChallengeMode from "@/components/challenge/ChallengeMode";
import SEOHead from "@/components/SEOHead";
import { useRedesignStrings } from "@/redesign/strings";

export default function ChallengeA1() {
  const r = useRedesignStrings();
  return (
    <>
      <SEOHead title={`${r.games.challenge.name} | GermanLlama`} description={r.games.challenge.desc} canonical="/challenge-a1" />
      <ChallengeMode variant="a1" />
    </>
  );
}
