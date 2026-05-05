"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function RouteDialog({
  open,
  closeHref,
  title,
  description,
  className,
  children,
}: {
  open: boolean;
  closeHref: string;
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          router.push(closeHref);
          router.refresh();
        }
      }}
    >
      <DialogContent className={className ?? "max-h-[90vh] overflow-y-auto"}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
