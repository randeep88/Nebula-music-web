"use client"

import { Feedback, Logout, Person, Settings } from "@mui/icons-material"
import { useRouter } from "next/navigation"
import { Avatar } from "panelui-web"
import FeedbackDialog from "./FeedbackDialog"
import { useState } from "react"
import { Menu } from "@/components/panelui/menu"
import WithTooltip from "./ToolTip"

const HeaderMenu = ({ user, logout }: { user: any; logout: () => any }) => {
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const router = useRouter()

  return (
    <>
      <Menu closeParentOnEsc>
        <Menu.Trigger className="cursor-pointer">
          <WithTooltip text={user?.username}>
            <Avatar src={user?.profilePic} name={user?.username} size="md" />
          </WithTooltip>
        </Menu.Trigger>

        <Menu.Content className="**:cursor-pointer">
          <Menu.Item onClick={() => router.push("/profile")}>
            <Person sx={{ fontSize: 18 }} />
            Profile
          </Menu.Item>

          <Menu.Item onClick={() => router.push("/settings")}>
            <Settings sx={{ fontSize: 18 }} />
            Settings
          </Menu.Item>

          <Menu.Separator />

          <Menu.Item onClick={() => setFeedbackOpen(true)}>
            <Feedback sx={{ fontSize: 18 }} />
            Send Feedback
          </Menu.Item>

          <Menu.Separator />

          <Menu.Item onClick={logout}>
            <Logout sx={{ fontSize: 18 }} />
            Logout
          </Menu.Item>
        </Menu.Content>
      </Menu>

      <FeedbackDialog
        feedbackOpen={feedbackOpen}
        setFeedbackOpen={setFeedbackOpen}
      />
    </>
  )
}

export default HeaderMenu
