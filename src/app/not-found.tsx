"use client"

import { NotFound } from "@/components/panelui/not-found"
import { Button } from "@/components/panelui/button"

export default function NotFoundPage() {
  return (
    <div className="flex h-screen items-center justify-center">
      <NotFound>
        <NotFound.Code />
        <NotFound.Title as="h2">Nothing lives at this address</NotFound.Title>
        <NotFound.Description>
          The link may be mistyped, or the page has moved somewhere else.
        </NotFound.Description>
        <NotFound.Actions>
          <Button render={<a href="/" />}>Take me home</Button>
        </NotFound.Actions>
      </NotFound>
    </div>
  )
}
