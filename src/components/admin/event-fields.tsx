"use client"

import type { EventInput } from "@/lib/gallery"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Props = { idPrefix: string; values: EventInput; onChange: (values: EventInput) => void }

export default function EventFields({ idPrefix, values, onChange }: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-[1fr_200px]">
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-name`}>Event name</Label>
        <Input
          id={`${idPrefix}-name`}
          required
          placeholder="e.g. Eastleigh Strength Challenge"
          value={values.name}
          onChange={(e) => onChange({ ...values, name: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-date`}>Date</Label>
        <Input
          id={`${idPrefix}-date`}
          type="date"
          required
          value={values.date}
          onChange={(e) => onChange({ ...values, date: e.target.value })}
          className="[color-scheme:dark]"
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor={`${idPrefix}-description`}>Description (optional)</Label>
        <Textarea
          id={`${idPrefix}-description`}
          rows={2}
          value={values.description}
          onChange={(e) => onChange({ ...values, description: e.target.value })}
        />
      </div>
    </div>
  )
}
