"use client"

import { Link2, Share2 } from "lucide-react"
import { Menu } from "@/components/panelui/menu"
import { useShare } from "@/src/hooks/useShare"
import { Icon } from "./Icon"

type Props = {
  path: string
}

const ShareSubmenu = ({ path }: Props) => {
  const { copyLink } = useShare()

  return (
    <Menu.Sub>
      <Menu.SubTrigger>
        <Icon name="share" className="text-muted-foreground" size={22} />
        Share
      </Menu.SubTrigger>
      <Menu.SubContent className="w-56">
        <Menu.Item onClick={() => copyLink(path)}>
          <Icon name="link" className="text-muted-foreground" size={22} />
          Copy link
        </Menu.Item>
      </Menu.SubContent>
    </Menu.Sub>
  )
}

export default ShareSubmenu
