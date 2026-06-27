"use client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldGroup,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm } from "@tanstack/react-form";
import * as z from "zod";
import { login } from "@/app/actions/auth";
import { useRouter } from "next/navigation";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useState } from "react";

import { HugeiconsIcon } from "@hugeicons/react";
import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";

import { toastManager } from "@/components/ui/toast";

const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await toastManager.promise(
          new Promise(async (resolve, reject) => {
            const res = await login(value);
            if (res?.error) {
              reject(new Error(res.error));
            } else {
              resolve(res);
            }
          }),
          {
            loading: {
              title: "Loading…",
              description: "Please wait while we process your request.",
              data: {
                closeable: false,
              },
            },
            success: () => ({
              title: "Success",
              description: "Login berhasil! Mengalihkan...",
              data: {
                closeable: true,
              },
            }),
            error: (err: Error) => ({
              title: "Error",
              description: err.message,
            }),
          }
        );
        router.push("/");
      } catch (err) {
        // Error otomatis ditangani dan ditampilkan oleh toast error
      }
    },
  });

  return (
    <div className={cn("flex flex-col", className)} {...props}>
      <Card className="w-full max-w-sm">
        <CardHeader className="mb-3.5">
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.Field
                name="email"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        type="email"
                        placeholder="m@example.com"
                        aria-invalid={isInvalid}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <form.Field
                name="password"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <div className="flex w-full items-center justify-between">
                        <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                        <a
                          href="#"
                          className="ml-auto inline-block text-xs text-foreground underline-offset-4 hover:underline"
                        >
                          Forgot your password?
                        </a>
                      </div>
                      <InputGroup>
                        <InputGroupInput
                          id={field.name}
                          name={field.name}
                          type={showPassword ? "text" : "password"}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid || undefined}
                        />
                        <InputGroupAddon align="inline-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
                            }
                          >
                            {showPassword ? (
                              <HugeiconsIcon
                                icon={ViewOffIcon}
                                className="size-4"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            ) : (
                              <HugeiconsIcon
                                icon={ViewIcon}
                                className="size-4"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            )}
                          </Button>
                        </InputGroupAddon>
                      </InputGroup>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <Field>
                <div className="flex w-full flex-col gap-3.5">
                  <form.Subscribe
                    selector={(state) => [state.isSubmitting]}
                    children={([isSubmitting]) => (
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full"
                      >
                        {isSubmitting ? "Logging in..." : "Login"}
                      </Button>
                    )}
                  />
                  <Button
                    className="inline-flex items-center"
                    variant="outline"
                    onClick={() => {
                      toastManager.add({
                        description:
                          "Please wait while we process your request.",
                        title: "Loading…",
                        type: "loading",
                        data: {
                          closeable: true,
                        },
                      });
                    }}
                  >
                    Login with Google
                  </Button>
                </div>

                <FieldDescription className="mx-auto text-center">
                  Don&apos;t have an account? <a href="/signup">Sign up</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
