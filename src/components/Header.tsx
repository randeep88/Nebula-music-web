"use client"

import Image from "next/image"
import { Button } from "panelui-web"
import { usePathname, useRouter } from "next/navigation"
import { usePlayerStore } from "../store/usePlayerStore"
import Searchbar from "./Searchbar"
import { Suspense, useEffect, useRef, useState } from "react"
import { Icon } from "./Icon"
import useUser from "../hooks/useUser"
import HeaderMenu from "./HeaderMenu"
import WithTooltip from "./ToolTip"

const Header = () => {
  const setSearchQuery = usePlayerStore((s) => s.setSearchQuery)
  const router = useRouter()
  const pathname = usePathname()
  const { user, isAuthenticated, logout } = useUser()

  const isHome = pathname === "/"

  const stackRef = useRef<string[]>([pathname])
  const indexRef = useRef(0)

  useEffect(() => {
    const stack = stackRef.current
    let index = indexRef.current

    if (stack[index - 1] === pathname) {
      index -= 1
    } else if (stack[index + 1] === pathname) {
      index += 1
    } else if (stack[index] !== pathname) {
      stack.splice(index + 1)
      stack.push(pathname)
      index = stack.length - 1
    }

    indexRef.current = index
  }, [pathname])

  const goHome = () => {
    setSearchQuery("")
    router.push("/")
  }

  return (
    <header className="flex h-16 w-full items-center justify-between gap-4 px-6">
      {/* Logo */}

      <div className="flex w-1/4 shrink-0 items-center">
        <WithTooltip text="Nebula">
          <Image
            src="/assets/images/logo-new.png"
            alt="Nebula Logo"
            width={50}
            height={50}
            priority
            className="object-contain"
          />
        </WithTooltip>
      </div>

      {/* Navigation and Search */}
      <div className="flex w-2/4 min-w-0 items-center justify-center gap-3">
        <WithTooltip text="Home">
          <Button
            className="group rounded-full bg-muted/80"
            size="icon-lg"
            variant="ghost"
            onClick={goHome}
          >
            <Icon
              filled={isHome}
              name="home"
              className={`${isHome ? "text-white" : "text-muted-foreground group-hover:text-white"}`}
            />
          </Button>
        </WithTooltip>

        <div className="relative h-full w-xl">
          <Suspense fallback={null}>
            <Searchbar />
          </Suspense>
        </div>
      </div>

      {/* Auth Buttons */}
      <div className="flex w-1/4 shrink-0 items-center justify-end gap-2">
        <Button
          onClick={() => router.push("/download")}
          className="me-10 font-semibold tracking-normal text-muted-foreground hover:bg-transparent! hover:text-white"
          variant="ghost"
        >
          <Icon name="download" size={20} />
          Install App
        </Button>
        <>
          {isAuthenticated ? (
            <HeaderMenu user={user} logout={logout} />
          ) : (
            <div className="flex items-center gap-5">
              <Button
                onClick={() => router.push("/login")}
                className="rounded-full"
              >
                Login
              </Button>

              <Button
                onClick={() => router.push("/signup")}
                variant="secondary"
                className="rounded-full"
              >
                Sign Up
              </Button>
            </div>
          )}
        </>
      </div>
    </header>
  )
}

export default Header
