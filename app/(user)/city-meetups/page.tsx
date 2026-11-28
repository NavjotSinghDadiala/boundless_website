"use client"

import React, { useEffect, useState, useMemo, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import {
  MapPin,
  Filter,
  X,
  Info,
  Map,
  Grid,
  Sparkles,
  Search,
  MapPinOff,
  ChevronRight,
  TrendingUp,
  Users,
  Instagram,
  Compass,
  ExternalLink,
  Calendar,
} from "lucide-react"
import IndiaMap from "@/components/IndiaMap"
import MeetupSection from "@/components/MeetupSection"
import UpcomingMeetupsSection from "@/components/UpcomingMeetupsSection"
import { resolveCanonicalCityLocation } from "@/lib/cityMapLocations"
import {
  isCompletedPublicMeetup,
  sortMeetupsMostRecentFirst,
  getMeetupSortTimestamp,
} from "@/lib/cityMeetups"
import { Sheet, SheetContent, SheetClose } from "@/components/ui/sheet"
import GlimpsesGallery from "@/components/GlimpsesGallery"
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const AMBER_COLORS = [
  "#b45309",
  "#d97706",
  "#f59e0b",
  "#f97316",
  "#ea580c",
  "#fbbf24",
  "#c2410c",
  "#9a3412",
]

// Types
interface Meetup {
  id: string
  mainSection: string
  subSection: string
  cityName: string
  color: string
  img: string
  caption?: string
  galleryLink?: string
  createdAt?: any
  venue?: string
  participants?: number | string
  instagramHandle?: string
  summary?: string
  feedback?: string
  graphData?: Array<{ x?: string | number; y?: string | number }>
  link?: string
  photos?: string[]
  videos?: string[]
  glimpsesPhotos?: string
  glimpsesVideos?: string
  heading?: string
  subHeading?: string
  [key: string]: any
}

interface CityGroup {
  cityName: string
  cityKey: string | null
  x: number
  y: number
  labelDy: number
  meetups: Meetup[]
}

export default function CityMeetupsPage() {
  const [meetups, setMeetups] = useState<Meetup[]>([])
  const [campaignsById, setCampaignsById] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"map" | "grid">("map")
  const [activeFilter, setActiveFilter] = useState<string>("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCityName, setSelectedCityName] = useState<string | null>(null)
  const [selectedMeetup, setSelectedMeetup] = useState<Meetup | null>(null)
  const [chartMounted, setChartMounted] = useState(false)
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setChartMounted(true)
  }, [])

  const chartData = useMemo(() => {
    if (!selectedMeetup) return []
    return (selectedMeetup.graphData || [])
      .map((item: any) => ({
        name: item.x || "Unnamed",
        value: parseFloat(item.y) || 0,
      }))
      .filter((item: any) => item.value > 0)
  }, [selectedMeetup])

  useEffect(() => {
    const fetchMeetups = async () => {
      try {
        setFetchError(null)
        const [res, campRes] = await Promise.all([
          fetch("/api/city-meetups?status=completed"),
          fetch("/api/meetup-campaigns"),
        ])
        const [data, campData] = await Promise.all([
          res.json().catch(() => ({})),
          campRes.json().catch(() => ({})),
        ])

        const campMap: Record<string, any> = {}
        if (campRes.ok && Array.isArray(campData.campaigns)) {
          campData.campaigns.forEach((c: any) => {
            if (c?.id) campMap[c.id] = c
          })
        }
        setCampaignsById(campMap)

        if (res.ok && data.meetups) {
          // Only completed meetups (standalone + completed flagship child cities + legacy archive), newest first
          const completed = sortMeetupsMostRecentFirst(
            data.meetups.filter((m: any) => isCompletedPublicMeetup(m))
          ).map((m: any) => {
            const parentCamp = m.campaignId ? campMap[m.campaignId] : null
            const effectiveSubSection =
              m.subSection ||
              (parentCamp ? parentCamp.title || parentCamp.city : "") ||
              (m.meetupType === "standalone" ? "Standalone Meetups" : "")
            return {
              ...m,
              campaignTitle: parentCamp ? parentCamp.title || parentCamp.city : null,
              subSection: effectiveSubSection,
              mainSection: m.mainSection || (parentCamp ? parentCamp.title : "City Meetups"),
              img: m.img || parentCamp?.img || "/city-meet/Navrang2.jpg",
            }
          })
          setMeetups(completed)
        } else {
          setFetchError(data?.error || "Unable to load city meetups right now.")
        }
      } catch (error) {
        console.error("Failed to fetch meetups:", error)
        setFetchError("Network error while loading city meetups.")
      } finally {
        setLoading(false)
      }
    }
    fetchMeetups()
  }, [])

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Filter options are subSections (Events) from the database
  // We exclude general terms like "City Meetups" or "City Meetup" as filters since it represents the whole page
  const eventFilters = useMemo(() => {
    const subSections = meetups
      .map((m) => m.subSection)
      .filter((sub) => sub && !sub.toLowerCase().includes("city meetup"))
    return Array.from(new Set(subSections))
  }, [meetups])

  // Get top 5 recommended cities dynamically based on meetups frequency
  const recommendedCities = useMemo(() => {
    const counts: Record<string, number> = {}
    meetups.forEach((m) => {
      if (m.cityName) counts[m.cityName] = (counts[m.cityName] || 0) + 1
    })
    return Object.keys(counts)
      .sort((a, b) => counts[b] - counts[a])
      .slice(0, 5)
  }, [meetups])

  // Get top 4 popular subSection events as quick search options
  const popularEvents = useMemo(() => {
    const subSecs = meetups
      .map((m) => m.subSection)
      .filter((sub) => sub && !sub.toLowerCase().includes("city meetup"))
    return Array.from(new Set(subSecs)).slice(0, 4)
  }, [meetups])

  // Filter meetups
  const filteredMeetups = useMemo(() => {
    return meetups.filter((m) => {
      const matchesFilter = activeFilter === "All" || m.subSection === activeFilter
      const matchesSearch =
        m.cityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.subSection.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.mainSection.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesFilter && matchesSearch
    })
  }, [meetups, activeFilter, searchQuery])

  // Group filtered completed meetups by canonical city to plot on map (no duplicate markers; no invented coords)
  const cityGroups = useMemo<CityGroup[]>(() => {
    const groups: Record<string, CityGroup> = {}

    filteredMeetups.forEach((meetup) => {
      const loc = resolveCanonicalCityLocation({
        cityKey: meetup.cityKey,
        cityName: meetup.canonicalCityName || meetup.cityName,
        mapX: typeof meetup.mapX === "number" ? meetup.mapX : null,
        mapY: typeof meetup.mapY === "number" ? meetup.mapY : null,
      })
      if (!loc.matched || loc.x === null || loc.y === null) {
        // Unmatched legacy city: do not invent fake map coordinates; remains visible in Classic Cards
        return
      }

      const groupKey = loc.key || loc.canonicalName.toLowerCase()
      const existing = groups[groupKey]
      if (existing) {
        existing.meetups.push(meetup)
      } else {
        groups[groupKey] = {
          cityName: loc.canonicalName,
          cityKey: loc.key,
          x: loc.x,
          y: loc.y,
          labelDy: loc.labelDy,
          meetups: [meetup],
        }
      }
    })

    return Object.values(groups).map((g) => ({
      ...g,
      meetups: sortMeetupsMostRecentFirst(g.meetups),
    }))
  }, [filteredMeetups])

  // Get details for currently selected city
  const selectedCity = useMemo(() => {
    if (!selectedCityName) return null
    return cityGroups.find((g) => g.cityName === selectedCityName) || null
  }, [selectedCityName, cityGroups])

  // Map data to the classic MeetupSection structure for standard grid view (sections & cards sorted newest-first)
  const groupedSectionsForGrid = useMemo(() => {
    const grouped: Record<string, any[]> = {}
    filteredMeetups.forEach((meetup) => {
      const heading = meetup.subSection || "Other Meetups"
      if (!grouped[heading]) {
        grouped[heading] = []
      }
      grouped[heading].push({
        ...meetup,
        city: meetup.canonicalCityName || meetup.cityName || "Unknown City",
        img: meetup.img,
        caption: meetup.caption || meetup.cityName || "",
        color: meetup.color || "#FEFAE7",
        galleryLink: meetup.galleryLink || "#",
      })
    })

    return Object.keys(grouped)
      .map((key) => {
        const cards = sortMeetupsMostRecentFirst(grouped[key])
        const newestTs = cards.length > 0 ? getMeetupSortTimestamp(cards[0]) : 0
        return {
          sectionTitle: key,
          cards,
          newestTs,
        }
      })
      .sort((a, b) => b.newestTs - a.newestTs)
  }, [filteredMeetups])

  // Click on a filter toggles it (if already active, deselected back to "All")
  const handleFilterClick = (filter: string) => {
    if (activeFilter === filter) {
      setActiveFilter("All")
    } else {
      setActiveFilter(filter)
      setSelectedCityName(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FEFAE7] flex flex-col items-center justify-center gap-4 text-lg font-medium text-amber-950">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-900"></div>
        Loading meetups map...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FEFAE7] py-4 px-4 md:px-8 relative overflow-hidden">
      {/* Dynamic Keyframe Styles */}
      <style jsx global>{`
        @keyframes pulse-glow {
          0% {
            transform: scale(0.9);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.15);
            opacity: 0.2;
          }
          100% {
            transform: scale(0.9);
            opacity: 0.7;
          }
        }
        .pulse-effect {
          animation: pulse-glow 1s infinite ease-in-out;
          transform-origin: center;
          transform-box: fill-box;
        }
      `}</style>

      {/* Decorative patterns */}
      <div className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: "repeating-radial-gradient(circle at center, #fae2e3 0px, #fcefe6 40px, #fae2e3 42px)",
          maskImage: "linear-gradient(to top, black 30%, transparent)",
          WebkitMaskImage: "linear-gradient(to top, black 30%, transparent)"
        }}
      />

      {/* Upcoming City Meetups & Student My Meetups (Phase 7C) */}
      <UpcomingMeetupsSection />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4 border-b-2 border-amber-900/10 pb-3">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-amber-950 tracking-tight flex items-center gap-2">
              <Users className="w-8 h-8 text-amber-800" />
              City Meetups
            </h1>
            <p className="text-amber-800 font-medium text-sm md:text-base mt-1">
              Explore events and city timelines mapped dynamically across India.
            </p>
          </div>

          {/* Toggle View Mode */}
          <div className="flex bg-amber-900/5 p-1 rounded-xl border border-amber-950/10 self-start md:self-center">
            <button
              onClick={() => setViewMode("map")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${viewMode === "map"
                  ? "bg-amber-900 text-white shadow-md"
                  : "text-amber-900 hover:bg-amber-900/10"
                }`}
            >
              <Map className="w-4 h-4" />
              Interactive Map
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${viewMode === "grid"
                  ? "bg-amber-900 text-white shadow-md"
                  : "text-amber-900 hover:bg-amber-900/10"
                }`}
            >
              <Grid className="w-4 h-4" />
              Classic Cards
            </button>
          </div>
        </header>

        {/* Search Bar */}
        <div className="relative z-50 mb-4" ref={dropdownRef}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-900/40" />
            <input
              type="text"
              placeholder="Search city or event..."
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setSelectedCityName(null)
              }}
              className="w-full pl-9 pr-4 py-3 text-sm rounded-2xl border border-amber-900/20 focus:outline-none focus:border-amber-900 bg-white/80 placeholder-amber-900/30 text-amber-950 font-medium shadow-sm transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery("")
                  setSelectedCityName(null)
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-900/40 hover:text-amber-900 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Recommended searches dropdown */}
          <AnimatePresence>
            {isSearchFocused && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-amber-900/10 shadow-2xl p-4 z-30 max-h-[350px] overflow-y-auto"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-900/50 uppercase tracking-widest mb-2 border-b border-amber-900/5 pb-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Recommended Cities
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {recommendedCities.map((city) => (
                    <button
                      key={city}
                      onClick={() => {
                        setSearchQuery(city)
                        setSelectedCityName(city)
                        setIsSearchFocused(false)
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-900/5 text-amber-900 hover:bg-amber-900/10 border border-amber-900/10 transition-colors cursor-pointer"
                    >
                      <MapPin className="w-3 h-3" />
                      {city}
                    </button>
                  ))}
                </div>

                {popularEvents.length > 0 && (
                  <>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-900/50 uppercase tracking-widest mb-2 border-b border-amber-900/5 pb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Events
                    </div>
                    <div className="flex flex-col gap-1">
                      {popularEvents.map((event) => (
                        <button
                          key={event}
                          onClick={() => {
                            setSearchQuery("")
                            setActiveFilter(event)
                            setSelectedCityName(null)
                            setIsSearchFocused(false)
                          }}
                          className="w-full text-left px-2 py-1.5 rounded-lg text-xs font-medium text-amber-950 hover:bg-amber-900/5 transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>{event}</span>
                          <ChevronRight className="w-3 h-3 text-amber-900/30" />
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Fetch Error Notice */}
        {fetchError && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm font-medium text-red-900 flex items-center justify-between gap-3">
            <span>{fetchError}</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-3 py-1 rounded-lg bg-red-100 hover:bg-red-200 text-red-900 text-xs font-bold shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Dashboard Area */}
        <AnimatePresence mode="wait">
          {viewMode === "map" ? (
            <motion.div
              key="map-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Left Column: Interactive Map */}
              <div className="col-span-1 lg:col-span-7 bg-white/50 backdrop-blur-md rounded-3xl p-4 md:p-6 border border-amber-900/10 shadow-xl flex flex-col items-center">
                <div className="w-full flex items-center justify-between mb-4 border-b border-amber-900/5 pb-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
                    <Map className="w-4 h-4 text-amber-800" />
                    <span>Meetup Map of India</span>
                  </div>
                  <div className="text-xs text-amber-800/80 font-semibold bg-amber-900/5 px-2.5 py-1 rounded-full">
                    {cityGroups.length} Active Cities
                  </div>
                </div>

                <div className="w-full max-w-[550px] relative">
                  <IndiaMap
                    selectedState={undefined}
                    onStateClick={undefined}
                    className="transition-opacity duration-300"
                  >
                    {/* Render City Pins */}
                    {cityGroups.map((group) => {
                      const isSelected = selectedCityName === group.cityName
                      const hasMultiple = group.meetups.length > 1
                      return (
                        <g
                          key={group.cityName}
                          className="cursor-pointer"
                          onClick={() => setSelectedCityName(group.cityName)}
                        >
                          {/* Pulsing glow under selected or active pins */}
                          <circle
                            cx={group.x}
                            cy={group.y}
                            r={isSelected ? 18 : 12}
                            fill={isSelected ? "#4b0f1e" : "#FE6B64"}
                            opacity={isSelected ? 0.3 : 0.4}
                            className="pulse-effect"
                          />

                          {/* Inner Circle Pin */}
                          <circle
                            cx={group.x}
                            cy={group.y}
                            r={isSelected ? 6 : 4.5}
                            fill={isSelected ? "#3B001B" : "#4b0f1e"}
                            stroke="#fff"
                            strokeWidth={isSelected ? 2 : 1.5}
                            className="transition-all duration-300 hover:scale-125"
                          />

                          {/* Quick Text Label (uses per-city labelDy to prevent Gaya/Patna overlap) */}
                          <text
                            x={group.x}
                            y={group.y + group.labelDy}
                            textAnchor="middle"
                            className={`text-[8px] font-black select-none pointer-events-none fill-amber-950 drop-shadow-md transition-all duration-300 ${isSelected ? "text-[10px] font-black scale-105" : "opacity-80"
                              }`}
                          >
                            {group.cityName}
                            {hasMultiple && ` (${group.meetups.length})`}
                          </text>
                        </g>
                      )
                    })}
                  </IndiaMap>
                </div>
              </div>

              {/* Right Column: Desktop Detail Timeline (Hidden on Mobile) */}
              <div className="hidden lg:block lg:col-span-5 h-full">
                <AnimatePresence mode="wait">
                  {selectedCity ? (
                    <motion.div
                      key={`timeline-desktop-${selectedCity.cityName}`}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="bg-white rounded-3xl p-6 border border-amber-900/10 shadow-xl flex flex-col gap-6"
                    >
                      {/* Selected City Header */}
                      <div className="flex items-center justify-between border-b border-amber-900/15 pb-4">
                        <div className="flex items-center gap-2.5">
                          <div className="bg-amber-900/10 p-2.5 rounded-2xl text-amber-900">
                            <MapPin className="w-6 h-6" />
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold text-amber-950">{selectedCity.cityName}</h2>
                            <p className="text-xs text-amber-800 font-semibold mt-0.5">
                              {selectedCity.meetups.length} Event{selectedCity.meetups.length > 1 ? "s" : ""} Hosted
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedCityName(null)}
                          aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-900/10 text-amber-950 shadow-sm ring-1 ring-amber-900/10 transition duration-300 hover:rotate-90 hover:scale-110 hover:bg-amber-900 hover:text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                        >
                          <X className="h-5 w-5" strokeWidth={2.5} />
                        </button>
                      </div>

                      {/* Meetup Timeline Track */}
                      <div data-lenis-prevent className="flex flex-col gap-6 overflow-y-auto max-h-[500px] pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {selectedCity.meetups.map((meetup, idx) => (
                          <div key={meetup.id} className="relative flex gap-4">
                            {/* Vertical Line Connector */}
                            {idx < selectedCity.meetups.length - 1 && (
                              <div className="absolute left-[17px] top-[34px] bottom-[-24px] w-0.5 bg-amber-900/20" />
                            )}

                            {/* Node Dot */}
                            <div className="relative z-10 flex items-center justify-center w-9 h-9 rounded-full bg-amber-900/10 border-2 border-amber-900 text-amber-950 font-bold text-sm shrink-0">
                              {idx + 1}
                            </div>

                            {/* Timeline Card */}
                            <div
                              onClick={() => setSelectedMeetup(meetup)}
                              className="flex-1 rounded-2xl border border-amber-900/10 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer hover:border-amber-900/30"
                              style={{ backgroundColor: meetup.color + "15" }}
                            >
                              <div className="relative h-44 w-full bg-amber-100">
                                <Image
                                  src={meetup.img}
                                  alt={meetup.cityName}
                                  fill
                                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 40vw, 380px"
                                  unoptimized={!meetup.img?.includes("res.cloudinary.com")}
                                  className="object-cover"
                                />
                              </div>

                              <div className="p-4 border-t border-amber-900/5 bg-white/90">
                                <span className="inline-block text-[10px] uppercase tracking-wider font-extrabold text-amber-900 bg-amber-900/10 px-2 py-0.5 rounded-full mb-1">
                                  {meetup.cityName}
                                </span>
                                <h3 className="font-bold text-lg text-amber-950 leading-snug">
                                  {meetup.subSection}
                                </h3>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="no-selection"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="bg-white/40 backdrop-blur-md rounded-3xl p-8 border-2 border-dashed border-amber-900/20 shadow-inner h-[500px] flex flex-col items-center justify-center text-center gap-4"
                    >
                      <div className="bg-amber-900/5 p-4 rounded-full text-amber-900/40 animate-bounce">
                        <MapPin className="w-12 h-12" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-amber-950">Select a Location</h3>
                        <p className="text-amber-850 text-sm max-w-xs mx-auto mt-2 leading-relaxed">
                          Click on any pulsing city pin on the map to display its event timeline and photographs.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Mobile Drawer (Responsive bottom sheet for selected city) */}
              <AnimatePresence>
                {selectedCity && (
                  <div className="lg:hidden fixed inset-0 z-50 flex items-end justify-center pointer-events-none">
                    {/* Dark glass backdrop */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setSelectedCityName(null)}
                      className="absolute inset-0 bg-amber-950/40 backdrop-blur-sm pointer-events-auto"
                    />

                    {/* Bottom Drawer Sheet */}
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "100%" }}
                      transition={{ type: "spring", damping: 25, stiffness: 250 }}
                      className="relative w-full max-h-[85vh] bg-white rounded-t-[32px] border-t border-amber-900/10 shadow-2xl p-6 flex flex-col gap-4 pointer-events-auto z-10"
                    >
                      {/* Drag Handle Bar */}
                      <div className="w-12 h-1.5 bg-amber-900/10 rounded-full mx-auto mb-2" />

                      {/* Header */}
                      <div className="flex items-center justify-between border-b border-amber-900/10 pb-3">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-amber-900" />
                          <div>
                            <h2 className="text-xl font-bold text-amber-950">{selectedCity.cityName}</h2>
                            <p className="text-xs text-amber-800 font-semibold">
                              {selectedCity.meetups.length} Event{selectedCity.meetups.length > 1 ? "s" : ""} Hosted
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedCityName(null)}
                          aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-900/10 text-amber-950 shadow-sm ring-1 ring-amber-900/10 transition duration-300 hover:rotate-90 hover:scale-110 hover:bg-amber-900 hover:text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                        >
                          <X className="h-5 w-5" strokeWidth={2.5} />
                        </button>
                      </div>

                      {/* Timeline content */}
                      <div data-lenis-prevent className="flex flex-col gap-6 overflow-y-auto pr-1 py-2 max-h-[55vh] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {selectedCity.meetups.map((meetup, idx) => (
                          <div key={meetup.id} className="relative flex gap-3">
                            {/* Vertical connector line */}
                            {idx < selectedCity.meetups.length - 1 && (
                              <div className="absolute left-[15px] top-[30px] bottom-[-24px] w-0.5 bg-amber-900/20" />
                            )}

                            {/* Node Dot */}
                            <div className="relative z-10 flex items-center justify-center w-8 h-8 rounded-full bg-amber-900/10 border-2 border-amber-900 text-amber-950 font-bold text-xs shrink-0">
                              {idx + 1}
                            </div>

                            {/* Card Content */}
                            <div
                              onClick={() => setSelectedMeetup(meetup)}
                              className="flex-1 rounded-2xl border border-amber-900/10 overflow-hidden shadow-sm cursor-pointer hover:border-amber-900/30"
                              style={{ backgroundColor: meetup.color + "15" }}
                            >
                              <div className="relative h-36 w-full bg-amber-100">
                                <Image
                                  src={meetup.img}
                                  alt={meetup.cityName}
                                  fill
                                  sizes="(max-width: 480px) 90vw, 400px"
                                  unoptimized={!meetup.img?.includes("res.cloudinary.com")}
                                  className="object-cover"
                                />
                              </div>
                              <div className="p-3 bg-white/95 border-t border-amber-900/5">
                                <span className="inline-block text-[9px] uppercase tracking-wider font-extrabold text-amber-900 bg-amber-900/10 px-2 py-0.5 rounded-full mb-1">
                                  {meetup.cityName}
                                </span>
                                <h3 className="font-bold text-sm text-amber-950">
                                  {meetup.subSection}
                                </h3>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            // Classic Cards Grid View
            <motion.div
              key="grid-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              {groupedSectionsForGrid.length === 0 ? (
                <div className="bg-white/40 backdrop-blur-md rounded-3xl p-12 border-2 border-dashed border-amber-900/20 text-center flex flex-col items-center justify-center gap-4">
                  <MapPinOff className="w-12 h-12 text-amber-900/30" />
                  <p className="text-lg font-bold text-amber-950">No meetups match your search or filter</p>
                  <p className="text-sm text-amber-800">Try modifying your filter or clear the search criteria.</p>
                </div>
              ) : (
                groupedSectionsForGrid.map((section, idx) => (
                  <MeetupSection
                    key={idx}
                    title={section.sectionTitle}
                    cards={section.cards}
                    onCardClick={(card) => setSelectedMeetup(card)}
                  />
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Dynamic Summary Bottom Sheet */}
      <Sheet open={!!selectedMeetup} onOpenChange={(open) => !open && setSelectedMeetup(null)}>
        <SheetContent
          side="bottom"
          style={{
            left: "50%",
            right: "auto",
            top: "50%",
            bottom: "auto",
            transform: "translate(-50%, -50%)",
          }}
          className="[&>button.rounded-sm]:hidden w-[calc(100vw-24px)] sm:w-[calc(100vw-48px)] max-w-[1152px] h-[86dvh] sm:h-[82vh] max-h-[820px] gap-0 p-0 flex flex-col overflow-hidden overscroll-contain rounded-2xl sm:rounded-3xl border border-amber-950/10 bg-amber-50/95 backdrop-blur-md text-gray-800 shadow-2xl transition duration-500 focus:outline-none"
        >
          {selectedMeetup && (
            <>
              <SheetClose
                aria-label="Close"
                className="absolute right-3 top-3 sm:right-4 sm:top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-amber-950 shadow-lg ring-1 ring-amber-900/10 backdrop-blur transition hover:scale-110 hover:bg-white hover:rotate-90 duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                <X className="h-5 w-5" strokeWidth={2.5} />
              </SheetClose>
              <div className="flex h-full min-h-0 flex-col">
                <div
                  className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  data-lenis-prevent
                >
                  <div className="flex flex-col">
                    <div className="relative w-full h-[200px] sm:h-[320px] flex-shrink-0">
                      <Image
                        src={selectedMeetup.img || "/placeholder.jpg"}
                        alt={selectedMeetup.cityName || selectedMeetup.subSection || "Meetup Image"}
                        fill
                        priority
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-amber-950 via-black/25 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-4 pr-14 sm:p-8 flex flex-col justify-end">
                        <h2 className="text-xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow-md break-words">
                          {selectedMeetup.heading || (selectedMeetup.cityName ? `${selectedMeetup.cityName} Meetup` : selectedMeetup.subSection)}
                        </h2>
                        {(selectedMeetup.subHeading || selectedMeetup.subSection || selectedMeetup.caption) && (
                          <p className="text-xs sm:text-base font-medium text-amber-100/90 mt-1 drop-shadow break-words">
                            {selectedMeetup.subHeading || selectedMeetup.subSection || selectedMeetup.caption}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="p-4 sm:p-8 pb-10 sm:pb-12">
                      <div className="max-w-6xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                        <div className="space-y-6">
                          {(selectedMeetup.venue || selectedMeetup.cityName || selectedMeetup.participants || selectedMeetup.instagramHandle || selectedMeetup.subSection) && (
                            <div className="bg-white/80 backdrop-blur-sm border border-amber-100 rounded-2xl p-5 shadow-sm space-y-4">
                              <h3 className="text-lg font-bold text-amber-900 border-b border-amber-50 pb-2 flex items-center gap-2">
                                <Compass className="size-5" /> Meetup Details
                              </h3>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {(selectedMeetup.venue || selectedMeetup.cityName) && (
                                  <div className="flex items-center gap-3 sm:col-span-2">
                                    <div className="p-2 bg-amber-100/80 text-amber-700 rounded-xl flex-shrink-0">
                                      <MapPin className="size-5" />
                                    </div>
                                    <div>
                                      <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Location / Venue</p>
                                      <p className="text-sm font-medium text-gray-800">
                                        {selectedMeetup.venue || selectedMeetup.cityName}
                                      </p>
                                    </div>
                                  </div>
                                )}

                                {(selectedMeetup.subSection || selectedMeetup.mainSection) && (
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-amber-100/80 text-amber-700 rounded-xl flex-shrink-0">
                                      <Sparkles className="size-5" />
                                    </div>
                                    <div>
                                      <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Event Edition</p>
                                      <p className="text-sm font-medium text-gray-800">
                                        {selectedMeetup.subSection || selectedMeetup.mainSection}
                                      </p>
                                    </div>
                                  </div>
                                )}

                                {selectedMeetup.participants && (
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-amber-100/80 text-amber-700 rounded-xl flex-shrink-0">
                                      <Users className="size-5" />
                                    </div>
                                    <div>
                                      <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Total Participants</p>
                                      <p className="text-sm font-bold text-gray-800">{selectedMeetup.participants} attendees</p>
                                    </div>
                                  </div>
                                )}

                                {selectedMeetup.instagramHandle && (
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-amber-100/80 text-amber-700 rounded-xl flex-shrink-0">
                                      <Instagram className="size-5" />
                                    </div>
                                    <div>
                                      <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Instagram</p>
                                      <p className="text-sm font-medium text-gray-800">{selectedMeetup.instagramHandle}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          <GlimpsesGallery trip={selectedMeetup} />
                        </div>

                        {(selectedMeetup.summary || selectedMeetup.caption || selectedMeetup.feedback || (chartMounted && chartData.length > 0)) && (
                          <div className="space-y-6">
                            {(selectedMeetup.summary || selectedMeetup.caption) && (
                              <div className="bg-white/80 backdrop-blur-sm border border-amber-100 rounded-2xl p-6 sm:p-7 shadow-sm space-y-4">
                                <h3 className="text-lg font-bold text-amber-900 border-b border-amber-50 pb-2">
                                  Meetup Summary
                                </h3>
                                <div className="text-gray-700 text-sm leading-relaxed space-y-4 font-normal max-h-[350px] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" data-lenis-prevent>
                                  {(selectedMeetup.summary || selectedMeetup.caption || "").split("\n").map((para: string, idx: number) => (
                                    para.trim() && <p key={idx}>{para.trim()}</p>
                                  ))}
                                </div>
                              </div>
                            )}

                            {chartMounted && chartData.length > 0 && (
                              <div className="bg-white/80 backdrop-blur-sm border border-amber-100 rounded-2xl p-6 sm:p-7 shadow-sm space-y-4">
                                <h3 className="text-lg font-bold text-amber-900 border-b border-amber-50 pb-2">
                                  Meetup Statistics
                                </h3>
                                <div className="w-full h-[260px] flex justify-center items-center">
                                  <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                      <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        outerRadius={75}
                                        fill="#8884d8"
                                        dataKey="value"
                                      >
                                        {chartData.map((entry: any, index: number) => (
                                          <Cell key={`cell-${index}`} fill={AMBER_COLORS[index % AMBER_COLORS.length]} />
                                        ))}
                                      </Pie>
                                      <Tooltip
                                        formatter={(value: any, name: any, props: any) => {
                                          const percent = props?.payload?.percent;
                                          const percentageStr = percent !== undefined ? ` (${(percent * 100).toFixed(1)}%)` : "";
                                          return [`${value}${percentageStr}`, name];
                                        }}
                                        contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #f59e0b', borderRadius: '12px' }}
                                      />
                                      <Legend 
                                        verticalAlign="bottom" 
                                        height={36}
                                        iconType="circle"
                                        wrapperStyle={{ fontSize: '12px', color: '#78350f' }}
                                      />
                                    </PieChart>
                                  </ResponsiveContainer>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex-shrink-0 bg-white/90 backdrop-blur-sm border-t border-amber-100 p-4 flex items-center justify-end gap-3 w-full shadow-md">
                  {selectedMeetup.link && (
                    <a
                      href={selectedMeetup.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-bold shadow-sm transition hover:scale-[1.02] bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 cursor-pointer"
                    >
                      <Instagram className="size-4" /> View on Instagram <ExternalLink className="size-3" />
                    </a>
                  )}
                  {!selectedMeetup.link && selectedMeetup.galleryLink && selectedMeetup.galleryLink !== "#" && (
                    <a
                      href={selectedMeetup.galleryLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-bold shadow-sm transition hover:scale-[1.02] bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 cursor-pointer"
                    >
                      <ExternalLink className="size-4" /> View Gallery
                    </a>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}