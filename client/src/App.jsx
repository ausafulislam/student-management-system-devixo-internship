import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

function App() {
  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.4px]">
            EduCloud
          </h1>
          <p className="text-sm text-muted-foreground">
            Phase 1 theme check. Primary #3EA03F on background #F3FBF4, Inter font.
          </p>
        </header>

        <Card className="rounded-[16px] border border-border shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <CardHeader>
            <CardTitle className="text-lg font-semibold tracking-[-0.2px]">
              Student overview
            </CardTitle>
            <CardDescription>
              This card confirms the surface, border, and text colors from the
              EduCloud design system.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Button size="lg">Add Student</Button>
            <Button size="lg" variant="outline">
              View All Students
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}

export default App
