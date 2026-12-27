'use client';

import { useRef, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera } from 'lucide-react';
import { profileUpdateSchema, type ProfileUpdateValues } from '@campus/validation';
import { useDevStore } from '@/dev/dev-store';
import {
  Avatar,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  useToast,
} from '@/components/ui';

export default function ProfilePage() {
  const { currentUser, departments, updateProfile } = useDevStore();
  const { pushToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const form = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      fullName: currentUser.fullName,
      departmentId: currentUser.departmentId ?? '',
      institutionalId: currentUser.institutionalId ?? '',
      phone: currentUser.phone ?? '',
    },
  });

  const onAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ avatarUrl: reader.result as string });
      pushToast({ title: 'Avatar updated (dev preview)', tone: 'success' });
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (values: ProfileUpdateValues) => {
    updateProfile(values);
    pushToast({ title: 'Profile saved', tone: 'success' });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Profile</h1>
        <p className="mt-1 text-sm text-text-muted">Keep your campus contact details up to date.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Details</CardTitle>
          <CardDescription>{currentUser.email} · Verified campus account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} size="lg" />
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onAvatarChange}
              />
              <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                <Camera className="h-4 w-4" aria-hidden="true" />
                Upload Photo
              </Button>
              <p className="mt-1 text-xs text-text-muted">JPG or PNG, max 2 MB.</p>
            </div>
          </div>

          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid gap-4 sm:grid-cols-2"
            noValidate
          >
            <div className="sm:col-span-2">
              <Label htmlFor="prof-name" required>
                Full Name
              </Label>
              <Input
                id="prof-name"
                hasError={Boolean(form.formState.errors.fullName)}
                className="mt-1.5"
                {...form.register('fullName')}
              />
            </div>
            <div>
              <Label htmlFor="prof-id" required>
                Student ID
              </Label>
              <Input
                id="prof-id"
                hasError={Boolean(form.formState.errors.institutionalId)}
                className="mt-1.5"
                {...form.register('institutionalId')}
              />
            </div>
            <div>
              <Label htmlFor="prof-dept" required>
                Department
              </Label>
              <Select id="prof-dept" className="mt-1.5" {...form.register('departmentId')}>
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="prof-phone">Phone (optional)</Label>
              <Input id="prof-phone" className="mt-1.5" {...form.register('phone')} />
            </div>
            <div className="sm:col-span-2 flex justify-end pt-2">
              <Button type="submit" variant="primary">
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
