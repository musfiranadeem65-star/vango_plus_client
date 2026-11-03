"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { UserMenu } from "@/components/auth/UserMenu";
import { Icon } from "@/components/admin/Icon";
import { cn } from "@/lib/utils";
import { getStudents } from "@/services/studentService";
import { getRoutes } from "@/services/routeService";
import { getDrivers } from "@/services/driverService";
import { getGuardians } from "@/services/guardianService";
import type { Student } from "@/types/student";
import type { Route } from "@/types/route";
import type { Driver } from "@/types/driver";
import type { Guardian } from "@/types/guardian";

interface AdminSearchRecord {
  id: number;
  category: "Student" | "Route" | "Driver" | "Guardian";
  name: string;
  details: string;
  searchableText: string;
  href: string;
}

interface AdminSearchIndex {
  records: AdminSearchRecord[];
  error?: string;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unable to load search results.";
}

async function loadAdminSearchIndex(): Promise<AdminSearchIndex> {
  const [studentsResult, routesResult, driversResult, guardiansResult] =
    await Promise.allSettled([
      getStudents(),
      getRoutes(),
      getDrivers(),
      getGuardians(),
    ]);

  const records: AdminSearchRecord[] = [];
  const failedCategories: string[] = [];

  if (studentsResult.status === "fulfilled") {
    records.push(
      ...studentsResult.value.map((student: Student) => ({
        id: student.id,
        category: "Student" as const,
        name: student.name,
        details: `Grade ${student.grade}, ${student.section} · ${student.status}`,
        searchableText: [
          student.name,
          student.grade,
          student.section,
          student.status,
          student.id,
          student.parentUserId,
        ].join(" ").toLowerCase(),
        href: "/admin/students",
      }))
    );
  } else {
    failedCategories.push("students");
  }

  if (routesResult.status === "fulfilled") {
    records.push(
      ...routesResult.value.map((route: Route) => ({
        id: route.id,
        category: "Route" as const,
        name: route.name,
        details: `${route.status} · ${route.routeStops?.length ?? 0} stops`,
        searchableText: [
          route.name,
          route.status,
          route.description,
          route.driverId,
          route.routeStops?.map((stop) => stop.stopName).join(" "),
          route.id,
        ].join(" ").toLowerCase(),
        href: "/admin/routes",
      }))
    );
  } else {
    failedCategories.push("routes");
  }

  if (driversResult.status === "fulfilled") {
    records.push(
      ...driversResult.value.map((driver: Driver) => ({
        id: driver.id,
        category: "Driver" as const,
        name: driver.name,
        details: `${driver.phone} · ${driver.licenseNo}`,
        searchableText: [
          driver.name,
          driver.phone,
          driver.email,
          driver.licenseNo,
          driver.status,
          driver.id,
        ].join(" ").toLowerCase(),
        href: "/admin/drivers",
      }))
    );
  } else {
    failedCategories.push("drivers");
  }

  if (guardiansResult.status === "fulfilled") {
    records.push(
      ...guardiansResult.value.map((guardian: Guardian) => ({
        id: guardian.id,
        category: "Guardian" as const,
        name: guardian.name,
        details: `${guardian.relation ?? "Guardian"} · ${guardian.phone ?? guardian.status}`,
        searchableText: [
          guardian.name,
          guardian.relation,
          guardian.phone,
          guardian.status,
          guardian.note,
          guardian.students?.join(" "),
          guardian.id,
          guardian.userId,
        ].join(" ").toLowerCase(),
        href: "/admin/guardians",
      }))
    );
  } else {
    failedCategories.push("guardians");
  }

  if (records.length === 0 && failedCategories.length > 0) {
    const errors = [
      studentsResult,
      routesResult,
      driversResult,
      guardiansResult,
    ]
      .filter(
        (result): result is PromiseRejectedResult =>
          result.status === "rejected"
      )
      .map((result) => getErrorMessage(result.reason));

    throw new Error(errors.join(" "));
  }

  return {
    records,
    error: failedCategories.length
      ? `Some ${failedCategories.join(", ")} could not be searched. Results may be incomplete.`
      : undefined,
  };
}

interface AdminTopNavbarProps {
  onMenuClick?: () => void;
  title?: string;
  className?: string;
}

export function AdminTopNavbar({
  onMenuClick,
  title = "VanGo Plus",
  className,
}: AdminTopNavbarProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchIndex, setSearchIndex] = useState<AdminSearchIndex | null>(null);
  const [searchError, setSearchError] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRequestRef = useRef<Promise<AdminSearchIndex> | null>(null);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(
    () =>
      normalizedQuery && searchIndex
        ? searchIndex.records
            .filter((record) => record.searchableText.includes(normalizedQuery))
            .slice(0, 8)
        : [],
    [normalizedQuery, searchIndex]
  );

  useEffect(() => {
    if (!normalizedQuery || searchIndex) return;

    let isCurrentRequest = true;
    const timeoutId = window.setTimeout(() => {
      setIsSearching(true);
      setSearchError("");
      searchRequestRef.current ??= loadAdminSearchIndex();

      searchRequestRef.current
        .then((index) => {
          if (isCurrentRequest) {
            setSearchIndex(index);
            setSearchError(index.error ?? "");
          }
        })
        .catch((error: unknown) => {
          if (isCurrentRequest) {
            setSearchError(getErrorMessage(error));
            searchRequestRef.current = null;
          }
        })
        .finally(() => {
          if (isCurrentRequest) setIsSearching(false);
        });
    }, 250);

    return () => {
      isCurrentRequest = false;
      window.clearTimeout(timeoutId);
    };
  }, [normalizedQuery, searchIndex]);

  function clearSearch() {
    setSearchQuery("");
    setSearchError("");
    setIsSearchOpen(false);
  }

  function openSearchResult(record: AdminSearchRecord) {
    setIsSearchOpen(false);
    setSearchQuery("");
    router.push(record.href);
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 items-center justify-between gap-4",
        "border-b border-outline-variant bg-surface px-4 shadow-sm",
        "md:px-10",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-full p-2 transition-transform hover:bg-surface-container-low active:scale-95 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Icon name="menu" className="text-secondary" size={22} />
        </button>

        <div className="hidden min-w-0 lg:block">
          <p className="truncate text-xl font-extrabold text-primary">{title}</p>
        </div>

        <div className="relative hidden max-w-md flex-1 md:block">
          <Icon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            size={20}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setIsSearchOpen(true);
            }}
            onFocus={() => setIsSearchOpen(true)}
            onBlur={() => {
              window.setTimeout(() => setIsSearchOpen(false), 150);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") clearSearch();
              if (event.key === "Enter" && searchResults[0]) {
                event.preventDefault();
                openSearchResult(searchResults[0]);
              }
            }}
            aria-label="Search students, routes, drivers, and guardians"
            placeholder="Search students, routes, drivers, guardians..."
            className={cn(
              "h-10 w-full min-w-[240px] rounded-lg border border-outline-variant bg-surface-bright",
              "pl-10 pr-10 text-sm outline-none transition-all",
              "focus:border-primary focus:ring-2 focus:ring-primary/20"
            )}
          />
          {searchQuery && (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted transition hover:bg-surface-container-low hover:text-foreground"
            >
              <X size={16} />
            </button>
          )}
          {isSearchOpen && normalizedQuery && (
            <div
              id="admin-search-results"
              className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 min-w-[320px] overflow-y-auto rounded-lg border border-outline-variant bg-surface py-2 shadow-lg"
            >
              {isSearching ? (
                <p className="px-4 py-3 text-sm text-muted">Searching...</p>
              ) : (
                <>
                  {searchError && (
                    <p className="px-4 py-3 text-sm text-error">{searchError}</p>
                  )}
                  {searchResults.length > 0 ? (
                    <ul>
                      {searchResults.map((record) => (
                        <li key={`${record.category}-${record.id}`}>
                          <button
                            type="button"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => openSearchResult(record)}
                            className="flex w-full flex-col gap-1 px-4 py-2 text-left transition hover:bg-surface-container-low"
                          >
                            <span className="flex w-full items-center justify-between gap-3 text-sm font-medium text-foreground">
                              <span className="truncate">{record.name}</span>
                              <span className="shrink-0 text-xs text-primary">{record.category}</span>
                            </span>
                            <span className="truncate text-xs text-muted">{record.details}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    !searchError || searchIndex ? (
                      <p className="px-4 py-3 text-sm text-muted">No results found.</p>
                    ) : null
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <UserMenu />
      </div>
    </header>
  );
}
