'use client'

import { useState, useTransition } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Check, X, Eye, MapPin, Calendar, Clock, DollarSign, Globe, Instagram, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  approvePlaceDraft,
  rejectPlaceDraft,
  approveActivityDraft,
  rejectActivityDraft,
} from '@/app/admin/actions'
import type { PlaceDraft, Activity } from '@/lib/types'

interface DraftsTableProps {
  placeDrafts: PlaceDraft[]
  activityDrafts: Activity[]
}

type ActiveTab = 'places' | 'activities'
type StatusFilter = 'draft' | 'approved' | 'rejected'

const statusBadgeVariant: Record<string, 'default' | 'secondary' | 'outline'> = {
  draft: 'secondary',
  approved: 'default',
  rejected: 'outline',
}

export function DraftsTable({ placeDrafts, activityDrafts }: DraftsTableProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('places')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('draft')
  const [previewDraft, setPreviewDraft] = useState<PlaceDraft | Activity | null>(null)
  const [isPending, startTransition] = useTransition()
  const [actionId, setActionId] = useState<string | null>(null)

  const filteredPlaceDrafts = placeDrafts.filter(d => d.status === statusFilter)
  const filteredActivityDrafts = activityDrafts.filter(
    a => a.status === (statusFilter === 'rejected' ? 'archived' : statusFilter)
  )

  function handleAction(id: string, action: () => Promise<{ success?: boolean; error?: string }>) {
    setActionId(id)
    startTransition(async () => {
      await action()
      setActionId(null)
    })
  }

  const isPlaceDraft = (d: PlaceDraft | Activity): d is PlaceDraft => 'place_name' in d

  return (
    <div className="space-y-4">
      {/* Tab bar */}
      <div className="flex gap-1 border-b border-border">
        {(['places', 'activities'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? 'border-b-2 border-foreground text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab}
            {tab === 'places' && placeDrafts.filter(d => d.status === 'draft').length > 0 && (
              <span className="ml-2 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                {placeDrafts.filter(d => d.status === 'draft').length}
              </span>
            )}
            {tab === 'activities' && activityDrafts.filter(a => a.status === 'draft').length > 0 && (
              <span className="ml-2 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                {activityDrafts.filter(a => a.status === 'draft').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex gap-2">
        {(['draft', 'approved', 'rejected'] as const).map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
              statusFilter === s
                ? 'bg-foreground text-background'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            {s === 'rejected' && activeTab === 'activities' ? 'rejected/archived' : s}
          </button>
        ))}
      </div>

      {/* Places table */}
      {activeTab === 'places' && (
        <div className="rounded-lg border border-border overflow-hidden">
          {filteredPlaceDrafts.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No {statusFilter} place drafts.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Place</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Category</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Created</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlaceDrafts.map(draft => (
                  <tr key={draft.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <div className="font-medium">{draft.title}</div>
                      {draft.place_name && (
                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3" />
                          {draft.place_name}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 capitalize text-muted-foreground">{draft.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDistanceToNow(new Date(draft.created_at), { addSuffix: true })}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusBadgeVariant[draft.status]}>{draft.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setPreviewDraft(draft)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {draft.status === 'draft' && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isPending && actionId === draft.id}
                              onClick={() =>
                                handleAction(draft.id, () => approvePlaceDraft(draft.id))
                              }
                            >
                              <Check className="h-4 w-4 text-green-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isPending && actionId === draft.id}
                              onClick={() =>
                                handleAction(draft.id, () => rejectPlaceDraft(draft.id))
                              }
                            >
                              <X className="h-4 w-4 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Activities table */}
      {activeTab === 'activities' && (
        <div className="rounded-lg border border-border overflow-hidden">
          {filteredActivityDrafts.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No {statusFilter} activity drafts.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Event</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Location</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredActivityDrafts.map(activity => (
                  <tr key={activity.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">{activity.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(activity.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{activity.location ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge variant={activity.status === 'draft' ? 'secondary' : activity.status === 'active' ? 'default' : 'outline'}>
                        {activity.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setPreviewDraft(activity)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {activity.status === 'draft' && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isPending && actionId === activity.id}
                              onClick={() =>
                                handleAction(activity.id, () => approveActivityDraft(activity.id))
                              }
                            >
                              <Check className="h-4 w-4 text-green-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isPending && actionId === activity.id}
                              onClick={() =>
                                handleAction(activity.id, () => rejectActivityDraft(activity.id))
                              }
                            >
                              <X className="h-4 w-4 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Preview sheet */}
      <Sheet open={!!previewDraft} onOpenChange={open => !open && setPreviewDraft(null)}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {previewDraft && (
            <>
              <SheetHeader className="mb-6">
                <SheetTitle>{previewDraft.title}</SheetTitle>
                {isPlaceDraft(previewDraft) && previewDraft.place_name && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {previewDraft.place_name}
                    {previewDraft.address && ` · ${previewDraft.address}`}
                  </p>
                )}
              </SheetHeader>

              {isPlaceDraft(previewDraft) ? (
                <div className="space-y-5">
                  {/* Subtitle */}
                  {previewDraft.subtitle && (
                    <p className="text-muted-foreground italic">{previewDraft.subtitle}</p>
                  )}

                  {/* Quick-glance research facts */}
                  {(() => {
                    const r = (previewDraft.research ?? {}) as Record<string, any>
                    return (
                      <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3 text-sm">
                        <p className="font-medium text-xs uppercase tracking-wide text-muted-foreground">Research Data</p>

                        {/* Address + neighborhood */}
                        {(previewDraft.address || r.neighborhood) && (
                          <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                            <span>{[previewDraft.address, r.neighborhood].filter(Boolean).join(' · ')}</span>
                          </div>
                        )}

                        {/* Hours */}
                        {r.hours && (
                          <div className="flex items-start gap-2">
                            <Clock className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                            <span>{r.hours}</span>
                          </div>
                        )}

                        {/* Price range */}
                        {r.price_range && (
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <span>{r.price_range}</span>
                          </div>
                        )}

                        {/* What makes it special */}
                        {r.what_makes_it_special && (
                          <p className="text-muted-foreground border-t border-border pt-3">
                            {r.what_makes_it_special}
                          </p>
                        )}

                        {/* Key facts */}
                        {Array.isArray(r.key_facts) && r.key_facts.length > 0 && (
                          <div className="border-t border-border pt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Key facts</p>
                            <ul className="space-y-1 list-disc list-inside text-muted-foreground">
                              {r.key_facts.map((f: string, i: number) => <li key={i}>{f}</li>)}
                            </ul>
                          </div>
                        )}

                        {/* Visit tips */}
                        {Array.isArray(r.visit_tips) && r.visit_tips.length > 0 && (
                          <div className="border-t border-border pt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Visit tips</p>
                            <ul className="space-y-1 list-disc list-inside text-muted-foreground">
                              {r.visit_tips.map((t: string, i: number) => <li key={i}>{t}</li>)}
                            </ul>
                          </div>
                        )}

                        {/* Links */}
                        {(r.google_maps_url || r.website_url || r.menu_url || r.instagram_url) && (
                          <div className="border-t border-border pt-3 flex flex-wrap gap-2">
                            {r.google_maps_url && (
                              <a href={r.google_maps_url} target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground underline">
                                <MapPin className="h-3 w-3" /> Maps
                              </a>
                            )}
                            {r.website_url && (
                              <a href={r.website_url} target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground underline">
                                <Globe className="h-3 w-3" /> Website
                              </a>
                            )}
                            {r.menu_url && (
                              <a href={r.menu_url} target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground underline">
                                <ExternalLink className="h-3 w-3" /> Menu
                              </a>
                            )}
                            {r.instagram_url && (
                              <a href={r.instagram_url} target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground underline">
                                <Instagram className="h-3 w-3" /> Instagram
                              </a>
                            )}
                          </div>
                        )}

                        {/* CTAs that will be published */}
                        {Array.isArray(r.ctas) && r.ctas.length > 0 && (
                          <div className="border-t border-border pt-3">
                            <p className="text-xs font-medium text-muted-foreground mb-1">CTAs that will be published</p>
                            <div className="space-y-1">
                              {r.ctas.map((cta: { label: string; url: string }, i: number) => (
                                <div key={i} className="flex items-center gap-2 text-xs">
                                  <span className="rounded bg-muted px-1.5 py-0.5 font-medium">{cta.label}</span>
                                  <span className="text-muted-foreground truncate">{cta.url}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })()}

                  {/* Post body */}
                  {previewDraft.body && (
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">Draft Post</p>
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {previewDraft.body}
                      </div>
                    </div>
                  )}

                  {/* Tags */}
                  {previewDraft.tags && previewDraft.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {previewDraft.tags.map(tag => (
                        <Badge key={tag} variant="secondary">{tag}</Badge>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  {previewDraft.status === 'draft' && (
                    <div className="flex gap-2 pt-4 border-t border-border">
                      <Button
                        className="flex-1"
                        disabled={isPending && actionId === previewDraft.id}
                        onClick={() => {
                          handleAction(previewDraft.id, () => approvePlaceDraft(previewDraft.id))
                          setPreviewDraft(null)
                        }}
                      >
                        <Check className="mr-2 h-4 w-4" />
                        Approve & Publish
                      </Button>
                      <Button
                        variant="outline"
                        disabled={isPending && actionId === previewDraft.id}
                        onClick={() => {
                          handleAction(previewDraft.id, () => rejectPlaceDraft(previewDraft.id))
                          setPreviewDraft(null)
                        }}
                      >
                        <X className="mr-2 h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {new Date((previewDraft as Activity).date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                  {(previewDraft as Activity).location && (
                    <p className="text-sm text-muted-foreground">
                      📍 {(previewDraft as Activity).location}
                    </p>
                  )}
                  {(previewDraft as Activity).description && (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {(previewDraft as Activity).description}
                    </p>
                  )}
                  {(previewDraft as Activity).registration_url && (
                    <a
                      href={(previewDraft as Activity).registration_url!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm underline text-muted-foreground hover:text-foreground"
                    >
                      Registration link →
                    </a>
                  )}
                  {(previewDraft as Activity).status === 'draft' && (
                    <div className="flex gap-2 pt-4 border-t border-border">
                      <Button
                        className="flex-1"
                        disabled={isPending && actionId === previewDraft.id}
                        onClick={() => {
                          handleAction(previewDraft.id, () => approveActivityDraft(previewDraft.id))
                          setPreviewDraft(null)
                        }}
                      >
                        <Check className="mr-2 h-4 w-4" />
                        Approve & Publish
                      </Button>
                      <Button
                        variant="outline"
                        disabled={isPending && actionId === previewDraft.id}
                        onClick={() => {
                          handleAction(previewDraft.id, () => rejectActivityDraft(previewDraft.id))
                          setPreviewDraft(null)
                        }}
                      >
                        <X className="mr-2 h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
