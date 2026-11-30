"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import TeamMemberCard from "./team/TeamMemberCard";

interface HistoricalTermGroup {
  term: string;
  council: any[];
  deptHeads: any[];
}

function extractHistoricalGroups(list: any[]): HistoricalTermGroup[] {
  const terms = Array.from(
    new Set(
      list
        .filter((m: any) => (m.type === "council" || m.type === "dept_head") && m.term)
        .map((m: any) => m.term)
    )
  ) as string[];

  if (terms.length <= 1) return [];

  terms.sort((a, b) => b.localeCompare(a));
  const previousTerms = terms.slice(1);
  return previousTerms.map((term) => ({
    term,
    council: list.filter((m: any) => m.type === "council" && m.term === term),
    deptHeads: list.filter((m: any) => m.type === "dept_head" && m.term === term),
  }));
}

function useFadeInOnScroll(deps: any[] = []) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.15 }
    );
    refs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });
    return () => observer.disconnect();
  }, deps);
  return refs;
}

export default function CouncilSection({ members }: { members?: any[] } = {}) {
  const [fetchedMembers, setFetchedMembers] = useState<any[] | null>(null);

  useEffect(() => {
    if (members !== undefined) return;
    let active = true;

    async function fetchTeam() {
      try {
        const res = await fetch("/api/team-members");
        if (res.ok && active) {
          const data = await res.json();
          setFetchedMembers(Array.isArray(data.members) ? data.members : []);
        }
      } catch (error) {
        console.error("Error fetching old council:", error);
      }
    }
    fetchTeam();
    return () => {
      active = false;
    };
  }, [members]);

  const effectiveMembers = members !== undefined ? members : fetchedMembers || [];
  const historicalGroups = useMemo(
    () => extractHistoricalGroups(effectiveMembers),
    [effectiveMembers]
  );

  const itemRefs = useFadeInOnScroll([historicalGroups]);

  if (historicalGroups.length === 0) return null;

  let refIndex = 0;

  return (
    <>
      {historicalGroups.map((group) => {
        const headingIdx = refIndex++;
        const deptHeadingIdx = refIndex++;

        return (
          <section key={group.term} className="relative pt-16 pb-14 bg-[#FFF9ED] overflow-x-clip overflow-y-visible">
            <div className="relative">
              <h2
                ref={(el) => {
                  itemRefs.current[headingIdx] = el;
                }}
                className="text-center mb-12 fade-in text-5xl pointer-events-none select-none"
                style={{
                  fontFamily: "'Oswald', Arial, sans-serif",
                  fontWeight: 900,
                  fontStretch: "condensed",
                  letterSpacing: "0.04em",
                  color: "#6d1a2c",
                }}
              >
                {`COUNCIL (${group.term})`}
              </h2>

              {group.council.length === 0 ? (
                <p className="text-center text-muted-foreground">
                  No council members found for this term.
                </p>
              ) : (
                <div className="flex flex-row flex-wrap justify-center items-start gap-x-10 gap-y-6 px-4 sm:px-6">
                  {group.council.map((member: any, i) => {
                    const cardIdx = refIndex++;
                    return (
                      <TeamMemberCard
                        key={member.id || i}
                        member={member}
                        cardRef={(el) => {
                          itemRefs.current[cardIdx] = el;
                        }}
                      />
                    );
                  })}
                </div>
              )}

              <h2
                ref={(el) => {
                  itemRefs.current[deptHeadingIdx] = el;
                }}
                className="text-center mt-16 mb-12 fade-in pointer-events-none select-none"
                style={{
                  fontFamily: "'Oswald', Arial, sans-serif",
                  fontWeight: 900,
                  fontStretch: "condensed",
                  fontSize: "2.8rem",
                  letterSpacing: "0.04em",
                  color: "#6d1a2c",
                }}
              >
                DEPARTMENT HEADS
              </h2>

              {group.deptHeads.length === 0 ? (
                <p className="text-center text-muted-foreground">
                  No department heads found for this term.
                </p>
              ) : (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 items-start justify-items-center">
                  {group.deptHeads.map((member: any, i) => {
                    const cardIdx = refIndex++;
                    return (
                      <TeamMemberCard
                        key={member.id || i}
                        member={member}
                        cardRef={(el) => {
                          itemRefs.current[cardIdx] = el;
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
