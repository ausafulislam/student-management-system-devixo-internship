import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EduCloudLogo } from '@/components/layout/EduCloudLogo'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-foreground">
      <Card className="flex w-full max-w-md flex-col items-center gap-4 rounded-[16px] border border-border bg-card p-8 text-center ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
        <EduCloudLogo showText={false} size={36} />
        <div className="flex size-12 items-center justify-center rounded-full bg-background border border-border text-primary">
          <Compass className="size-6" aria-hidden="true" />
        </div>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.4px] text-muted-foreground tabular-nums">
            Error 404
          </p>
          <h1 className="mt-1 text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            Page not found
          </h1>
          <p className="mt-1.5 text-[14px] leading-5 text-muted-foreground">
            The requested EduCloud route does not exist or has been moved.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link to="/" />}
          className="mt-2 h-10 rounded-[10px] bg-primary px-5 text-primary-foreground hover:bg-primary-hover hover:text-white"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Button>
      </Card>
    </main>
  )
}
