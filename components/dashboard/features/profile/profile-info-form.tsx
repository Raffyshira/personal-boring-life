"use client";

import * as React from "react";
import { useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  IconPencil,
  IconLock,
  IconMapPin,
  IconLoader2,
} from "@tabler/icons-react";
import { updateProfile } from "@/app/actions/profile";
import { createClient } from "@/utils/supabase/client";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { toastManager } from "@/components/ui/toast";

const profileSchema = z.object({
  fullName: z.string().min(1, "Nama lengkap harus diisi"),
  email: z.email(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  address_text: z.string().nullable(),
  avatar_url: z.string().nullable(),
});

type ProfileData = z.infer<typeof profileSchema>;

export function ProfileInfoForm({ initialData }: { initialData: any }) {
  const supabase = createClient();
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm({
    defaultValues: {
      fullName: initialData?.fullName || "",
      email: initialData?.email || "",
      latitude: initialData?.latitude || 0,
      longitude: initialData?.longitude || 0,
      address_text: initialData?.address_text || "",
      avatar_url: initialData?.avatar_url || "",
    },
    validators: {
      onChange: profileSchema,
    },
    onSubmit: async ({ value }) => {
      const detectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const payload = {
        ...value,
        timezone: detectedTimezone,
      };

      const result = await updateProfile(payload);
      if (result.error) {
        toastManager.add({
          type: "destructive",
          title: "Gagal menyimpan profil",
          description: result.error,
        });
      } else {
        toastManager.add({
          type: "success",
          title: "Profil berhasil disimpan!",
          description: "",
        });
      }
    },
  });

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Silakan login kembali.");

      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(fileName);

      form.setFieldValue("avatar_url", publicUrl);
      toastManager.add({
        type: "success",
        title: "Foto berhasil diunggah!",
        description: "Jangan lupa Simpan Perubahan",
      });
    } catch (err: any) {
      console.error(err);
      toastManager.add({
        type: "destructive",
        title: "Gagal mengunggah foto",
        description: err.message,
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle>Informasi Pribadi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            <div className="flex flex-col items-center gap-2">
              <form.Field
                name="avatar_url"
                children={(field) => (
                  <>
                    <Avatar className="size-24">
                      <AvatarImage
                        src={
                          field.state.value ||
                          "https://i.pravatar.cc/150?u=budi"
                        }
                        alt="Avatar"
                      />
                      <AvatarFallback>
                        {uploading ? (
                          <IconLoader2 className="size-6 animate-spin" />
                        ) : (
                          "BS"
                        )}
                      </AvatarFallback>
                    </Avatar>

                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={handleAvatarUpload}
                      disabled={uploading}
                    />

                    <Button
                      variant="ghost"
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                    >
                      {uploading ? (
                        <IconLoader2
                          aria-hidden="true"
                          className="mr-2 size-4 animate-spin"
                        />
                      ) : (
                        <IconPencil
                          aria-hidden="true"
                          className="mr-2 size-4"
                        />
                      )}
                      {uploading ? "Mengunggah..." : "Ubah Foto"}
                    </Button>
                  </>
                )}
              />
            </div>

            <div className="flex-1 space-y-4">
              <form.Field
                name="fullName"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Nama Lengkap</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  </div>
                )}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <form.Field
                  name="email"
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Alamat Email</Label>
                      <InputGroup className="mt-1">
                        <InputGroupInput
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          disabled
                        />
                        <InputGroupAddon align="inline-end">
                          <IconLock
                            aria-hidden="true"
                            className="text-muted-foreground"
                          />
                        </InputGroupAddon>
                      </InputGroup>
                    </div>
                  )}
                />

                <form.Field
                  name="address_text"
                  children={(field) => (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor={field.name}>Lokasi</Label>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => {
                            if ("geolocation" in navigator) {
                              navigator.geolocation.getCurrentPosition(
                                async (position) => {
                                  const lat = position.coords.latitude;
                                  const lon = position.coords.longitude;
                                  form.setFieldValue("latitude", lat);
                                  form.setFieldValue("longitude", lon);

                                  try {
                                    const response = await fetch(
                                      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
                                    );
                                    const data = await response.json();
                                    if (data && data.display_name) {
                                      field.handleChange(data.display_name);
                                    }
                                  } catch (err) {
                                    console.error(
                                      "Error fetching address:",
                                      err
                                    );
                                  }
                                },
                                (error) => {
                                  console.error("Error get location:", error);
                                  alert(
                                    "Gagal mendapatkan lokasi. Pastikan izin lokasi diberikan."
                                  );
                                }
                              );
                            } else {
                              alert("Browser Anda tidak mendukung lokasi.");
                            }
                          }}
                        >
                          <IconMapPin className="size-3.5" />
                          Ambil Lokasi
                        </Button>
                      </div>
                      <div>
                        <Input
                          id={field.name}
                          name={field.name}
                          placeholder="Alamat Lengkap (Otomatis/Manual)"
                          value={field.state.value ?? ""}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting, state.isDirty]}
        children={([canSubmit, isSubmitting, isDirty]) => (
          isDirty ? (
            <div className="flex items-center justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => form.reset()}>
                Batal
              </Button>
              <Button type="submit" disabled={!canSubmit} loading={isSubmitting}>
                Simpan Perubahan
              </Button>
            </div>
          ) : null
        )}
      />
    </form>
  );
}
