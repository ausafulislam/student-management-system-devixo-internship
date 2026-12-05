import { useState } from 'react'
import { Check, Copy, KeyRound, ShieldAlert } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export function CredentialsDialog({
  open,
  onOpenChange,
  studentName,
  credentials,
}) {
  const [copiedField, setCopiedField] = useState('')

  const copyValue = async (label, value) => {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(label)
      toast.success(`${label} copied to clipboard`)
      setTimeout(() => setCopiedField(''), 1800)
    } catch {
      toast.error('Unable to copy to clipboard')
    }
  }

  const copyBoth = async () => {
    if (!credentials?.username || !credentials?.password) return
    const text = `Username: ${credentials.username}\nPassword: ${credentials.password}`
    await copyValue('Credentials', text)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-[16px] border border-border bg-card p-6">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-[12px] bg-primary-container text-on-primary-container">
            <KeyRound className="size-5" aria-hidden="true" />
          </div>
          <DialogTitle className="text-[18px] font-semibold text-foreground">
            Student Login Credentials
          </DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground">
            {studentName
              ? `Share these credentials securely with ${studentName}.`
              : 'Share these credentials securely with the student.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div className="rounded-[12px] border border-border bg-background p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.4px] text-muted-foreground">
                  Student Username
                </p>
                <p className="mt-0.5 truncate font-mono text-[13px] font-medium text-foreground">
                  {credentials?.username || ''}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => copyValue('Username', credentials?.username)}
                className="h-8 shrink-0 rounded-[8px] border-outline-strong bg-card px-2.5 text-[12px] cursor-pointer"
              >
                {copiedField === 'Username' ? (
                  <Check className="size-3.5 text-primary" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                <span>Copy</span>
              </Button>
            </div>
          </div>

          {credentials?.password && (
            <div className="rounded-[12px] border border-border bg-background p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.4px] text-muted-foreground">
                    Temporary Password
                  </p>
                  <p className="mt-0.5 break-all font-mono text-[13px] font-semibold text-foreground">
                    {credentials.password}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => copyValue('Password', credentials.password)}
                  className="h-8 shrink-0 rounded-[8px] border-outline-strong bg-card px-2.5 text-[12px] cursor-pointer"
                >
                  {copiedField === 'Password' ? (
                    <Check className="size-3.5 text-primary" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                  <span>Copy</span>
                </Button>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-[12px] border border-warning/30 bg-warning-container p-3 text-[12px] text-[#78350F]">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              This password is shown only once and is stored encrypted. If lost, use Reset Password to issue a new one.
            </span>
          </div>
        </div>

        <DialogFooter className="mt-2 flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          {credentials?.password ? (
            <Button
              type="button"
              variant="outline"
              onClick={copyBoth}
              className="h-9 rounded-[10px] border-outline-strong bg-card px-3.5 text-[13px] cursor-pointer"
            >
              {copiedField === 'Credentials' ? (
                <Check className="size-4 text-primary" />
              ) : (
                <Copy className="size-4" />
              )}
              <span>Copy Both</span>
            </Button>
          ) : (
            <span />
          )}
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="h-9 rounded-[10px] bg-primary px-5 text-[13px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white cursor-pointer"
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
