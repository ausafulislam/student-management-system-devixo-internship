import { AlertTriangle, Loader2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export function DeleteDialog({
  open,
  onOpenChange,
  studentName,
  onConfirm,
  loading = false,
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-[16px] border border-border bg-card p-6 sm:max-w-md ring-0 shadow-lg">
        <AlertDialogHeader>
          <AlertDialogMedia className="rounded-full bg-error-container text-destructive">
            <AlertTriangle className="size-5" />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-[18px] font-semibold text-foreground">
            Delete Student Record
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[13px] text-muted-foreground">
            Are you sure you want to remove{' '}
            <span className="font-medium text-foreground">
              {studentName || 'this student'}
            </span>
            ? This action will permanently delete their academic profile and cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="mx-0 mb-0 mt-2 border-t-0 bg-transparent p-0">
          <AlertDialogCancel
            disabled={loading}
            className="h-9 rounded-[10px] border-outline-strong px-4 text-[14px] font-medium"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              onConfirm()
            }}
            disabled={loading}
            className="h-9 rounded-[10px] bg-destructive px-4 text-[14px] font-medium text-white hover:bg-destructive/90"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            <span>{loading ? 'Deleting...' : 'Delete Student'}</span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
