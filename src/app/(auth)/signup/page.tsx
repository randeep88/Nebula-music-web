"use client"

import { useRegister } from "@/src/hooks/useRegister"
import Image from "next/image"
import Link from "next/link"
import { Button, Card, Field, Input } from "panelui-web"
import { Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import AppToast from "@/src/components/Toast"

type SignupFormValues = {
  username: string
  email: string
  password: string
}

const SignupPage = () => {
  const [hidden, setHidden] = useState(true)
  const { showToast } = AppToast()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>()

  const { registerMutate, isPending } = useRegister()

  const onSubmit = (data: SignupFormValues) => {
    try {
      registerMutate({
        username: data.username.trim(),
        email: data.email.trim(),
        password: data.password,
      })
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
            Create Account
          </h1>

          <p className="text-center text-sm font-normal text-muted-foreground">
            Start streaming and building your library.
          </p>
        </div>

        <div>
          <form
            id="signup"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >
            {/* Username */}
            <Field invalid={!!errors.username}>
              <Field.Label>Username</Field.Label>

              <Input
                type="text"
                placeholder="Choose a username"
                autoComplete="username"
                {...register("username", {
                  required: "Username is required",
                  minLength: {
                    value: 3,
                    message: "Username must be at least 3 characters",
                  },
                })}
              />

              {errors.username && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.username.message}
                </p>
              )}
            </Field>

            {/* Email */}
            <Field invalid={!!errors.email}>
              <Field.Label>Email</Field.Label>

              <Input
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email address",
                  },
                })}
              />

              {errors.email && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.email.message}
                </p>
              )}
            </Field>

            {/* Password */}
            <Field invalid={!!errors.password}>
              <Field.Label>Password</Field.Label>

              <div className="relative">
                <Input
                  type={hidden ? "password" : "text"}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  className="pr-10"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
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

        <div className="flex-col gap-3">
          <Button
            type="submit"
            form="signup"
            loading={isPending}
            disabled={isPending}
            className="w-full"
          >
            {isPending ? "Creating account..." : "Sign Up"}
          </Button>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-primary hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}

export default SignupPage
