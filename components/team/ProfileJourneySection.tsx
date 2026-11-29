"use client";

import React from "react";
import Image from "next/image";
import { Compass, Sparkles } from "lucide-react";
import {
  getDepartmentMeta,
  type TeamMemberRecord,
} from "@/lib/teamProfiles";
import { EditorialReveal } from "./ProfileMotionPrimitives";

interface TimelinePosition {
  title: string;
  period?: string;
  isLatest: boolean;
}

function normalizeTitle(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * LinkedIn-style experience timeline: every role a member has held inside
 * Boundless is grouped under ONE organisation header, latest role first.
 * Built only from existing fields (currentPosition / role / term and
 * firstRoleAndDept / joinedTerm) — no new data or Firestore writes.
 */
function buildPositions(member: TeamMemberRecord): TimelinePosition[] {
  const profile = member.profile;
  const latestTitle = (profile?.currentPosition || member.role || "").trim();
  const firstTitle = (profile?.firstRoleAndDept || "").trim();
  const extraRoles = Array.isArray(profile?.roleHistory) ? profile.roleHistory : [];

  const positions: TimelinePosition[] = [];
  const seen = new Set<string>();

  if (latestTitle) {
    positions.push({ title: latestTitle, period: member.term || undefined, isLatest: true });
    seen.add(normalizeTitle(latestTitle));
  }

  for (const r of extraRoles) {
    const title = (r?.title || "").trim();
    if (!title) continue;
    const norm = normalizeTitle(title);
    if (seen.has(norm) || (firstTitle && norm === normalizeTitle(firstTitle))) continue;
    seen.add(norm);
    positions.push({ title, period: r.period?.trim() || undefined, isLatest: false });
  }

  if (firstTitle && !seen.has(normalizeTitle(firstTitle))) {
    positions.push({ title: firstTitle, period: profile?.joinedTerm || undefined, isLatest: false });
  }
  return positions;
}

function ExperienceTimelineCard({ member }: { member: TeamMemberRecord }) {
  const positions = buildPositions(member);
  const joinedTerm = member.profile?.joinedTerm;

  if (positions.length === 0) return null;

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
      {/* Organisation header (one org, many roles — like LinkedIn) */}
      <div className="flex items-center gap-4 pb-5 border-b border-white/10">
        <div className="relative w-14 h-14 shrink-0 rounded-2xl overflow-hidden border border-[#E0B866]/30 bg-[#1A1014]">
          <Image
            src="/Logo Bound.png"
            alt="Boundless Travel Society logo"
            fill
            sizes="56px"
            unoptimized
            className="object-contain p-1.5"
          />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-[#FFF9ED] leading-tight">
            Boundless Travel Society
          </h3>
          <p className="text-sm text-stone-400">
            IIT Madras BS
            {positions.length > 1 && <> · {positions.length} roles</>}
          </p>
          {joinedTerm && (
            <p className="text-xs text-stone-400 mt-0.5">Since {joinedTerm}</p>
          )}
        </div>
      </div>

      {/* Vertical role timeline */}
      <ol className="relative mt-5 ml-[27px] border-l border-white/15 space-y-6">
        {positions.map((pos, idx) => (
          <li key={`${pos.title}-${idx}`} className="relative pl-6">
            <span
              aria-hidden="true"
              className={`absolute -left-[7px] top-1.5 w-3.5 h-3.5 rounded-full border-2 ${
                pos.isLatest
                  ? "bg-[#E0B866] border-[#E0B866] shadow-[0_0_0_4px_rgba(224,184,102,0.15)]"
                  : "bg-[#0F0A0C] border-white/40"
              }`}
            />
            <p className="text-base font-semibold text-[#FFF9ED] leading-snug">
              {pos.title}
            </p>
            {pos.period && (
              <p className="text-sm text-stone-400 mt-0.5">{pos.period}</p>
            )}
            {!pos.isLatest && idx === positions.length - 1 && (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E0B866]/80 mt-1.5">
                Where it started
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function ProfileJourneySection({
  member,
}: {
  member: TeamMemberRecord;
}) {
  const profile = member.profile;
  const growth = profile?.personalGrowth?.trim() || "";
  const departments = profile?.departments || [];

  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 md:py-20 border-b border-white/10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Chapter title + LinkedIn-style experience timeline */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
          <EditorialReveal>
            <div className="text-xs font-bold uppercase tracking-[0.22em] text-[#E0B866] mb-2">
              Chapter 01
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#FFF9ED] leading-tight">
              The Boundless Journey
            </h2>
          </EditorialReveal>

          <EditorialReveal delay={0.1}>
            <ExperienceTimelineCard member={member} />
          </EditorialReveal>
        </div>

        {/* Right: Personal growth narrative, or a tidy summary card so the space never sits empty */}
        <div className="lg:col-span-7">
          {growth ? (
            <EditorialReveal delay={0.14}>
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#E0B866]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Personal Growth & Reflection</span>
                </div>
                <p className="text-lg sm:text-xl md:text-[1.35rem] leading-[1.75] text-[#E8DDD0] font-normal whitespace-pre-line">
                  {growth}
                </p>
              </div>
            </EditorialReveal>
          ) : (
            <EditorialReveal delay={0.14}>
              <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#2A0014]/70 to-white/[0.02] p-6 sm:p-8 space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.06] text-[#E0B866] flex items-center justify-center">
                  <Compass className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-[#FFF9ED]">
                    {member.name}
                  </h3>
                  <p className="text-base text-stone-300 leading-relaxed">
                    {member.term
                      ? `${member.role} during the ${member.term} tenure of Boundless Travel Society, IIT Madras BS.`
                      : `Core member of Boundless Travel Society, IIT Madras BS.`}
                  </p>
                </div>
                {departments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {departments.map((deptKey) => (
                      <span
                        key={deptKey}
                        className="px-3.5 py-1.5 rounded-full text-sm font-semibold bg-white/[0.06] text-[#FFF9ED] border border-white/15"
                      >
                        {getDepartmentMeta(deptKey).label}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-sm text-stone-400 border-t border-white/10 pt-4">
                  More about their Boundless story is being added soon.
                </p>
              </div>
            </EditorialReveal>
          )}
        </div>
      </div>
    </section>
  );
}
