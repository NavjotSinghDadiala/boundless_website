"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  formatMemberDisplayName,
  type TeamMemberRecord,
} from "@/lib/teamProfiles";
import {
  EditorialReveal,
  ProfileMotionRoot,
  ReadingProgressRail,
} from "./ProfileMotionPrimitives";
import ProfileHeroSection from "./ProfileHeroSection";
import ProfileJourneySection from "./ProfileJourneySection";
import DepartmentContributionsSection from "./DepartmentContributionsSection";
import ProfileExtracurricularSection from "./ProfileExtracurricularSection";

/**
 * ONE common reusable individual profile template for every Boundless team member.
 * Dynamically adapts to available fields, supports 1..7 departments, and renders a
 * graceful basic editorial dossier when extended profile fields are not yet populated.
 */
export default function MemberProfileTemplate({
  member,
}: {
  member: TeamMemberRecord;
}) {
  const profile = member.profile;
  const sections = profile?.departmentSections || [];
  const extracurricularActivities = profile?.extracurricularActivities || [];
  const hodTeam =
    member.type === "dept_head" && Array.isArray(member.departmentTeam)
      ? member.departmentTeam.filter((m) => m?.name?.trim())
      : [];
  const hasExtendedProfile = Boolean(
    hodTeam.length > 0 ||
      (profile &&
        (profile.firstRoleAndDept ||
          profile.personalGrowth ||
          sections.length > 0 ||
          extracurricularActivities.length > 0 ||
          profile.yearbookQuote))
  );

  return (
    <ProfileMotionRoot>
      <ReadingProgressRail />

      <article className="min-h-screen bg-[#0F0A0C] text-[#FFF9ED]">
        {/* 1. Split Editorial Hero */}
        <ProfileHeroSection member={member} />

        {/* 2. Boundless Journey — LinkedIn-style role timeline (always shown, fills empty space gracefully) */}
        <ProfileJourneySection member={member} />

        {/* 3. Extended Dossier Chapters (only when the member has data for them) */}
        {hasExtendedProfile && (
          <>
            <DepartmentContributionsSection sections={sections} />

            {/* HOD Assigned Department Team (Exclusive to HODs — never rendered for Council Members) */}
            {hodTeam.length > 0 && (
              <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12 border-t border-white/10">
                <EditorialReveal>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-4 space-y-1.5">
                      <div className="text-xs font-bold uppercase tracking-[0.22em] text-[#E0B866]">
                        Department Roster
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black text-[#FFF9ED]">
                        Department Team
                      </h2>
                    </div>
                    <div className="lg:col-span-8 flex flex-wrap gap-2.5">
                      {hodTeam.map((tm) => (
                        <span
                          key={tm.id}
                          className="px-4 py-2 rounded-full text-sm font-semibold bg-white/[0.06] text-[#FFF9ED] border border-white/15"
                        >
                          {formatMemberDisplayName(tm.name)}
                        </span>
                      ))}
                    </div>
                  </div>
                </EditorialReveal>
              </section>
            )}

            <ProfileExtracurricularSection activities={extracurricularActivities} />
          </>
        )}

        <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-16 pt-6 border-t border-white/10 flex justify-center sm:justify-start">
          <Link
            href="/team-members"
            className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full bg-[#3B001B] hover:bg-[#520026] border border-[#E0B866]/25 text-[#FFF9ED] text-sm font-bold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Explore All Team Members</span>
          </Link>
        </div>
      </article>
    </ProfileMotionRoot>
  );
}
