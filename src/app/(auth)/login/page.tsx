"use client"

import { useLogin } from "@/src/hooks/useLogin"
import Image from "next/image"
import { Button, Card, Field, Input } from "panelui-web"
import { Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import AppToast from "@/src/components/Toast"
import Link from "next/link"

type Props = {
  username: string
  password: string
}

const LoginPage = () => {
  const [hidden, setHidden] = useState(true)
  const { showToast } = AppToast()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Props>()

  const { loginMutate, isPending } = useLogin()

  const onSubmit = (data: Props) => {
    try {
      loginMutate(data)
    } catch (err) {
      showToast({
        message: `${err ?? "Something went wrong"}`,
        variant: "destructive",
      })
      console.log(err ?? "Something went wrong!")
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-5 bg-transparent! p-5">
        <div className="mb-8 flex w-full flex-col items-center gap-2">
          <Image
            src="/assets/images/logo-new.png"
            alt="Nebula Logo"
            width={100}
            height={100}
            priority
          />

          <h1 className="text-center text-3xl font-semibold text-foreground">
            Welcome Back!
          </h1>

          <p className="text-center text-sm font-normal text-muted-foreground">
            Pick up where your music left off.
          </p>
        </div>

        <div>
          <form
            id="login"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >
            {/* Username */}
            <Field invalid={!!errors.username}>
              <Field.Label>Username</Field.Label>

              <Input
                type="text"
                placeholder="Enter your username"
                autoComplete="username"
                {...register("username", {
                  required: "Username is required",
                })}
              />

              {errors.username && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.username.message}
                </p>
              )}
            </Field>

            {/* Password */}
            <Field invalid={!!errors.password}>
              <Field.Label>Password</Field.Label>

              <div className="relative">
                <Input
                  type={hidden ? "password" : "text"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="pr-10"
                  {...register("password", {
                    required: "Password is required",
                  })}
                />

                <button
                  type="button"
                  onClick={() => setHidden((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  aria-label={hidden ? "Show password" : "Hide password"}
                >
                  {hidden ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>

              {errors.password && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.password.message}
                </p>
              )}
            </Field>
          </form>
        </div>

        <div className="flex-col gap-2">
          <Button
            type="submit"
            form="login"
            loading={isPending}
            disabled={isPending}
            className="w-full"
          >
            {isPending ? "Authenticating..." : "Login"}
          </Button>
          <div className="m-5 text-center">
            <p className="text-center text-sm text-muted-foreground">
              New to Nebula?{" "}
              <Link
                href="/signup"
                className="font-medium text-primary hover:underline"
              >
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}

export default LoginPage
