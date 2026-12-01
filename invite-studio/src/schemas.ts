import { z } from "zod";

/**
 * Fields shared by every template.
 * Optional strings: leave out (or set to "") to hide that element.
 */
const commonFields = {
  photo: z
    .string()
    .optional()
    .describe('Photo file inside /public, e.g. "photos/ananya-rahul.jpg". Empty = no photo.'),
  music: z
    .string()
    .optional()
    .describe('MP3 file inside /public, e.g. "music/shehnai.mp3". Empty = silent.'),
  musicVolume: z.number().min(0).max(1).step(0.05),
  mapsUrl: z
    .string()
    .optional()
    .describe("Google Maps link. Shown as a short URL on the venue scene."),
  showWatermark: z.boolean(),
};

export const traditionalWeddingSchema = z.object({
  blessing: z.string().describe("Ganesha blessing line"),
  blessingSubtitle: z.string(),
  invitationLine: z.string(),
  brideName: z.string(),
  brideParents: z.string(),
  groomName: z.string(),
  groomParents: z.string(),
  weddingDate: z.string(),
  muhurthamLabel: z.string(),
  muhurthamTime: z.string(),
  venueName: z.string(),
  venueAddress: z.string(),
  city: z.string(),
  showReception: z.boolean(),
  receptionDate: z.string().optional(),
  receptionTime: z.string().optional(),
  receptionVenue: z.string().optional(),
  closingLine: z.string(),
  closingFamily: z.string().optional(),
  ...commonFields,
});

export const modernWeddingSchema = z.object({
  saveTheDate: z.string(),
  tagline: z.string().optional(),
  partnerOne: z.string(),
  partnerTwo: z.string(),
  weddingDate: z.string(),
  weddingTime: z.string().optional(),
  venueName: z.string(),
  venueAddress: z.string(),
  city: z.string(),
  rsvpLabel: z.string(),
  rsvpName: z.string(),
  rsvpPhone: z.string(),
  rsvpBy: z.string().optional(),
  closingLine: z.string().optional(),
  ...commonFields,
});

export const birthdaySchema = z.object({
  invitedLine: z.string(),
  subLine: z.string().optional(),
  name: z.string(),
  age: z.number().int().min(1).max(120),
  ageSuffix: z.string().describe('Text after the age, e.g. "Birthday" -> "1st Birthday"'),
  date: z.string(),
  time: z.string(),
  venueName: z.string(),
  venueAddress: z.string(),
  city: z.string(),
  rsvpLabel: z.string(),
  rsvpName: z.string(),
  rsvpPhone: z.string(),
  closingLine: z.string().optional(),
  ...commonFields,
});

export type TraditionalWeddingProps = z.infer<typeof traditionalWeddingSchema>;
export type ModernWeddingProps = z.infer<typeof modernWeddingSchema>;
export type BirthdayProps = z.infer<typeof birthdaySchema>;

export const templateSchemas = {
  TraditionalWedding: traditionalWeddingSchema,
  ModernWedding: modernWeddingSchema,
  Birthday: birthdaySchema,
} as const;

export type TemplateName = keyof typeof templateSchemas;
export const TEMPLATE_NAMES = Object.keys(templateSchemas) as TemplateName[];

/** true if an optional string field has content */
export const has = (s: string | undefined | null): s is string =>
  typeof s === "string" && s.trim().length > 0;
