"use client"

import { useLayoutEffect, useState } from "react"
import useUser from "@/src/hooks/useUser"
import { Feedback } from "panelui-web"
import { Check, X } from "lucide-react"

const ACCESS_KEY = process.env.NEXT_PUBLIC_EMAIL_KEY

const FeedbackDialog = ({
  feedbackOpen,
  setFeedbackOpen,
}: {
  feedbackOpen: boolean
  setFeedbackOpen: (open: boolean) => void
}) => {
  const { user, isAuthenticated } = useUser()
  const [sent, setSent] = useState(false)
  const [result, setResult] = useState<{
    type: "success" | "destructive" | ""
    title: string
    subTitle: string
  }>({
    title: "",
    subTitle: "",
    type: "",
  })

  useLayoutEffect(() => {
    if (feedbackOpen) {
      setSent(false)
      setResult({ type: "", title: "", subTitle: "" })
    }
  }, [feedbackOpen])

  const handleFeedbackSubmit = async (message: string) => {
    const trimmedMessage = message?.trim()
    if (!trimmedMessage) return

    if (!ACCESS_KEY) {
      console.error(
        "Configuration Error",
        "Feedback service is not configured."
      )
      return
    }

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Origin: "https://nebula-music.netlify.app",
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: "Nebula Feedback",
          name:
            isAuthenticated && user?.username ? user.username : "Nebula User",
          ...(isAuthenticated && user?.email
            ? { email: user.email.trim() }
            : {}),
          message: trimmedMessage,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setSent(true)
        setResult({
          type: "success",
          title: "Thank you!",
          subTitle: "Your feedback has been received. We really appreciate it.",
        })
      } else {
        setResult({
          type: "destructive",
          title: "Error occuered",
          subTitle: "Something went wrong. Please try again in a moment.",
        })
      }
    } catch {
      setResult({
        type: "destructive",
        title: "No connection",
        subTitle: "Please check your internet and try again.",
      })
    }
  }

  return (
    <Feedback open={feedbackOpen} onOpenChange={setFeedbackOpen}>
      <Feedback.Content>
        <Feedback.Panel>
          {sent ? (
            <div
              className="flex flex-col items-center justify-center gap-3"
              style={{ minHeight: 200 }}
            >
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-full ${result?.type === "success" ? "bg-success" : "bg-destructive"}`}
              >
                {result?.type === "success" ? (
                  <Check size={24} color="white" />
                ) : (
                  <X size={24} color="white" />
                )}
              </div>
              <h1 className="text-lg font-semibold">{result?.title}</h1>
              <p className="text-center text-sm text-muted-foreground">
                {result?.subTitle}
              </p>
            </div>
          ) : (
            <>
              <Feedback.Title>What should we fix first?</Feedback.Title>
              <Feedback.Close />
              <Feedback.Field placeholder="Tell us what got in your way" />
            </>
          )}
        </Feedback.Panel>

        <Feedback.Footer>
          {sent ? (
            <Feedback.Submit
              disabled={false}
              onClick={() => setFeedbackOpen(false)}
            >
              Done
            </Feedback.Submit>
          ) : (
            <>
              <Feedback.Cancel />
              <Feedback.Submit onSubmit={handleFeedbackSubmit} />
            </>
          )}
        </Feedback.Footer>
      </Feedback.Content>
    </Feedback>
  )
}

export default FeedbackDialog
