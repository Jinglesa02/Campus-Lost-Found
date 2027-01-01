'use client';

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ImagePlus,
  Lock,
  Replace,
  Trash2,
} from 'lucide-react';
import { reportFoundItemSchema, reportLostItemSchema } from '@campus/validation';
import { DEFAULT_POLICY_VALUES } from '@campus/shared';
import {
  CAMPUS_OPTIONS,
  CUSTOM_LOCATION_OPTION,
  LOCATION_DETAIL_SUGGESTIONS,
  SPECIFIC_LOCATIONS_BY_CAMPUS,
  resolveLocationFields,
} from '@/lib/locations';
import { useDevStore } from '@/dev/dev-store';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  Textarea,
  useToast,
} from '@/components/ui';

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxWidth = 1280;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

interface ReportFormFields {
  type: 'lost' | 'found';
  name: string;
  categoryId: string;
  description: string;
  campus: string;
  building: string;
  customLocation?: string;
  area?: string;
  locationDetails?: string;
  incidentDate: string;
  approximateTime?: string;
  additionalInfo?: string;
  imageDataUrl?: string;
  imageName?: string;
  privateIdentifyingMarks?: string;
  privateStickersOrScratches?: string;
  privateEngravingOrSerial?: string;
}

export function ItemReportForm({ mode }: { mode: 'lost' | 'found' }) {
  const { categories, items, createItem } = useDevStore();
  const { pushToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [dragActive, setDragActive] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const campusNames = CAMPUS_OPTIONS;

  const resolver =
    mode === 'found' ? zodResolver(reportFoundItemSchema) : zodResolver(reportLostItemSchema);

  const form = useForm<ReportFormFields>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: resolver as any,
    mode: 'onChange',
    defaultValues: {
      type: mode,
      name: '',
      categoryId: '',
      description: '',
      campus: campusNames[0],
      building: SPECIFIC_LOCATIONS_BY_CAMPUS[campusNames[0]]?.[0] ?? 'Central Library',
      customLocation: '',
      area: '',
      locationDetails: '',
      incidentDate: today,
      approximateTime: '',
      additionalInfo: '',
      imageDataUrl: '',
      imageName: '',
      privateIdentifyingMarks: '',
      privateStickersOrScratches: '',
      privateEngravingOrSerial: '',
    },
  });

  const selectedCampus = form.watch('campus');
  const selectedBuilding = form.watch('building');
  const isCustomLocation = selectedBuilding === CUSTOM_LOCATION_OPTION;
  const watchedName = form.watch('name');
  const watchedCategory = form.watch('categoryId');
  const imageDataUrl = form.watch('imageDataUrl');
  const imageName = form.watch('imageName');

  const specificLocationOptions = useMemo(
    () => SPECIFIC_LOCATIONS_BY_CAMPUS[selectedCampus] ?? [CUSTOM_LOCATION_OPTION],
    [selectedCampus],
  );

  const detailSuggestions = useMemo(
    () => LOCATION_DETAIL_SUGGESTIONS[selectedBuilding] ?? [],
    [selectedBuilding],
  );

  useEffect(() => {
    if (
      specificLocationOptions.length > 0 &&
      !specificLocationOptions.includes(selectedBuilding)
    ) {
      form.setValue('building', specificLocationOptions[0] ?? CUSTOM_LOCATION_OPTION, {
        shouldValidate: true,
      });
    }
  }, [specificLocationOptions, form, selectedBuilding]);

  // Warn before unloading with unsaved changes
  useEffect(() => {
    if (submittedId) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (form.formState.isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [form.formState.isDirty, submittedId]);

  // Simulated duplicate warning against existing public items
  const duplicateMatch = useMemo(() => {
    const query = watchedName.trim().toLowerCase();
    if (query.length < 4) return null;
    return (
      items.find(
        (item) =>
          item.type === mode &&
          (item.name.toLowerCase().includes(query) ||
            (watchedCategory &&
              item.categoryId === watchedCategory &&
              query.split(' ').some((w) => w.length > 3 && item.name.toLowerCase().includes(w)))),
      ) ?? null
    );
  }, [items, mode, watchedCategory, watchedName]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setImageError(null);
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setImageError('Please upload a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > DEFAULT_POLICY_VALUES.maxImageSizeBytes) {
      setImageError('Image must be 5 MB or smaller.');
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      form.setValue('imageDataUrl', compressed, { shouldDirty: true });
      form.setValue('imageName', file.name, { shouldDirty: true });
      pushToast({ title: 'Photo attached & compressed', tone: 'success' });
    } catch {
      setImageError('Could not process that image. Please try another file.');
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const onSubmit = (values: ReportFormFields) => {
    const resolved = resolveLocationFields({
      campus: values.campus,
      building: values.building,
      customLocation: values.customLocation,
      locationDetails: values.locationDetails,
      area: values.area,
    });
    const created = createItem({
      type: mode,
      name: values.name,
      categoryId: values.categoryId,
      description: values.description,
      campus: resolved.campus,
      building: values.building,
      customLocation: values.customLocation,
      locationDetails: resolved.locationDetails,
      area: resolved.locationDetails || resolved.specificLocation,
      incidentDate: values.incidentDate,
      approximateTime: values.approximateTime,
      imageDataUrl: values.imageDataUrl,
      imageName: values.imageName,
    });
    setSubmittedId(created.id);
    pushToast({
      title: `${mode === 'found' ? 'Found' : 'Lost'} item reported`,
      description: `Reference ID: ${created.id}`,
      tone: 'success',
    });
  };

  if (submittedId) {
    return (
      <Card className="mx-auto max-w-2xl animate-fade-up">
        <CardContent className="flex flex-col items-center py-12 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success-surface text-success">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold text-text-main">
            Your {mode === 'found' ? 'found' : 'lost'} report is live
          </h2>
          <p className="mt-2 max-w-md text-sm text-text-muted leading-relaxed">
            Reference ID: <span className="font-semibold text-text-main">{submittedId}</span>. Our
            matching engine will compare your report against campus listings and notify you if a
            likely match appears.
          </p>
          {mode === 'found' && (
            <Alert tone="info" className="mt-5 text-left w-full" title="Next step for found items">
              If this item is a phone, wallet, ID card, or high-value belonging, please deposit it
              at the Campus Lost &amp; Found Desk so staff can safeguard and hand it over.
            </Alert>
          )}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link href={`/my-reports/${submittedId}`}>
              <Button variant="primary">View in My Reports</Button>
            </Link>
            <Link href={mode === 'found' ? '/dashboard/browse/found' : '/dashboard/browse/lost'}>
              <Button variant="outline">Browse {mode === 'found' ? 'Found' : 'Lost'} Items</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const errors = form.formState.errors;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {duplicateMatch && (
        <Alert tone="warning" title="Similar report already exists">
          We found a similar {mode} listing:{' '}
          <Link
            href={`/items/${duplicateMatch.id}`}
            className="font-semibold underline hover:text-primary"
          >
            {duplicateMatch.name} ({duplicateMatch.id})
          </Link>
          . You can review it first or continue submitting if this is a different item.
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Item Details</CardTitle>
          <CardDescription>
            Share clear public details so others can recognize the item. Avoid posting private
            serial numbers or secrets here.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="item-name" required>
              Item Name
            </Label>
            <Input
              id="item-name"
              placeholder={
                mode === 'lost' ? 'e.g. Matte Black Wireless Headphones' : 'e.g. Navy Blue Backpack'
              }
              hasError={Boolean(errors.name)}
              className="mt-1.5"
              {...form.register('name')}
            />
            {errors.name && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="item-category" required>
              Category
            </Label>
            <Select
              id="item-category"
              hasError={Boolean(errors.categoryId)}
              className="mt-1.5"
              {...form.register('categoryId')}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                  {cat.requiresDeposit ? ' (Deposit recommended)' : ''}
                </option>
              ))}
            </Select>
            {errors.categoryId && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="item-date" required>
                {mode === 'lost' ? 'Date Lost' : 'Date Found'}
              </Label>
              <Input
                id="item-date"
                type="date"
                max={today}
                hasError={Boolean(errors.incidentDate)}
                className="mt-1.5"
                {...form.register('incidentDate')}
              />
              {errors.incidentDate && (
                <p role="alert" className="mt-1 text-xs text-error-text">
                  {errors.incidentDate.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="item-time">Approx. Time</Label>
              <Input
                id="item-time"
                type="time"
                className="mt-1.5"
                {...form.register('approximateTime')}
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="item-description" required>
              Public Description
            </Label>
            <Textarea
              id="item-description"
              placeholder="Describe color, size, brand type, and general appearance (publicly visible)."
              hasError={Boolean(errors.description)}
              className="mt-1.5"
              {...form.register('description')}
            />
            {errors.description && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="item-additional">Additional Public Notes</Label>
            <Input
              id="item-additional"
              placeholder="Optional context (e.g. dropped after the afternoon exam)"
              className="mt-1.5"
              {...form.register('additionalInfo')}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{mode === 'lost' ? 'Last-Seen Location' : 'Found Location'}</CardTitle>
          <CardDescription>
            Choose a campus and specific location—or select &ldquo;Custom Location&rdquo; to enter
            any exact spot on campus.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="loc-campus" required>
              Campus
            </Label>
            <Select id="loc-campus" className="mt-1.5" {...form.register('campus')}>
              {campusNames.map((campus) => (
                <option key={campus} value={campus}>
                  {campus}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="loc-building" required>
              Specific Location
            </Label>
            <Select id="loc-building" className="mt-1.5" {...form.register('building')}>
              {specificLocationOptions.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </Select>
          </div>

          {isCustomLocation && (
            <div className="sm:col-span-2">
              <Label htmlFor="loc-custom" required>
                Custom Location Name
              </Label>
              <Input
                id="loc-custom"
                placeholder="e.g. Near Bus Stand, Old Workshop Behind Block C, Basketball Court"
                hasError={Boolean(errors.customLocation)}
                className="mt-1.5"
                {...form.register('customLocation')}
              />
              {errors.customLocation && (
                <p role="alert" className="mt-1 text-xs text-error-text">
                  {errors.customLocation.message}
                </p>
              )}
            </div>
          )}

          <div className="sm:col-span-2">
            <Label htmlFor="loc-details">Additional Location Details</Label>
            <Input
              id="loc-details"
              list="area-suggestions"
              placeholder={
                isCustomLocation
                  ? 'e.g. Near the main entrance, opposite the notice board'
                  : 'e.g. Second floor, Room 204, near the window seats'
              }
              hasError={Boolean(errors.locationDetails)}
              className="mt-1.5"
              {...form.register('locationDetails')}
            />
            <datalist id="area-suggestions">
              {detailSuggestions.map((area) => (
                <option key={area} value={area} />
              ))}
            </datalist>
            <p className="mt-1 text-xs text-text-muted">
              Optional — include floor, room number, landmark, or nearby spot.
            </p>
            {errors.locationDetails && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {errors.locationDetails.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Photo (Optional)</CardTitle>
          <CardDescription>
            JPG, PNG, or WebP up to 5 MB. Images are compressed before upload (EXIF metadata
            stripped server-side in Phase 3).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e: ChangeEvent<HTMLInputElement>) => void handleFile(e.target.files?.[0])}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e: ChangeEvent<HTMLInputElement>) => void handleFile(e.target.files?.[0])}
          />

          {imageDataUrl ? (
            <div className="flex flex-col gap-4 rounded-[var(--radius-md)] border border-border bg-surface-subtle p-4 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageDataUrl}
                alt="Selected item preview"
                className="h-32 w-44 rounded-[var(--radius-md)] object-cover border border-border bg-surface"
              />
              <div className="flex-1 space-y-2">
                <p className="text-sm font-medium text-text-main truncate">
                  {imageName || 'Attached image'}
                </p>
                <p className="text-xs text-text-muted">Compressed preview ready for submission.</p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                    <Replace className="h-4 w-4" aria-hidden="true" />
                    Replace
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      form.setValue('imageDataUrl', '');
                      form.setValue('imageName', '');
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-error" aria-hidden="true" />
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={`flex flex-col items-center justify-center rounded-[var(--radius-lg)] border-2 border-dashed px-6 py-8 text-center transition-colors ${
                dragActive
                  ? 'border-accent bg-accent-soft/60'
                  : 'border-border-strong bg-surface-subtle/50'
              }`}
            >
              <ImagePlus className="h-8 w-8 text-secondary" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-text-main">
                Drag and drop a photo here, or choose a file
              </p>
              <p className="mt-1 text-xs text-text-muted">JPG, PNG, or WebP · Max 5 MB</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                  Browse Photo
                </Button>
                <Button variant="ghost" size="sm" onClick={() => cameraInputRef.current?.click()}>
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  Take Photo
                </Button>
              </div>
            </div>
          )}

          {imageError && (
            <p role="alert" className="inline-flex items-center gap-1.5 text-xs text-error-text">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              {imageError}
            </p>
          )}
        </CardContent>
      </Card>

      {mode === 'found' && (
        <Card className="border-primary/25 bg-accent-soft/25">
          <CardHeader>
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary text-white">
                <Lock className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <CardTitle>Private identifying details</CardTitle>
                <CardDescription>
                  Only authorized staff can see this. It is never shown publicly.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="priv-marks" required>
                Hidden Identifying Details
              </Label>
              <Textarea
                id="priv-marks"
                placeholder="e.g. Tiny sticker inside lid, contents inside pocket, key charm details"
                hasError={Boolean(errors.privateIdentifyingMarks)}
                className="mt-1.5"
                {...form.register('privateIdentifyingMarks')}
              />
              {errors.privateIdentifyingMarks && (
                <p role="alert" className="mt-1 text-xs text-error-text">
                  {errors.privateIdentifyingMarks.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="priv-scratch">Stickers or Scratches</Label>
              <Input
                id="priv-scratch"
                placeholder="Optional unique wear or marks"
                className="mt-1.5"
                {...form.register('privateStickersOrScratches')}
              />
            </div>
            <div>
              <Label htmlFor="priv-serial">Engraving or Serial Snippet</Label>
              <Input
                id="priv-serial"
                placeholder="e.g. Last 4 characters only"
                className="mt-1.5"
                {...form.register('privateEngravingOrSerial')}
              />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-text-muted">
          Fields marked with <span className="text-error">*</span> are required.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button
            type="submit"
            variant={mode === 'found' ? 'accent' : 'primary'}
            disabled={!form.formState.isValid}
          >
            {mode === 'found' ? 'Submit Found Report' : 'Submit Lost Report'}
          </Button>
        </div>
      </div>
    </form>
  );
}
