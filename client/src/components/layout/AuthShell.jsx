import { useState } from 'react'
import { CheckCircle2, GraduationCap } from 'lucide-react'
import { EduCloudLogo } from '@/components/layout/EduCloudLogo'
import { Card } from '@/components/ui/card'
import authHeroImg from '@/assets/images/educloud_auth_hero_1796464632933.jpg'

export function AuthShell({ variant = 'login', children }) {
  const [imgError, setImgError] = useState(false)

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2 bg-background text-foreground">
      {/* Left Brand Presentation */}
      <section className="hidden lg:flex flex-col justify-between border-r border-border bg-background p-10 xl:p-12">
        <div>
          <EduCloudLogo size={34} textClassName="text-[24px] leading-8 font-semibold tracking-[-0.3px]" />
        </div>

        <div className="mx-auto flex w-full max-w-lg flex-col gap-5">
          <div className="overflow-hidden rounded-[16px] border border-border bg-card shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
            {!imgError ? (
              <img
                src={authHeroImg}
                alt="EduCloud academic administration workspace"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="aspect-[16/9] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 bg-background text-primary">
                <GraduationCap className="size-10" />
                <span className="text-sm font-medium text-foreground">
                  EduCloud Academic Workspace
                </span>
              </div>
            )}
          </div>

          <div>
            <h2 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground text-balance">
              A smarter way to manage education.
            </h2>
            <p className="mt-2 text-[14px] leading-5 text-muted-foreground text-pretty">
              {variant === 'register'
                ? 'Create your standard institutional staff account to access student directories, academic records, and daily operations.'
                : 'Centralize student records, admissions, academic performance, and institutional analytics in one calm, organized workspace.'}
            </p>
          </div>

          {variant === 'register' ? (
            <Card className="rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
              <ul className="flex flex-col gap-3 text-[13px] text-foreground">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-[18px] shrink-0 text-primary" aria-hidden="true" />
                  <span>Centralized student profiles and academic history</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-[18px] shrink-0 text-primary" aria-hidden="true" />
                  <span>Fast enrollment workflows with instant validation</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-[18px] shrink-0 text-primary" aria-hidden="true" />
                  <span>Role-scoped access for institutional teams</span>
                </li>
              </ul>
            </Card>
          ) : (
            <Card className="flex flex-col gap-4 rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-medium text-foreground">
                  Fall 2026 Enrollment
                </span>
                <span className="rounded-full bg-success-container px-2.5 py-0.5 text-[12px] font-medium text-[#003907] tabular-nums">
                  +8.4%
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-[12px] border border-border bg-background p-3">
                  <p className="text-[12px] font-medium text-muted-foreground">Students</p>
                  <p className="mt-0.5 text-[18px] font-semibold text-foreground tabular-nums">
                    1,284
                  </p>
                </div>
                <div className="rounded-[12px] border border-border bg-background p-3">
                  <p className="text-[12px] font-medium text-muted-foreground">Courses</p>
                  <p className="mt-0.5 text-[18px] font-semibold text-foreground tabular-nums">
                    18
                  </p>
                </div>
                <div className="rounded-[12px] border border-border bg-background p-3">
                  <p className="text-[12px] font-medium text-muted-foreground">Attendance</p>
                  <p className="mt-0.5 text-[18px] font-semibold text-foreground tabular-nums">
                    94.8%
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>

        <p className="text-[12px] font-medium text-muted-foreground">
          {variant === 'register'
            ? 'Standard staff registration · Admin roles are provisioned internally.'
            : 'Trusted by academic administrators and institutional staff.'}
        </p>
      </section>

      {/* Right Form Panel */}
      <main className="flex items-center justify-center bg-card p-5 sm:p-12">
        <div className="flex w-full max-w-md flex-col gap-6">
          <div className="lg:hidden">
            <EduCloudLogo size={30} />
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}
