# Adding a New Category

Categories power the Explore filters and the worksheet metadata.

## 1. Define the category

`src/lib/config/categories.ts`:

```ts
{
  id: 'music',
  title: { en: 'Music', ar: 'الموسيقى' },
  icon: 'Music',           // lucide icon name (used as a stable key)
}
```

Ids are lowercase kebab-case (`marine-life`, `space`). Titles must exist in
both `en` and `ar` (and every other registered language).

## 2. Register activities in it

Set `category: 'music'` on the activities (and worksheets) that belong to
it. A category with zero published activities will not appear as a filter
result — add at least one activity first or simultaneously.

## 3. Ordering

Categories render in array order. To put a new one first, insert it at the
top of the array; the homepage and Explore read the same order.

## 4. Homepage display

The homepage shows featured activities, not categories, so a new category
appears there as soon as one of its activities is listed in
`platform.featuredActivityIds` (or a client's `featuredActivityIds`).

## 5. Thumbnail (optional)

Category chips are text-only by design. If you want imagery, use the
activity thumbnails already referenced by the category's activities — do
not add a separate image field unless you also update
`src/components/views/ExploreView.tsx`.

## 6. Testing

1. `#/explore` — the new chip filters correctly; "All" still shows
   everything; search works within the category.
2. `#/worksheets` — worksheets of the new category show its localized name.
3. Switch to Arabic — the chip title renders in Arabic and the layout stays
   RTL-clean.
4. Validation checklist, publish.
