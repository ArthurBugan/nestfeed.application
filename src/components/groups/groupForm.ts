import { z } from 'zod';
import type { Group } from '@/types';
import type { CreateGroupRequest } from '@/api/endpoints/groups';

export const GROUP_CATEGORIES = [
  'Apps & Software',
  'Arts',
  'Business',
  'Education',
  'Entertainment',
  'Gaming',
  'Lifestyle',
  'Music',
  'News',
  'Science & Technology',
  'Sports',
  'Travel',
];

export const NAME_MAX = 50;
export const DESCRIPTION_MAX = 200;

export const groupFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Give your group a name')
    .max(NAME_MAX, `Use ${NAME_MAX} characters or fewer`)
    .regex(/^[a-zA-Z0-9\s\-_]+$/, 'Use only letters, numbers, spaces, hyphens and underscores'),
  description: z.string().max(DESCRIPTION_MAX, `Use ${DESCRIPTION_MAX} characters or fewer`).optional(),
  category: z.string().min(1, 'Choose a category'),
  icon: z.string().min(1, 'Choose an icon'),
  parentId: z.string().optional(),
  enableGroupshelf: z.boolean(),
});

export type GroupFormValues = z.infer<typeof groupFormSchema>;

export const emptyGroupForm: GroupFormValues = {
  name: '',
  description: '',
  category: '',
  icon: 'twemoji:rocket',
  parentId: '',
  enableGroupshelf: false,
};

export function groupToFormValues(group: Group): GroupFormValues {
  return {
    name: group.name ?? '',
    description: group.description ?? '',
    category: group.category ?? '',
    icon: group.icon || emptyGroupForm.icon,
    parentId: group.parentId ?? '',
    enableGroupshelf: group.enableGroupshelf ?? false,
  };
}

export function formValuesToPayload(values: GroupFormValues): CreateGroupRequest {
  return {
    name: values.name.trim(),
    description: values.description?.trim() || undefined,
    category: values.category,
    icon: values.icon,
    parentId: values.parentId || undefined,
    enableGroupshelf: values.enableGroupshelf,
  };
}

export interface ParentOption {
  value: string;
  label: string;
  icon?: string;
  depth: number;
}

export function parentOptionsFor(groups: Group[], editingId?: string): ParentOption[] {
  const ids = new Set(groups.map((g) => g.id));
  const children = new Map<string, Group[]>();
  for (const g of groups) {
    const key = g.parentId && ids.has(g.parentId) ? g.parentId : '';
    children.set(key, [...(children.get(key) ?? []), g]);
  }
  const out: ParentOption[] = [];
  const seen = new Set<string>();
  const walk = (parent: string, depth: number) => {
    const list = [...(children.get(parent) ?? [])].sort((a, b) => a.name.localeCompare(b.name));
    for (const g of list) {
      if (g.id === editingId || seen.has(g.id)) continue;
      seen.add(g.id);
      out.push({ value: g.id, label: g.name, icon: g.icon ?? undefined, depth });
      walk(g.id, depth + 1);
    }
  };
  walk('', 0);
  return out;
}
