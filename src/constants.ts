/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const REGION_INFO = {
  RW: "02",
  KELURAHAN: "Cinangka",
  KECAMATAN: "Sawangan",
  KOTA: "Depok",
  RT_LIST: ["RT 01", "RT 02", "RT 03", "RT 04"],
};

export enum UserRole {
  WARGA = 1,
  RT = 2,
  RW = 3,
}

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.WARGA]: "Warga",
  [UserRole.RT]: "Ketua RT",
  [UserRole.RW]: "Ketua RW",
};
