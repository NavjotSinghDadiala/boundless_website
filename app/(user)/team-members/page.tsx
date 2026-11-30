import type { Metadata } from "next";
import "./animations.css";
import TeamMembersSections from "@/components/team/TeamMembersSections";
import { getAllTeamMembers } from "@/lib/server/teamMembers";

export const dynamic = "force-dynamic";

const TITLE = "Our Team & Council | Boundless";
const DESCRIPTION =
  "Meet the founders, student council, and department heads leading Boundless, the IITM BS Travel Society.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://boundless.iitmbs.org/team-members",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://boundless.iitmbs.org/team-members",
    siteName: "Boundless | IITM BS Travel Society",
    images: ["/Logo Bound.png"],
    type: "website",
  },
};

export default async function TeamMembersPage() {
  const initialMembers = await getAllTeamMembers();

  return (
    <div className="min-h-screen bg-[#FFF9ED]">
      
      <main className="pb-0">
        <div className="pt-8 pb-2">
          <h1 className="text-center text-4xl md:text-4xl font-black mb-2 tracking-wide">
            Get to Know <span className="italic font-serif text-[#6d1a2c]">Us</span>
          </h1>
        </div>
        <TeamMembersSections initialMembers={initialMembers} />
        
        <div>
          {/* <AmazingTeam/> */}
        </div>
      </main>
      
    </div>
  );
}