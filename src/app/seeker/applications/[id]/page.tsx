import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  Calendar,
  Clock,
  FileText,
  MapPin,
  Video,
} from "lucide-react";

import { ApplicationStatusBadge } from "@/components/dashboard/application-status-badge";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { APPLICATION_STATUS_LABELS } from "@/lib/application-types";
import { requireRole } from "@/lib/auth-session";
import { formatJobDate } from "@/lib/job-validation";
import { getSeekerApplicationById } from "@/lib/seeker-jobs-server";
import {
  INTERVIEW_MODE_LABELS,
  INTERVIEW_RESULT_LABELS,
  formatDateTime,
} from "@/lib/tracking-types";

export default async function SeekerApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("CANDIDATE");
  const { id } = await params;

  const application = await getSeekerApplicationById(user.id, id);

  if (!application) {
    notFound();
  }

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

          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/seeker/companies/${application.companyId}`}>
                View Company Details
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/seeker/jobs">Browse More Jobs</Link>
            </Button>
          </div>
        </div>

        <Card className="mt-5">
          <CardHeader className="border-b border-border pb-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardTitle className="text-2xl">{application.jobTitle}</CardTitle>
                <CardDescription className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                  <Link
                    href={`/seeker/companies/${application.companyId}`}
                    className="inline-flex items-center gap-1.5 font-medium text-violet-700 hover:underline dark:text-violet-300"
                  >
                    <Building2 className="size-4" />
                    {application.companyName}
                  </Link>
                  {application.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-4 text-muted-foreground" />
                      {application.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <BriefcaseBusiness className="size-4 text-muted-foreground" />
                    {application.employmentType} • {application.workMode}
                  </span>
                </CardDescription>
              </div>

              <div className="flex flex-col items-start gap-2 sm:items-end">
                <ApplicationStatusBadge status={application.status} />
                <span className="text-xs text-muted-foreground">
                  Applied {formatJobDate(application.appliedAt)}
                </span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="grid gap-4 pt-5 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Department
              </p>
              <p className="mt-1 text-sm font-medium">
                {application.department || "General"}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Compensation
              </p>
              <p className="mt-1 text-sm font-medium">
                {application.salaryRange || "Competitive"}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Last Updated
              </p>
              <p className="mt-1 text-sm font-medium">
                {formatJobDate(application.updatedAt)}
              </p>
            </div>
          </CardContent>
        </Card>

        {application.offerStatus && (
          <Card className="mt-5 border-emerald-200 dark:border-emerald-500/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-emerald-700 dark:text-emerald-300">
                Offer Update
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {application.offerStatus}
            </CardContent>
          </Card>
        )}

        {application.rejectionReason && (
          <Card className="mt-5 border-rose-200 dark:border-rose-500/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-rose-700 dark:text-rose-300">
                Application Feedback
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {application.rejectionReason}
            </CardContent>
          </Card>
        )}

        <Card className="mt-5">
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Video className="size-4 text-violet-600 dark:text-violet-400" />
              Interview Rounds
            </CardTitle>
            <CardDescription>
              Scheduled interviews and round results for this application.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {application.interviewRounds.length > 0 ? (
              <div className="grid gap-3">
                {application.interviewRounds.map((round) => (
                  <div
                    key={round.id}
                    className="rounded-xl border border-border bg-background p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-foreground">
                          {round.roundName}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3.5" />
                            {formatDateTime(round.scheduledAt)}
                          </span>
                          <span>•</span>
                          <span>
                            {INTERVIEW_MODE_LABELS[round.mode] || round.mode}
                          </span>
                          {round.interviewerName && (
                            <>
                              <span>•</span>
                              <span>Interviewer: {round.interviewerName}</span>
                            </>
                          )}
                        </p>
                      </div>

                      <span className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-xs font-medium">
                        {INTERVIEW_RESULT_LABELS[round.result] || round.result}
                      </span>
                    </div>

                    {round.meetingLinkOrLocation && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          Location / Link:{" "}
                        </span>
                        {round.meetingLinkOrLocation}
                      </p>
                    )}
                    {round.notes && (
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {round.notes}
                      </p>
                    )}
                    {round.feedback && (
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          Feedback:{" "}
                        </span>
                        {round.feedback}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No interview rounds have been scheduled yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="mt-5">
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="size-4 text-sky-600 dark:text-sky-400" />
              Stage Timeline
            </CardTitle>
            <CardDescription>
              Status updates as your application moves through review.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {application.stageHistory.length > 0 ? (
              <div className="space-y-3">
                {application.stageHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-1 rounded-lg border border-border bg-muted/20 p-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {item.fromStatus
                          ? `${APPLICATION_STATUS_LABELS[item.fromStatus] || item.fromStatus} → ${APPLICATION_STATUS_LABELS[item.toStatus] || item.toStatus}`
                          : APPLICATION_STATUS_LABELS[item.toStatus] ||
                            item.toStatus}
                      </p>
                      {item.note && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.note}
                        </p>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(item.changedAt)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Application submitted on {formatJobDate(application.appliedAt)}.
              </p>
            )}
          </CardContent>
        </Card>

        {application.coverLetter && (
          <Card className="mt-5">
            <CardHeader className="border-b border-border pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="size-4 text-violet-600 dark:text-violet-400" />
                Cover Letter
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {application.coverLetter}
              </p>
            </CardContent>
          </Card>
        )}

        <Card className="mt-5">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Building2 className="size-4 text-violet-600 dark:text-violet-400" />
                About {application.companyDetails.companyName}
              </CardTitle>
              <Link
                href={`/seeker/companies/${application.companyId}`}
                className="text-sm font-medium text-violet-700 hover:underline dark:text-violet-300"
              >
                Full Company Profile →
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
              {application.companyDetails.industry && (
                <span>Industry: {application.companyDetails.industry}</span>
              )}
              {application.companyDetails.companySize && (
                <span>Size: {application.companyDetails.companySize}</span>
              )}
              {application.companyDetails.foundedYear && (
                <span>Founded: {application.companyDetails.foundedYear}</span>
              )}
              {application.companyDetails.website && (
                <a
                  href={
                    application.companyDetails.website.startsWith("http")
                      ? application.companyDetails.website
                      : `https://${application.companyDetails.website}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-violet-700 hover:underline dark:text-violet-300"
                >
                  {application.companyDetails.website}
                </a>
              )}
            </div>
            {application.companyDetails.about ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {application.companyDetails.about}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Click &ldquo;Full Company Profile&rdquo; to view all available company information and open roles.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="mt-5">
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="text-lg">Job Description</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {application.jobDescription}
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
