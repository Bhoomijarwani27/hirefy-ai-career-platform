import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  Calendar,
  Globe,
  Mail,
  MapPin,
  Users,
} from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth-session";
import {
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
  type EmploymentTypeValue,
  type WorkModeValue,
} from "@/lib/job-validation";
import { prisma } from "@/lib/prisma";

export default async function SeekerCompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("CANDIDATE");
  const { id } = await params;

  const company = await prisma.companyProfile.findUnique({
    where: { id },
    include: {
      jobs: {
        where: { status: "OPEN" },
        orderBy: [{ postedAt: "desc" }, { createdAt: "desc" }],
        take: 10,
      },
    },
  });

  if (!company) {
    notFound();
  }

  const locationParts = [company.city, company.state, company.country].filter(
    Boolean
  );
  const locationLabel =
    locationParts.length > 0 ? locationParts.join(", ") : company.address;

  const websiteHref = company.website
    ? company.website.startsWith("http")
      ? company.website
      : `https://${company.website}`
    : null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <DashboardHeader userName={user.name ?? undefined} />

      <main className="mx-auto w-full max-w-4xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/seeker/applications"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-700 hover:underline dark:text-violet-300"
          >
            <ArrowLeft className="size-4" />
            Back to Applications
          </Link>

          <Button asChild variant="outline" size="sm">
            <Link href="/seeker/jobs">Browse All Jobs</Link>
          </Button>
        </div>

        <Card className="mt-5">
          <CardHeader className="border-b border-border pb-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                {company.logoUrl ? (
                  <img
                    src={company.logoUrl}
                    alt={company.companyName || "Company logo"}
                    className="size-14 rounded-xl border border-border object-cover"
                  />
                ) : (
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-border bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                    <Building2 className="size-7" />
                  </div>
                )}

                <div>
                  <CardTitle className="text-2xl">
                    {company.companyName || "Company Profile"}
                  </CardTitle>
                  <CardDescription className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                    {company.industry && <span>{company.industry}</span>}
                    {locationLabel && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" />
                        {locationLabel}
                      </span>
                    )}
                    {company.companySize && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3.5" />
                        {company.companySize}
                      </span>
                    )}
                    {company.foundedYear && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="size-3.5" />
                        Founded {company.foundedYear}
                      </span>
                    )}
                  </CardDescription>
                </div>
              </div>

              {websiteHref && (
                <Button asChild variant="outline" size="sm">
                  <a href={websiteHref} target="_blank" rel="noreferrer">
                    <Globe className="mr-1.5 size-4" />
                    Website
                  </a>
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent className="grid gap-4 pt-5 sm:grid-cols-2">
            {company.officialEmail && (
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <p className="text-xs font-medium text-muted-foreground">
                  Official Email
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                  <Mail className="size-3.5 text-muted-foreground" />
                  {company.officialEmail}
                </p>
              </div>
            )}
            {company.contactNumber && (
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <p className="text-xs font-medium text-muted-foreground">
                  Contact Number
                </p>
                <p className="mt-1 text-sm font-medium">
                  {company.contactNumber}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {company.about && (
          <Card className="mt-5">
            <CardHeader className="border-b border-border pb-4">
              <CardTitle className="text-lg">About the Company</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {company.about}
              </p>
            </CardContent>
          </Card>
        )}

        {(company.missionVision ||
          company.culture ||
          company.benefitsEnvironment) && (
          <div className="mt-5 grid gap-5">
            {company.missionVision && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Mission & Vision</CardTitle>
                </CardHeader>
                <CardContent className="whitespace-pre-line text-sm text-muted-foreground">
                  {company.missionVision}
                </CardContent>
              </Card>
            )}

            {company.culture && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Culture</CardTitle>
                </CardHeader>
                <CardContent className="whitespace-pre-line text-sm text-muted-foreground">
                  {company.culture}
                </CardContent>
              </Card>
            )}

            {company.benefitsEnvironment && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    Benefits & Work Environment
                  </CardTitle>
                </CardHeader>
                <CardContent className="whitespace-pre-line text-sm text-muted-foreground">
                  {company.benefitsEnvironment}
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <Card className="mt-5">
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <BriefcaseBusiness className="size-4 text-violet-600 dark:text-violet-400" />
              Open Positions ({company.jobs.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {company.jobs.length > 0 ? (
              <div className="grid gap-3">
                {company.jobs.map((job) => (
                  <Link
                    key={job.id}
                    href="/seeker/jobs"
                    className="flex flex-col justify-between gap-2 rounded-xl border border-border bg-background p-4 transition-colors hover:border-violet-300 hover:bg-violet-50/40 dark:hover:border-violet-400/40 dark:hover:bg-violet-400/10 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-medium text-foreground">{job.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {job.location || "Location TBD"} •{" "}
                        {EMPLOYMENT_TYPE_LABELS[
                          job.employmentType as EmploymentTypeValue
                        ] || "Full-time"}{" "}
                        •{" "}
                        {WORK_MODE_LABELS[job.workMode as WorkModeValue] ||
                          "On-site"}
                      </p>
                    </div>
                    {job.salaryRange && (
                      <span className="text-xs font-medium text-muted-foreground">
                        {job.salaryRange}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No open positions listed right now.
              </p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
