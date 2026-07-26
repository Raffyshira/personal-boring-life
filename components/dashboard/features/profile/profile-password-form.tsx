"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { InputGroup, InputGroupInput, InputGroupAddon } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { IconEye, IconEyeOff, IconLoader2 } from "@tabler/icons-react";
import { toastManager } from "@/components/ui/toast";
import { createClient } from "@/utils/supabase/client";

const passwordSchema = z
  .object({
    newPassword: z.string().min(8, "Minimal 8 karakter"),
    confirmPassword: z.string().min(8, "Minimal 8 karakter"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["confirmPassword"],
  });

export function ProfilePasswordForm() {
  const router = useRouter();
  const supabase = createClient();
  const [showPassword, setShowPassword] = useState(false);

  const passwordForm = useForm({
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
    validators: {
      onChange: passwordSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const { error } = await supabase.auth.updateUser({
          password: value.newPassword,
        });
        if (error) throw error;
        toastManager.add({
          type: "success",
          title: "Kata sandi berhasil diubah!",
          description: "Silakan login kembali.",
        });
        passwordForm.reset();
        await supabase.auth.signOut();
        router.push("/login");
      } catch (err: any) {
        toastManager.add({
          type: "destructive",
          title: "Gagal merubah kata sandi",
          description: err.message,
        });
      }
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Keamanan</CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-base font-medium">Ubah Kata Sandi</h3>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <passwordForm.Field
                name="newPassword"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Kata Sandi Baru</Label>
                    <InputGroup>
                      <InputGroupInput
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        autoComplete="new-password"
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-label="Password with toggle visibility"
                        placeholder="Minimal 8 karakter"
                        type={showPassword ? "text" : "password"}
                      />
                      <InputGroupAddon align="inline-end">
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                type="button"
                                aria-label={
                                  showPassword
                                    ? "Hide password"
                                    : "Show password"
                                }
                                onClick={() => setShowPassword(!showPassword)}
                                size="icon-xs"
                                variant="ghost"
                              />
                            }
                          >
                            {showPassword ? <IconEyeOff /> : <IconEye />}
                          </TooltipTrigger>
                          <TooltipPopup>
                            {showPassword ? "Hide password" : "Show password"}
                          </TooltipPopup>
                        </Tooltip>
                      </InputGroupAddon>
                    </InputGroup>
                    {field.state.meta.errors.length > 0 && (
                      <p className="mt-1 text-sm text-destructive">
                        {field.state.meta.errors
                          .map((err: any) => err?.message || String(err))
                          .join(", ")}
                      </p>
                    )}
                  </div>
                )}
              />

              <passwordForm.Field
                name="confirmPassword"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Konfirmasi Kata Sandi</Label>
                    <InputGroup>
                      <InputGroupInput
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-label="Confirm Password"
                        placeholder="Ulangi kata sandi baru"
                        type={showPassword ? "text" : "password"}
                      />
                    </InputGroup>
                    {field.state.meta.errors.length > 0 && (
                      <p className="mt-1 text-sm text-destructive">
                        {field.state.meta.errors
                          .map((err: any) => err?.message || String(err))
                          .join(", ")}
                      </p>
                    )}
                  </div>
                )}
              />
            </div>

            <div className="flex justify-end">
              <passwordForm.Subscribe
                selector={(state) => [state.canSubmit, state.isSubmitting]}
                children={([canSubmit, isSubmitting]) => (
                  <Button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      passwordForm.handleSubmit();
                    }}
                    disabled={!canSubmit || isSubmitting}
                  >
                    {isSubmitting ? (
                      <IconLoader2 className="mr-2 size-4 animate-spin" />
                    ) : null}
                    Perbarui Kata Sandi
                  </Button>
                )}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
