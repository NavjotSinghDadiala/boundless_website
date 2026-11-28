"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp, Users } from "lucide-react";
import MemberAvatar from "@/components/MemberAvatar";
import {
  formatMemberDisplayName,
  getMemberSlug,
  type DepartmentTeamMember,
} from "@/lib/teamProfiles";

export interface TeamMemberCardItem {
  id?: string;
  slug?: string;
  name: string;
  role: string;
  type?: string;
  term?: string;
  image?: string;
  src?: string;
  departmentTeam?: DepartmentTeamMember[];
}

const CURRENT_COUNCIL_TERM = "2026-2027";
const INITIAL_VISIBLE_TEAM_MEMBERS = 6;

/**
 * Normalizes term strings such as "2026 - 2027", "2026-2027", and "2026–2027"
 * into a canonical hyphenated form without altering Firestore data.
 */
export function normalizeCouncilTerm(term?: string): string {
  return String(term ?? "")
    .replace(/\s*[–—-]\s*/g, "-")
    .trim();
}

export function isCurrentCouncilTerm(term?: string): boolean {
  return normalizeCouncilTerm(term) === CURRENT_COUNCIL_TERM;
}

/**
 * Determines whether a team member is a Head of Department (HOD)
 * using existing `type` / `role` fields only (no hardcoded names or invented categories).
 */
export function isHodMember(member: { type?: string; role?: string }): boolean {
  if (member?.type === "dept_head") return true;
  const role = String(member?.role || "").toLowerCase();
  return (
    /\bhod\b/.test(role) ||
    role.includes("head of department") ||
    role.includes("department head") ||
    role.includes("dept head")
  );
}

/**
 * Both HODs (`dept_head`) and Council Members (`council`) have individual profile pages.
 * Regular team members do NOT have individual profile pages.
 */
export function hasIndividualProfile(member: { type?: string; role?: string }): boolean {
  if (isHodMember(member)) return true;
  return member?.type === "council";
}

interface TeamMemberCardProps {
  member: TeamMemberCardItem;
  cardRef?: (el: HTMLElement | null) => void;
}

/**
 * Boundless `/team-members` card with:
 * - Consistent subtle hover animation (slight lift, shadow, warm gold border) across ALL council years.
 * - Clickable `<Link>` profile navigation strictly for 2026–2027 Council & Department Head cards.
 * - Non-navigating (`cursor-default`) cards for all historical council years (2025–2026, 2024–2025, etc.).
 * - Hover-only attached Department Team panel (hidden by default on desktop; tap toggle on touch devices)
 *   with Title Case member chips and "+N more / Show less" expansion, layered cleanly above nearby cards
 *   without shifting the grid.
 */
export default function TeamMemberCard({ member, cardRef }: TeamMemberCardProps) {
  const prefersReduced = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [isTappedOpen, setIsTappedOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const isHod = isHodMember(member);
  const canOpenProfile = hasIndividualProfile(member) && isCurrentCouncilTerm(member.term);
  const slug = getMemberSlug(member);

  // Only HODs display department teams; Council Members never show a department team panel
  const assignedNames =
    isHod && Array.isArray(member.departmentTeam)
      ? member.departmentTeam
          .map((m) => formatMemberDisplayName(m?.name))
          .filter(Boolean)
      : [];

  const hasTeamMembers = isHod && assignedNames.length > 0;
  const isPanelOpen = hasTeamMembers && (isHovered || isTappedOpen);
  const hasMoreMembers = assignedNames.length > INITIAL_VISIBLE_TEAM_MEMBERS;
  const visibleNames =
    hasMoreMembers && !isExpanded
      ? assignedNames.slice(0, INITIAL_VISIBLE_TEAM_MEMBERS)
      : assignedNames;
  const hiddenCount = Math.max(0, assignedNames.length - INITIAL_VISIBLE_TEAM_MEMBERS);

  // Consistent hover presentation across ALL council years; only cursor/navigation differs
  const sharedCardVisualClass =
    "relative z-10 bg-black text-white rounded-3xl w-full min-h-[192px] flex items-center px-5 sm:px-6 py-4 shadow-2xl border border-purple-200 transition-all duration-200 ease-out group-hover/card:-translate-y-1 group-hover/card:scale-[1.02] group-hover/card:border-[#FFE878]/75 group-hover/card:shadow-[0_18px_38px_rgba(59,0,27,0.26)]";

  const interactiveCardClassName = `${sharedCardVisualClass} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B001B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF9ED]`;
  const staticCardClassName = `${sharedCardVisualClass} cursor-default`;

  const cardInner = (
    <>
      <div className="flex-1 min-w-0 flex flex-col justify-center items-start py-1 pr-2">
        <h3 className="font-bold text-xl sm:text-2xl mb-1 leading-snug break-words">
          {member.name}
        </h3>
        <p className="text-base sm:text-lg text-gray-300 leading-snug break-words">
          {member.role}
        </p>
      </div>
      <MemberAvatar
        src={member.image || member.src || ""}
        alt={member.name}
        containerClassName="w-28 h-28 sm:w-32 sm:h-32 shrink-0 ml-2 sm:ml-4"
        className="rounded-2xl shadow"
      />
    </>
  );

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (!isTappedOpen) {
      setIsExpanded(false);
    }
  };

  const handleToggleTouchPanel = () => {
    setIsTappedOpen((prev) => {
      const next = !prev;
      if (!next) setIsExpanded(false);
      return next;
    });
  };

  return (
    <LazyMotion features={domAnimation}>
      <div
        ref={(el) => cardRef?.(el)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`group/card relative w-full max-w-[384px] flex flex-col items-stretch ${
          isPanelOpen ? "z-40" : "hover:z-30 focus-within:z-30"
        }`}
      >
        {canOpenProfile ? (
          <Link
            href={`/team-members/${slug}`}
            aria-label={`View profile of ${member.name}`}
            className={interactiveCardClassName}
          >
            {cardInner}
          </Link>
        ) : (
          <div
            onClick={hasTeamMembers ? handleToggleTouchPanel : undefined}
            className={staticCardClassName}
          >
            {cardInner}
          </div>
        )}

        {/* Dedicated touch/mobile toggle control (sibling to Link so tapping never triggers navigation) */}
        {hasTeamMembers && (
          <div className="mt-1.5 flex justify-end md:hidden">
            <button
              type="button"
              aria-expanded={isPanelOpen}
              onClick={handleToggleTouchPanel}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3B001B]/20 bg-[#3B001B] px-3 py-1 text-[11px] font-bold text-[#FFE878] shadow-sm transition-colors hover:bg-[#520026] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B001B]"
            >
              <Users className="h-3 w-3" aria-hidden="true" />
              <span>
                {isPanelOpen ? "Hide Team" : `Team (${assignedNames.length})`}
              </span>
            </button>
          </div>
        )}

        {/* Hover-only attached Department Team Panel (hidden by default; overlays cleanly without grid jump) */}
        <AnimatePresence>
          {isPanelOpen && (
            <m.div
              key="dept-team-panel"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: prefersReduced ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-1.5 md:mt-0 md:absolute md:left-3 md:right-3 md:top-[calc(100%-10px)] z-30 rounded-2xl md:rounded-t-none md:rounded-b-2xl border md:border-t-0 border-[#E0B866]/50 bg-[#3B001B] text-[#FFF9ED] px-4 pt-3.5 md:pt-5 pb-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFE878]">
                  <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Department Team</span>
                </span>
                <span className="rounded-full bg-[#FFE878]/15 border border-[#FFE878]/30 px-2 py-0.5 text-[11px] font-semibold text-[#FFE878]">
                  {assignedNames.length}{" "}
                  {assignedNames.length === 1 ? "member" : "members"}
                </span>
              </div>

              <ul
                className={`flex flex-wrap gap-1.5 ${
                  isExpanded ? "max-h-[240px] overflow-y-auto pr-1" : ""
                }`}
                aria-label={`${member.name} department team members`}
              >
                {visibleNames.map((memberName, idx) => (
                  <li
                    key={`${memberName}-${idx}`}
                    className="max-w-full rounded-full border border-[#FFE878]/25 bg-[#FFF9ED]/12 px-2.5 py-1 text-xs font-medium text-[#FFF9ED] leading-tight break-words"
                  >
                    {memberName}
                  </li>
                ))}
              </ul>

              {hasMoreMembers && (
                <div className="mt-3 pt-2 border-t border-[#FFE878]/15 flex justify-end">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setIsExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE878]/15 hover:bg-[#FFE878]/25 border border-[#FFE878]/35 px-3 py-1 text-xs font-bold text-[#FFE878] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE878] focus-visible:ring-offset-1 focus-visible:ring-offset-[#3B001B]"
                  >
                    {isExpanded ? (
                      <>
                        <span>Show less</span>
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <span>+{hiddenCount} more</span>
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </LazyMotion>
  );
}
