"use client";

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
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm } from "@tanstack/react-form";
import * as z from "zod";
import { signup } from "@/app/actions/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  InformationCircleIcon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { toastManager } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const signupSchema = z
  .object({
    name: z.string().min(2, "Nama harus terdiri dari minimal 2 karakter."),
    email: z.email("Alamat email tidak valid"),
    password: z
      .string()
      .min(8, "Kata sandi harus terdiri dari minimal 8 karakter."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Kata sandi tidak cocok",
    path: ["confirmPassword"],
  });

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validators: {
      onChange: signupSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await toastManager.promise(
          new Promise(async (resolve, reject) => {
            const res = await signup(value);
            if (res?.error) {
              reject(new Error(res.error));
            } else {
              resolve(res);
            }
          }),
          {
            loading: {
              title: "Loading...",
              description: "Please wait while we process your request.",
            },
            success: () => ({
              title: "Success",
              description: "Signup successful!",
            }),
            error: (err: Error) => ({
              title: "Error",
              description: err.message,
            }),
          }
        );
        router.push("/login");
      } catch (err) {
        // Error is automatically handled by the error toast
      }
    },
  });

  return (
    <div className={cn("flex flex-col", className)} {...props} {...props}>
      <div className="w-full pb-6">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Buat Akun Baru
        </h1>
        <p className="text-sm text-muted-foreground">
          Masukkan informasi Anda di bawah ini untuk membuat akun Anda
        </p>
      </div>
      <div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <FieldGroup>
            <form.Field
              name="name"
              children={(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Nama Lengkap</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      placeholder="John Doe"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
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
              name="email"
              children={(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id={field.name}
                        name={field.name}
                        type="email"
                        placeholder="m@example.com"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid || undefined}
                      />
                      <InputGroupAddon align="inline-end">
                        <Popover>
                          <PopoverTrigger
                            openOnHover
                            render={<Button variant="ghost" size="icon-xs" />}
                          >
                            <HugeiconsIcon
                              icon={InformationCircleIcon}
                              className="size-4"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </PopoverTrigger>
                          <PopoverPopup side="top" className="min-w-none">
                            {" "}
                            <div className="w-64">
                              <p className="text-sm">
                                Kami akan menggunakan ini untuk menghubungi
                                Anda. Kami tidak akan membagikan alamat email
                                Anda kepada pihak lain.
                              </p>
                            </div>
                          </PopoverPopup>
                        </Popover>
                      </InputGroupAddon>
                    </InputGroup>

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
                    <FieldLabel htmlFor={field.name}>Password</FieldLabel>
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
                              strokeWidth={2}
                              className="size-4"
                              aria-hidden="true"
                            />
                          ) : (
                            <HugeiconsIcon
                              icon={ViewIcon}
                              strokeWidth={2}
                              className="size-4"
                              aria-hidden="true"
                            />
                          )}
                        </Button>
                      </InputGroupAddon>
                    </InputGroup>

                    <FieldDescription>
                      Harus terdiri dari minimal 8 karakter.
                    </FieldDescription>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            />
            <form.Field
              name="confirmPassword"
              children={(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      Confirm Password
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                    />
                    <FieldDescription>
                      Mohon konfirmasikan kata sandi Anda.
                    </FieldDescription>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            />
            <FieldGroup>
              <Field>
                <form.Subscribe
                  selector={(state) => [state.isSubmitting]}
                  children={([isSubmitting]) => (
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="mb-2"
                    >
                      {isSubmitting ? "Sedang membuat akun..." : "Buat Akun"}
                    </Button>
                  )}
                />
                <FieldDescription className="px-6 text-center">
                  Anda sudah punya akun?{" "}
                  <a className="cursor-pointer" href="/login">
                    Sign in
                  </a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </FieldGroup>
        </form>
      </div>
    </div>
  );
}
